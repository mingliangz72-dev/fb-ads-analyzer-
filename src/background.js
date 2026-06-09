/**
 * 后台服务工作者：处理全局逻辑
 */

chrome.runtime.onInstalled.addListener(() => {
  console.log('Facebook Ads Manager 分析助手已安装');
});

// 监听来自 popup 的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'SAVE_ADS_DATA') {
    // 保存数据到 chrome storage
    chrome.storage.local.set({ adsData: request.data }, () => {
      sendResponse({ success: true });
    });
    return true;
  }

  if (request.action === 'GET_SAVED_ADS_DATA') {
    chrome.storage.local.get('adsData', (result) => {
      sendResponse({ success: true, data: result.adsData || [] });
    });
    return true;
  }
});
