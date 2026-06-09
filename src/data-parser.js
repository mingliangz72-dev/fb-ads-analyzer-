/**
 * 增强数据解析器 - 适配最新 Facebook Ads Manager 页面结构
 */

const DataParser = {
  // Facebook 表格行的多种选择器
  TABLE_SELECTORS: [
    'tr[data-testid*="ads_row"]',
    'tr.ads-row',
    '[role="row"][data-testid*="row"]',
    'tr[data-row-key]',
    'div[data-testid*="row"] > div',
    'tr[class*="row"]'
  ],

  // 列标题映射
  COLUMN_MAPPING: {
    'name': ['Ad Name', '广告名称', 'Name'],
    'status': ['Status', '状态', 'State'],
    'impressions': ['Impressions', '展示', 'Imp.', 'Impr'],
    'clicks': ['Clicks', '点击', 'Clks'],
    'spend': ['Amount Spent', '花费', 'Cost', '成本', 'Spend'],
    'conversions': ['Conversions', '转化', 'Conv'],
    'ctr': ['CTR', '点击率'],
    'cpc': ['CPC', '单次点击成本'],
    'cpa': ['CPA', '单次转化成本']
  },

  // 解析页面中的所有广告数据
  parseAdsData() {
    const ads = [];
    
    // 尝试多种表格选择器
    for (const selector of this.TABLE_SELECTORS) {
      const rows = document.querySelectorAll(selector);
      
      if (rows.length > 0) {
        console.log(`[DataParser] Found ${rows.length} rows using selector: ${selector}`);
        
        rows.forEach((row, index) => {
          try {
            const adData = this.extractAdDataFromRow(row, index);
            if (adData && adData.name && adData.name !== 'Unknown') {
              ads.push(adData);
            }
          } catch (error) {
            console.error(`[DataParser] Error parsing row ${index}:`, error);
          }
        });

        if (ads.length > 0) {
          console.log(`[DataParser] Successfully parsed ${ads.length} ads`);
          return ads;
        }
      }
    }

    // 如果未能解析，记录日志
    console.warn('[DataParser] Unable to parse ads data from any selector');
    return ads;
  },

  // 从单行提取广告数据
  extractAdDataFromRow(row, index) {
    try {
      const cells = row.querySelectorAll('td, [role="gridcell"], div[data-testid*="cell"]');
      
      if (cells.length < 2) {
        return null;
      }

      // 获取所有单元格的文本
      const cellTexts = Array.from(cells).map(cell => this.getCellText(cell));
      
      // 广告名称通常在第一列
      const adName = cellTexts[0] || `Ad ${index}`;
      
      const adData = {
        id: this.generateId(),
        name: adName,
        status: this.extractStatus(cellTexts),
        impressions: this.parseNumber(cellTexts),
        clicks: this.parseNumber(cellTexts, 'click'),
        spend: this.parseNumber(cellTexts, 'spend'),
        conversions: this.parseNumber(cellTexts, 'conversion'),
        timestamp: new Date().toISOString(),
        rowData: cellTexts
      };

      // 计算关键指标
      this.calculateMetrics(adData);

      return adData;
    } catch (error) {
      console.error('[DataParser] Error extracting ad data:', error);
      return null;
    }
  },

  // 获取单元格文本
  getCellText(cell) {
    if (!cell) return '';
    
    // 移除脚本标签和样式标签
    const clone = cell.cloneNode(true);
    Array.from(clone.querySelectorAll('script, style')).forEach(el => el.remove());
    
    let text = clone.textContent.trim();
    
    // 清理文本
    text = text.replace(/\s+/g, ' ').trim();
    
    return text;
  },

  // 智能提取状态
  extractStatus(cellTexts) {
    const statusIndicators = {
      'active': ['ACTIVE', '活跃', '进行中', 'Running'],
      'paused': ['PAUSED', '已暂停', '暂停'],
      'ended': ['ENDED', '已结束', '结束'],
      'pending': ['PENDING', '待审核', 'Pending']
    };

    for (const [status, indicators] of Object.entries(statusIndicators)) {
      for (const text of cellTexts) {
        for (const indicator of indicators) {
          if (text.toUpperCase().includes(indicator.toUpperCase())) {
            return status;
          }
        }
      }
    }

    return 'unknown';
  },

  // 智能解析数字（处理多个数字字段）
  parseNumber(cellTexts, hint = null) {
    for (let text of cellTexts) {
      if (!text) continue;
      
      // 移除货币符号、逗号、百分号等
      const cleaned = text.replace(/[$,€¥₹%]/g, '').trim();
      const num = parseFloat(cleaned);
      
      if (!isNaN(num) && num > 0) {
        // 如果有提示词，优先匹配
        if (hint) {
          // 这里可以根据上下文优化匹配
          continue; // 简化版本，返回第一个数字
        }
        return num;
      }
    }
    return 0;
  },

  // 计算关键指标
  calculateMetrics(adData) {
    // CTR（点击率）
    if (adData.impressions > 0) {
      adData.ctr = parseFloat(((adData.clicks / adData.impressions) * 100).toFixed(2));
    } else {
      adData.ctr = 0;
    }

    // CPC（单次点击成本）
    if (adData.clicks > 0) {
      adData.cpc = parseFloat((adData.spend / adData.clicks).toFixed(2));
    } else {
      adData.cpc = 0;
    }

    // CPA（单次转化成本）
    if (adData.conversions > 0) {
      adData.cpa = parseFloat((adData.spend / adData.conversions).toFixed(2));
    } else {
      adData.cpa = 0;
    }

    // CPM（千次展示成本）
    if (adData.impressions > 0) {
      adData.cpm = parseFloat(((adData.spend / adData.impressions) * 1000).toFixed(2));
    } else {
      adData.cpm = 0;
    }

    // 转化率
    if (adData.clicks > 0) {
      adData.conversionRate = parseFloat(((adData.conversions / adData.clicks) * 100).toFixed(2));
    } else {
      adData.conversionRate = 0;
    }
  },

  // 生成唯一 ID
  generateId() {
    return 'ad_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
  },

  // 验证数据质量
  validateAdData(adData) {
    return {
      valid: adData && adData.name && (adData.impressions > 0 || adData.clicks > 0 || adData.spend > 0),
      issues: []
    };
  },

  // 合并数据（去重）
  mergeAdData(oldData, newData) {
    const map = new Map();
    
    // 添加旧数据
    oldData.forEach(ad => {
      map.set(ad.name, ad);
    });
    
    // 更新新数据
    newData.forEach(ad => {
      if (map.has(ad.name)) {
        // 更新时间戳和指标
        const existing = map.get(ad.name);
        ad.firstSeen = existing.firstSeen || ad.timestamp;
      }
      map.set(ad.name, ad);
    });
    
    return Array.from(map.values());
  },

  // 导出为JSON
  exportJSON(ads) {
    return {
      exportTime: new Date().toISOString(),
      totalAds: ads.length,
      summary: this.calculateSummary(ads),
      ads: ads
    };
  },

  // 计算汇总数据
  calculateSummary(ads) {
    return {
      totalSpend: ads.reduce((sum, ad) => sum + ad.spend, 0),
      totalImpressions: ads.reduce((sum, ad) => sum + ad.impressions, 0),
      totalClicks: ads.reduce((sum, ad) => sum + ad.clicks, 0),
      totalConversions: ads.reduce((sum, ad) => sum + ad.conversions, 0),
      avgCTR: (ads.reduce((sum, ad) => sum + ad.ctr, 0) / ads.length).toFixed(2),
      avgCPC: (ads.reduce((sum, ad) => sum + ad.cpc, 0) / ads.length).toFixed(2),
      activeAds: ads.filter(ad => ad.status === 'active').length
    };
  }
};

// 导出
if (typeof module !== 'undefined' && module.exports) {
  module.exports = DataParser;
}
