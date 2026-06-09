/**
 * 导出模块：支持导出 CSV 等格式
 */

const Exporter = {
  // 导出为 CSV
  exportToCSV(ads, filename = 'ads-data.csv') {
    const headers = [
      '广告名称',
      '状态',
      '展示',
      '点击',
      '花费',
      '转化',
      'CTR(%)',
      'CPC($)',
      'CPA($)',
      'ROAS',
      'ROI(%)',
      '时间戳'
    ];

    const rows = ads.map(ad => [
      this.escapeCSV(ad.name),
      ad.status,
      ad.impressions,
      ad.clicks,
      ad.spend.toFixed(2),
      ad.conversions,
      ad.ctr,
      ad.cpc,
      ad.cpa,
      ad.roas || '-',
      ad.roi || '-',
      ad.timestamp
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    this.downloadFile(csv, filename, 'text/csv');
  },

  // 导出为 JSON
  exportToJSON(ads, filename = 'ads-data.json') {
    const json = JSON.stringify(ads, null, 2);
    this.downloadFile(json, filename, 'application/json');
  },

  // 导出为 HTML 表格
  exportToHTML(ads, filename = 'ads-data.html') {
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Facebook Ads 数据报告</title>
  <style>
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    th { background-color: #4CAF50; color: white; }
    tr:nth-child(even) { background-color: #f2f2f2; }
  </style>
</head>
<body>
  <h1>Facebook Ads Manager 数据报告</h1>
  <p>导出时间：${new Date().toLocaleString()}</p>
  <table>
    <tr>
      <th>广告名称</th>
      <th>状态</th>
      <th>展示</th>
      <th>点击</th>
      <th>花费</th>
      <th>转化</th>
      <th>CTR(%)</th>
      <th>CPC($)</th>
      <th>CPA($)</th>
      <th>ROAS</th>
    </tr>
    ${ads.map(ad => `
    <tr>
      <td>${ad.name}</td>
      <td>${ad.status}</td>
      <td>${ad.impressions}</td>
      <td>${ad.clicks}</td>
      <td>\$${ad.spend.toFixed(2)}</td>
      <td>${ad.conversions}</td>
      <td>${ad.ctr}%</td>
      <td>\$${ad.cpc}</td>
      <td>\$${ad.cpa}</td>
      <td>${ad.roas || '-'}</td>
    </tr>
    `).join('')}
  </table>
</body>
</html>
    `;
    this.downloadFile(html, filename, 'text/html');
  },

  // 下载文件
  downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },

  // 转义 CSV 特殊字符
  escapeCSV(str) {
    if (!str) return '';
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }
};

// 导出为 CommonJS
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Exporter;
}
