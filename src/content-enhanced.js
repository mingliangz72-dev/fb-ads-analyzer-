/**
 * 增强的内容脚本 - 支持新数据结构和高级功能
 */

const AdsDataReader = {
  // 使用增强的解析器
  readAdsData() {
    const ads = DataParser.parseAdsData();
    console.log('[AdsDataReader] Successfully read', ads.length, 'ads');
    return ads;
  },

  // 监听页面数据变化
  watchForDataChanges(callback) {
    const observer = new MutationObserver(() => {
      const ads = this.readAdsData();
      callback(ads);
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-testid', 'class']
    });

    return observer;
  }
};

// 监听来自 popup 的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('[Content Script] Received message:', request.action);

  if (request.action === 'GET_ADS_DATA') {
    const adsData = AdsDataReader.readAdsData();
    sendResponse({ success: true, data: adsData });
  } 
  else if (request.action === 'GET_PAGE_INFO') {
    sendResponse({ 
      success: true, 
      title: document.title,
      url: window.location.href
    });
  }
  else if (request.action === 'HIGHLIGHT_ANOMALIES') {
    highlightAnomalousAds(request.anomalies);
    sendResponse({ success: true });
  }
});

// 高亮异常广告
function highlightAnomalousAds(anomalies) {
  // 清除之前的高亮
  document.querySelectorAll('.fb-ads-highlight').forEach(el => {
    el.classList.remove('fb-ads-highlight');
  });

  // 为异常广告添加高亮
  anomalies.forEach(anomaly => {
    const rows = document.querySelectorAll('tr');
    rows.forEach(row => {
      if (row.textContent.includes(anomaly.adName)) {
        const severityClass = `highlight-${anomaly.severity}`;
        row.classList.add('fb-ads-highlight', severityClass);
      }
    });
  });
}

console.log('[Content Script] Enhanced content script loaded');
