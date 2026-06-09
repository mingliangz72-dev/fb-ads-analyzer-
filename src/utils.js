/**
 * 工具函数集
 */

const Utils = {
  // 格式化数字
  formatNumber(num, decimals = 2) {
    return parseFloat(num).toFixed(decimals);
  },

  // 格式化货币
  formatCurrency(amount, currency = 'USD') {
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    });
    return formatter.format(amount);
  },

  // 格式化百分比
  formatPercent(value) {
    return this.formatNumber(value, 2) + '%';
  },

  // 日期格式化
  formatDate(date) {
    if (typeof date === 'string') {
      date = new Date(date);
    }
    return date.toLocaleDateString('zh-CN');
  },

  // 时间戳转换
  timestampToDate(timestamp) {
    return new Date(timestamp).toLocaleString('zh-CN');
  },

  // 生成随机颜色
  randomColor() {
    return '#' + Math.floor(Math.random() * 16777215).toString(16);
  },

  // 深度克隆对象
  deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  },

  // 获取 URL 参数
  getUrlParam(name) {
    const url = new URL(window.location.href);
    return url.searchParams.get(name);
  },

  // 延迟函数
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  },

  // 防抖函数
  debounce(func, delay) {
    let timeout;
    return function (...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), delay);
    };
  },

  // 节流函数
  throttle(func, limit) {
    let inThrottle;
    return function (...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  }
};

// 导出
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Utils;
}
