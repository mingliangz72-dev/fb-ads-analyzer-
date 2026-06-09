/**
 * 内容脚本：在 Facebook Ads Manager 页面中运行
 * 负责读取页面中的广告数据
 */

const AdsDataReader = {
  // 从页面 DOM 中读取广告数据
  readAdsData() {
    const ads = [];
    
    // 查找广告行元素 - 针对 Facebook Ads Manager 表格结构
    const rowElements = document.querySelectorAll(
      'tr[data-testid*="ads_row"], tr.ads-row, [role="row"]'
    );

    rowElements.forEach((row) => {
      const adData = this.extractAdDataFromRow(row);
      if (adData && adData.name) {
        ads.push(adData);
      }
    });

    return ads;
  },

  // 从单个行中提取广告数据
  extractAdDataFromRow(row) {
    const cells = row.querySelectorAll('td, [role="gridcell"]');
    if (cells.length === 0) return null;

    const adData = {
      id: this.generateId(),
      name: this.getCellText(cells[0]) || 'Unknown',
      status: this.getCellText(cells[1]) || 'Unknown',
      impressions: this.parseNumber(this.getCellText(cells[2])),
      clicks: this.parseNumber(this.getCellText(cells[3])),
      spend: this.parseNumber(this.getCellText(cells[4])),
      conversions: this.parseNumber(this.getCellText(cells[5])),
      cpc: null,
      ctr: null,
      cpa: null,
      roas: null,
      timestamp: new Date().toISOString()
    };

    // 计算比率
    adData.ctr = adData.impressions > 0 
      ? ((adData.clicks / adData.impressions) * 100).toFixed(2) 
      : 0;
    
    adData.cpc = adData.clicks > 0 
      ? (adData.spend / adData.clicks).toFixed(2) 
      : 0;
    
    adData.cpa = adData.conversions > 0 
      ? (adData.spend / adData.conversions).toFixed(2) 
      : 0;

    return adData;
  },

  // 获取单元格文本
  getCellText(cell) {
    if (!cell) return '';
    // 移除所有子元素的文本，只获取直接文本
    const text = cell.textContent.trim();
    return text;
  },

  // 解析数字（处理逗号、货币符号等）
  parseNumber(str) {
    if (!str) return 0;
    // 移除货币符号、逗号等
    const cleaned = str.replace(/[$,]/g, '').trim();
    const num = parseFloat(cleaned);
    return isNaN(num) ? 0 : num;
  },

  // 生成唯一 ID
  generateId() {
    return 'ad_' + Math.random().toString(36).substr(2, 9);
  }
};

// 监听来自 popup 的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'GET_ADS_DATA') {
    const adsData = AdsDataReader.readAdsData();
    sendResponse({ success: true, data: adsData });
  } else if (request.action === 'HIGHLIGHT_ADS') {
    highlightAds(request.adIds);
    sendResponse({ success: true });
  }
});

// 高亮广告
function highlightAds(adIds) {
  document.querySelectorAll('tr').forEach(row => {
    row.style.backgroundColor = '';
  });
  
  // 高亮指定的广告
  adIds.forEach(adId => {
    const row = document.querySelector(`[data-ad-id="${adId}"]`);
    if (row) {
      row.style.backgroundColor = 'yellow';
    }
  });
}

console.log('Facebook Ads Manager 分析助手已加载');
