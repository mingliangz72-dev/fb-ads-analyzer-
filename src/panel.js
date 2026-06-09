/**
 * 面板逻辑：处理分析面板的交互
 */

class AnalysisPanel {
  constructor() {
    this.adsData = [];
    this.analysis = null;
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.loadData();
  }

  setupEventListeners() {
    document.getElementById('refreshBtn')?.addEventListener('click', () => this.loadData());
    document.getElementById('exportCSVBtn')?.addEventListener('click', () => this.exportCSV());
    document.getElementById('exportJSONBtn')?.addEventListener('click', () => this.exportJSON());
    document.getElementById('calculateBtn')?.addEventListener('click', () => this.calculateROAS());
  }

  loadData() {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs[0]) return;

      chrome.tabs.sendMessage(tabs[0].id, { action: 'GET_ADS_DATA' }, (response) => {
        if (response && response.success) {
          this.adsData = response.data;
          this.analyzeData();
          this.renderPanel();
        } else {
          this.showError('无法读取广告数据，请��保在 Facebook Ads Manager 页面上');
        }
      });
    });
  }

  analyzeData() {
    // 这里调用 calculator.js 中的分析函数
    const benchmarks = this.loadBenchmarks();
    this.analysis = Calculator.analyzeAdPerformance(this.adsData, benchmarks);
  }

  loadBenchmarks() {
    // 从 storage 加载基准数据
    const stored = localStorage.getItem('benchmarks');
    return stored ? JSON.parse(stored) : {};
  }

  renderPanel() {
    this.renderSummary();
    this.renderAlerts();
    this.renderAdsTable();
    this.renderRecommendations();
  }

  renderSummary() {
    const summary = document.getElementById('summary');
    if (!summary) return;

    const analysis = this.analysis;
    summary.innerHTML = `
      <div class="stat-item">
        <span class="label">总花费</span>
        <span class="value">\$${analysis.totalSpend.toFixed(2)}</span>
      </div>
      <div class="stat-item">
        <span class="label">总展示</span>
        <span class="value">${analysis.totalImpressions}</span>
      </div>
      <div class="stat-item">
        <span class="label">总点击</span>
        <span class="value">${analysis.totalClicks}</span>
      </div>
      <div class="stat-item">
        <span class="label">平均 CPC</span>
        <span class="value">\$${analysis.avgCPC}</span>
      </div>
      <div class="stat-item">
        <span class="label">平均 CTR</span>
        <span class="value">${analysis.avgCTR}%</span>
      </div>
    `;
  }

  renderAlerts() {
    const alertsContainer = document.getElementById('alerts');
    if (!alertsContainer) return;

    if (this.analysis.alerts.length === 0) {
      alertsContainer.innerHTML = '<p class="no-alerts">暂无异常提示</p>';
      return;
    }

    const alertsHTML = this.analysis.alerts.map(alert => `
      <div class="alert alert-${alert.severity}">
        <div class="alert-title">${alert.adName}</div>
        <ul>
          ${alert.issues.map(issue => `<li>${issue}</li>`).join('')}
        </ul>
      </div>
    `).join('');

    alertsContainer.innerHTML = alertsHTML;
  }

  renderAdsTable() {
    const table = document.getElementById('adsTable');
    if (!table) return;

    const tbody = table.querySelector('tbody');
    if (!tbody) return;

    tbody.innerHTML = this.adsData.map(ad => `
      <tr class="ad-row ad-${ad.id}">
        <td>${ad.name}</td>
        <td>${ad.impressions}</td>
        <td>${ad.clicks}</td>
        <td>\$${ad.spend.toFixed(2)}</td>
        <td>${ad.conversions}</td>
        <td>${ad.ctr}%</td>
        <td>\$${ad.cpc}</td>
        <td>\$${ad.cpa}</td>
      </tr>
    `).join('');
  }

  renderRecommendations() {
    const container = document.getElementById('recommendations');
    if (!container) return;

    const recommendations = Calculator.generateRecommendations(this.analysis);
    if (recommendations.length === 0) {
      container.innerHTML = '<p class="no-recommendations">暂无优化建议</p>';
      return;
    }

    const html = recommendations.map(rec => `
      <div class="recommendation rec-${rec.type}">
        <span class="severity ${rec.severity}">${rec.severity.toUpperCase()}</span>
        <span class="message">${rec.message}</span>
      </div>
    `).join('');

    container.innerHTML = html;
  }

  calculateROAS() {
    const revenue = prompt('请输入总回收金额 ($)');
    const cost = prompt('请输入总成本 ($)');

    if (!revenue || !cost) return;

    const roas = Calculator.calculateROAS(parseFloat(revenue), parseFloat(cost));
    const roi = Calculator.calculateROI(parseFloat(revenue), parseFloat(cost));

    alert(`ROAS: ${roas}\nROI: ${roi}%`);
  }

  exportCSV() {
    if (this.adsData.length === 0) {
      this.showError('没有数据可以导出');
      return;
    }
    Exporter.exportToCSV(this.adsData, `ads-data-${new Date().toISOString().slice(0, 10)}.csv`);
  }

  exportJSON() {
    if (this.adsData.length === 0) {
      this.showError('没有数据可以导出');
      return;
    }
    Exporter.exportToJSON(this.adsData, `ads-data-${new Date().toISOString().slice(0, 10)}.json`);
  }

  showError(message) {
    const container = document.getElementById('errorContainer');
    if (container) {
      container.textContent = message;
      container.style.display = 'block';
    }
  }
}

// 初始化面板
let panel;
document.addEventListener('DOMContentLoaded', () => {
  panel = new AnalysisPanel();
});
