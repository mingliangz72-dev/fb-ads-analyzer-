/**
 * 计算模块：进行各种数据计算和分析
 */

const Calculator = {
  // 计算 CTR（点击率）
  calculateCTR(clicks, impressions) {
    if (impressions === 0) return 0;
    return ((clicks / impressions) * 100).toFixed(2);
  },

  // 计算 CPC（单次点击成本）
  calculateCPC(spend, clicks) {
    if (clicks === 0) return 0;
    return (spend / clicks).toFixed(2);
  },

  // 计算 CPA（单次行动成本）
  calculateCPA(spend, conversions) {
    if (conversions === 0) return 0;
    return (spend / conversions).toFixed(2);
  },

  // 计算 ROAS（广告支出回报率）
  calculateROAS(revenue, spend) {
    if (spend === 0) return 0;
    return (revenue / spend).toFixed(2);
  },

  // 计算 ROI（投资回报率）
  calculateROI(revenue, spend) {
    if (spend === 0) return 0;
    return (((revenue - spend) / spend) * 100).toFixed(2);
  },

  // 检测 CTR 是否偏低
  isLowCTR(ctr, threshold = 0.5) {
    return parseFloat(ctr) < threshold;
  },

  // 检测 CPC 是否过高
  isHighCPC(cpc, avgCpc = null) {
    if (avgCpc === null) {
      // 如果没有平均值，使用通用阈值（$5 以上为过高）
      return parseFloat(cpc) > 5;
    }
    return parseFloat(cpc) > avgCpc * 1.5; // 高于平均值 50% 为过高
  },

  // 检测 ROAS 是否异常
  isAbnormalROAS(roas, threshold = 2) {
    const roasValue = parseFloat(roas);
    return roasValue < threshold || roasValue === 0;
  },

  // 分析广告组性能
  analyzeAdPerformance(ads, benchmarks = {}) {
    const analysis = {
      totalSpend: 0,
      totalImpressions: 0,
      totalClicks: 0,
      totalConversions: 0,
      avgCPC: 0,
      avgCTR: 0,
      alerts: [],
      recommendations: {
        pause: [],
        scaleUp: [],
        optimize: []
      }
    };

    // 计算总体指标
    ads.forEach(ad => {
      analysis.totalSpend += ad.spend;
      analysis.totalImpressions += ad.impressions;
      analysis.totalClicks += ad.clicks;
      analysis.totalConversions += ad.conversions;
    });

    analysis.avgCPC = this.calculateCPC(analysis.totalSpend, analysis.totalClicks);
    analysis.avgCTR = this.calculateCTR(analysis.totalClicks, analysis.totalImpressions);

    // 逐个广告分析
    ads.forEach(ad => {
      const alert = {
        adId: ad.id,
        adName: ad.name,
        issues: [],
        severity: 'info' // info, warning, danger
      };

      // 检测 CTR 过低
      if (this.isLowCTR(ad.ctr)) {
        alert.issues.push('CTR 偏低（<0.5%）');
        alert.severity = 'warning';
      }

      // 检测 CPC 过高
      if (this.isHighCPC(ad.cpc, analysis.avgCPC)) {
        alert.issues.push('CPC 过高（>平均值50%）');
        alert.severity = 'warning';
      }

      // 检测 ROAS 异常（需要用户输入 revenue）
      if (ad.roas && this.isAbnormalROAS(ad.roas)) {
        alert.issues.push('ROAS 异常（<2）');
        alert.severity = 'danger';
      }

      // 检测花费过高且转化少
      if (ad.spend > 500 && ad.conversions < 5) {
        alert.issues.push('花费过高但转化少，建议暂停');
        alert.severity = 'danger';
        analysis.recommendations.pause.push(ad.id);
      }

      // 检测高表现广告
      if (parseFloat(ad.ctr) > analysis.avgCTR * 1.5 && parseFloat(ad.cpc) < analysis.avgCPC) {
        alert.issues.push('高表现广告，建议放量');
        alert.severity = 'success';
        analysis.recommendations.scaleUp.push(ad.id);
      }

      if (alert.issues.length > 0) {
        analysis.alerts.push(alert);
      }
    });

    return analysis;
  },

  // 生成优化建议
  generateRecommendations(analysis) {
    const recommendations = [];

    if (analysis.recommendations.pause.length > 0) {
      recommendations.push({
        type: 'pause',
        message: `建议暂停 ${analysis.recommendations.pause.length} 个表现差的广告`,
        severity: 'danger'
      });
    }

    if (analysis.recommendations.scaleUp.length > 0) {
      recommendations.push({
        type: 'scaleUp',
        message: `发现 ${analysis.recommendations.scaleUp.length} 个高表现广告，建议增加预算`,
        severity: 'success'
      });
    }

    // 检测整体 CTR
    if (analysis.avgCTR < 0.5) {
      recommendations.push({
        type: 'improve_ctr',
        message: '整体 CTR 偏低（<0.5%），建议优化创意或定位',
        severity: 'warning'
      });
    }

    // 检测整体 CPC
    if (analysis.avgCPC > 5) {
      recommendations.push({
        type: 'reduce_cpc',
        message: '单次点击成本较高（>$5），建议优化出价策略',
        severity: 'warning'
      });
    }

    return recommendations;
  }
};

// 导出为 CommonJS（兼容不同环境）
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Calculator;
}
