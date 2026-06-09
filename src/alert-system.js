/**
 * 智能告警系统 - 管理和展示异常告警
 */

const AlertSystem = {
  alerts: [],
  alertRules: {},
  alertHistory: [],

  // 初始化告警规则
  initializeRules() {
    this.alertRules = {
      lowCTR: {
        enabled: true,
        threshold: 0.5,
        severity: 'medium',
        message: 'CTR below 0.5%'
      },
      highCPC: {
        enabled: true,
        threshold: 5,
        severity: 'medium',
        message: 'CPC above $5'
      },
      zeroConversions: {
        enabled: true,
        threshold: 100,
        severity: 'high',
        message: 'No conversions with $100+ spent'
      },
      highCPA: {
        enabled: true,
        threshold: 50,
        severity: 'high',
        message: 'CPA above $50'
      },
      spendSpike: {
        enabled: true,
        threshold: 2,
        severity: 'medium',
        message: 'Spending 2x average amount'
      }
    };
  },

  // 触发告警
  triggerAlert(anomaly) {
    const alert = {
      id: this.generateAlertId(),
      type: anomaly.type,
      adId: anomaly.adId,
      adName: anomaly.adName,
      severity: anomaly.severity,
      message: anomaly.message,
      timestamp: new Date().toISOString(),
      read: false,
      value: anomaly.value,
      benchmark: anomaly.benchmark
    };

    this.alerts.push(alert);
    this.alertHistory.push(alert);

    // 保存到存储
    chrome.storage.local.set({ 
      alerts: this.alerts,
      alertHistory: this.alertHistory
    });

    // 显示通知
    this.showNotification(alert);

    return alert;
  },

  // 显示浏览器通知
  showNotification(alert) {
    const severityIcons = {
      critical: '🚨',
      high: '⚠️',
      medium: '⚡',
      low: 'ℹ️'
    };

    const title = `${severityIcons[alert.severity]} ${alert.adName}`;
    const message = alert.message;

    // 使用 Chrome 通知 API
    if (chrome.notifications) {
      chrome.notifications.create({
        type: 'basic',
        title: title,
        message: message,
        iconUrl: chrome.runtime.getURL('icons/icon128.png')
      });
    }
  },

  // 获取未读告警
  getUnreadAlerts() {
    return this.alerts.filter(a => !a.read);
  },

  // 标记告警为已读
  markAsRead(alertId) {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.read = true;
      chrome.storage.local.set({ alerts: this.alerts });
    }
  },

  // 清除告警
  clearAlert(alertId) {
    const index = this.alerts.findIndex(a => a.id === alertId);
    if (index !== -1) {
      this.alerts.splice(index, 1);
      chrome.storage.local.set({ alerts: this.alerts });
    }
  },

  // 清除所有告警
  clearAllAlerts() {
    this.alerts = [];
    chrome.storage.local.set({ alerts: [] });
  },

  // 获取告警统计
  getAlertStats() {
    return {
      total: this.alerts.length,
      unread: this.getUnreadAlerts().length,
      critical: this.alerts.filter(a => a.severity === 'critical').length,
      high: this.alerts.filter(a => a.severity === 'high').length,
      medium: this.alerts.filter(a => a.severity === 'medium').length,
      low: this.alerts.filter(a => a.severity === 'low').length
    };
  },

  // 获取历史告警（分页）
  getAlertHistory(page = 1, pageSize = 10) {
    const start = (page - 1) * pageSize;
    const end = start + pageSize;

    return {
      alerts: this.alertHistory.slice(start, end),
      total: this.alertHistory.length,
      page: page,
      pageSize: pageSize,
      totalPages: Math.ceil(this.alertHistory.length / pageSize)
    };
  },

  // 按严重程度筛选
  filterBySeverity(severity) {
    return this.alerts.filter(a => a.severity === severity);
  },

  // 按类型筛选
  filterByType(type) {
    return this.alerts.filter(a => a.type === type);
  },

  // 导出告警报告
  exportReport(format = 'json') {
    const report = {
      timestamp: new Date().toISOString(),
      stats: this.getAlertStats(),
      alerts: this.alerts,
      history: this.alertHistory
    };

    if (format === 'json') {
      return JSON.stringify(report, null, 2);
    } else if (format === 'csv') {
      return this.convertToCSV(report.alerts);
    }

    return report;
  },

  // 转换为 CSV
  convertToCSV(alerts) {
    const headers = ['Timestamp', 'Ad Name', 'Type', 'Severity', 'Message', 'Value', 'Benchmark'];
    const rows = alerts.map(a => [
      a.timestamp,
      a.adName,
      a.type,
      a.severity,
      a.message,
      a.value,
      a.benchmark
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    return csvContent;
  },

  // 生成告警 ID
  generateAlertId() {
    return 'alert_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  },

  // 加载告警数据
  loadAlerts() {
    return new Promise((resolve) => {
      chrome.storage.local.get(['alerts', 'alertHistory'], (result) => {
        this.alerts = result.alerts || [];
        this.alertHistory = result.alertHistory || [];
        resolve();
      });
    });
  },

  // 设置告警规则
  setRule(ruleName, config) {
    this.alertRules[ruleName] = config;
    chrome.storage.local.set({ alertRules: this.alertRules });
  },

  // 加载规则
  loadRules() {
    return new Promise((resolve) => {
      chrome.storage.local.get('alertRules', (result) => {
        if (result.alertRules) {
          this.alertRules = result.alertRules;
        } else {
          this.initializeRules();
        }
        resolve();
      });
    });
  },

  // 获取告警建议
  getAlertRecommendations() {
    const recommendations = [];
    const stats = this.getAlertStats();

    if (stats.critical > 0) {
      recommendations.push({
        priority: 'critical',
        message: `You have ${stats.critical} critical alerts that need immediate attention`,
        action: 'Review critical alerts'
      });
    }

    if (stats.high > 5) {
      recommendations.push({
        priority: 'high',
        message: `${stats.high} high-priority alerts detected`,
        action: 'Review and optimize ads'
      });
    }

    if (stats.unread > 0) {
      recommendations.push({
        priority: 'medium',
        message: `You have ${stats.unread} unread alerts`,
        action: 'Check notification center'
      });
    }

    return recommendations;
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = AlertSystem;
}
