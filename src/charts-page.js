/**
 * 图表页面主逻辑
 */

class ChartsPage {
  constructor() {
    this.adsData = [];
    this.anomalies = [];
    this.alerts = [];
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.loadData();
  }

  setupEventListeners() {
    document.getElementById('refreshBtn')?.addEventListener('click', () => this.loadData());
    document.getElementById('exportBtn')?.addEventListener('click', () => this.exportReport());
  }

  loadData() {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs[0]) return;

      // 获取广告数据
      chrome.tabs.sendMessage(tabs[0].id, { action: 'GET_ADS_DATA' }, (response) => {
        if (response && response.success) {
          this.adsData = response.data;
          this.analyzeData();
          this.render();
        } else {
          this.showError('Unable to fetch ads data');
        }
      });
    });
  }

  analyzeData() {
    // 检测异常
    this.anomalies = AnomalyDetector.detectAnomalies(this.adsData);
    
    // 生成告警
    this.alerts = this.anomalies.map(a => AlertSystem.triggerAlert(a));
  }

  render() {
    this.renderSummary();
    this.renderCharts();
    this.renderAlerts();
    this.renderAnomaliesTable();
  }

  renderSummary() {
    const summary = document.getElementById('summary');
    if (!summary) return;

    const benchmarks = AnomalyDetector.calculateBenchmarks(this.adsData);

    summary.innerHTML = `
      <div class="stat-item">
        <span class="label">Total Spend</span>
        <span class="value">$${this.adsData.reduce((sum, ad) => sum + ad.spend, 0).toFixed(2)}</span>
      </div>
      <div class="stat-item">
        <span class="label">Total Impressions</span>
        <span class="value">${this.adsData.reduce((sum, ad) => sum + ad.impressions, 0)}</span>
      </div>
      <div class="stat-item">
        <span class="label">Total Clicks</span>
        <span class="value">${this.adsData.reduce((sum, ad) => sum + ad.clicks, 0)}</span>
      </div>
      <div class="stat-item">
        <span class="label">Avg CTR</span>
        <span class="value">${benchmarks.avgCTR.toFixed(2)}%</span>
      </div>
      <div class="stat-item">
        <span class="label">Avg CPC</span>
        <span class="value">$${benchmarks.avgCPC.toFixed(2)}</span>
      </div>
    `;
  }

  renderCharts() {
    try {
      ChartVisualizer.createAllCharts(this.adsData);
    } catch (error) {
      console.error('[ChartsPage] Error rendering charts:', error);
    }
  }

  renderAlerts() {
    const alertsList = document.getElementById('alertsList');
    if (!alertsList) return;

    // 更新统计
    const stats = AlertSystem.getAlertStats();
    document.getElementById('totalAlerts').textContent = stats.total;
    document.getElementById('criticalAlerts').textContent = stats.critical;
    document.getElementById('highAlerts').textContent = stats.high;

    if (this.alerts.length === 0) {
      alertsList.innerHTML = '<p class="empty-message">No alerts detected</p>';
      return;
    }

    const severityIcons = {
      critical: '🚨',
      high: '⚠️',
      medium: '⚡',
      low: 'ℹ️'
    };

    alertsList.innerHTML = this.alerts.map(alert => `
      <div class="alert-item ${alert.severity}">
        <div class="alert-icon">${severityIcons[alert.severity]}</div>
        <div class="alert-content">
          <div class="alert-title">${alert.adName}</div>
          <div class="alert-message">${alert.message}</div>
          <div class="alert-time">${new Date(alert.timestamp).toLocaleString()}</div>
        </div>
        <div class="alert-actions">
          <button class="alert-btn" onclick="chartsPage.markAlertAsRead('${alert.id}')">Mark Read</button>
          <button class="alert-btn dismiss" onclick="chartsPage.dismissAlert('${alert.id}')">Dismiss</button>
        </div>
      </div>
    `).join('');
  }

  renderAnomaliesTable() {
    const tbody = document.getElementById('anomaliesTableBody');
    if (!tbody) return;

    if (this.anomalies.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #999;">No anomalies detected</td></tr>';
      return;
    }

    tbody.innerHTML = this.anomalies.slice(0, 20).map(anomaly => `
      <tr>
        <td>${anomaly.adName}</td>
        <td><span class="anomaly-badge ${anomaly.severity}">${anomaly.severity}</span></td>
        <td>${anomaly.type.replace('_', ' ')}</td>
        <td>${anomaly.value.toFixed(2)}</td>
        <td>${anomaly.benchmark.toFixed ? anomaly.benchmark.toFixed(2) : anomaly.benchmark}</td>
        <td>${anomaly.message}</td>
      </tr>
    `).join('');
  }

  markAlertAsRead(alertId) {
    AlertSystem.markAsRead(alertId);
    this.renderAlerts();
  }

  dismissAlert(alertId) {
    AlertSystem.clearAlert(alertId);
    this.renderAlerts();
  }

  exportReport() {
    const report = AnomalyDetector.generateReport(this.anomalies, this.adsData);
    const json = JSON.stringify(report, null, 2);
    
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ads-report-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  showError(message) {
    const container = document.getElementById('errorContainer');
    if (container) {
      container.textContent = message;
      container.style.display = 'block';
    }
  }
}

let chartsPage;
document.addEventListener('DOMContentLoaded', () => {
  chartsPage = new ChartsPage();
});
