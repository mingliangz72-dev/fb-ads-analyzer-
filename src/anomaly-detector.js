/**
 * 异常检测引擎 - 识别广告异常现象
 */

const AnomalyDetector = {
  // 异常类型定义
  ANOMALY_TYPES: {
    LOW_CTR: 'low_ctr',
    HIGH_CPC: 'high_cpc',
    ZERO_CONVERSIONS: 'zero_conversions',
    HIGH_CPA: 'high_cpa',
    SPEND_SPIKE: 'spend_spike',
    CONVERSION_DROP: 'conversion_drop',
    IMPRESSION_SPIKE: 'impression_spike'
  },

  // 严重程度级别
  SEVERITY_LEVELS: {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high',
    CRITICAL: 'critical'
  },

  // 检测异常
  detectAnomalies(ads, benchmarks = {}) {
    const anomalies = [];
    const defaultBenchmarks = this.calculateBenchmarks(ads);
    const finalBenchmarks = { ...defaultBenchmarks, ...benchmarks };

    ads.forEach(ad => {
      const adAnomalies = this.checkAdAnomalies(ad, finalBenchmarks);
      anomalies.push(...adAnomalies);
    });

    return anomalies.sort((a, b) => {
      const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
      return severityOrder[b.severity] - severityOrder[a.severity];
    });
  },

  // 检查单个广告的异常
  checkAdAnomalies(ad, benchmarks) {
    const anomalies = [];

    // 1. 低 CTR
    if (ad.ctr < benchmarks.avgCTR * 0.5 && ad.impressions > 100) {
      anomalies.push({
        type: this.ANOMALY_TYPES.LOW_CTR,
        adId: ad.id,
        adName: ad.name,
        severity: this.calculateSeverity(ad.ctr, benchmarks.avgCTR, 0.5),
        message: `CTR is ${ad.ctr}%, below average ${benchmarks.avgCTR.toFixed(2)}%`,
        value: ad.ctr,
        benchmark: benchmarks.avgCTR,
        timestamp: new Date().toISOString()
      });
    }

    // 2. 高 CPC
    if (ad.cpc > benchmarks.avgCPC * 1.5 && ad.clicks > 10) {
      anomalies.push({
        type: this.ANOMALY_TYPES.HIGH_CPC,
        adId: ad.id,
        adName: ad.name,
        severity: this.calculateSeverity(ad.cpc, benchmarks.avgCPC, 1.5),
        message: `CPC is $${ad.cpc}, above average $${benchmarks.avgCPC.toFixed(2)}`,
        value: ad.cpc,
        benchmark: benchmarks.avgCPC,
        timestamp: new Date().toISOString()
      });
    }

    // 3. 零转化
    if (ad.spend > 100 && ad.clicks > 20 && ad.conversions === 0) {
      anomalies.push({
        type: this.ANOMALY_TYPES.ZERO_CONVERSIONS,
        adId: ad.id,
        adName: ad.name,
        severity: this.SEVERITY_LEVELS.HIGH,
        message: `No conversions despite $${ad.spend} spent and ${ad.clicks} clicks`,
        value: ad.conversions,
        benchmark: 'should have conversions',
        timestamp: new Date().toISOString()
      });
    }

    // 4. 高 CPA
    if (ad.cpa > benchmarks.avgCPA * 2 && ad.conversions > 5) {
      anomalies.push({
        type: this.ANOMALY_TYPES.HIGH_CPA,
        adId: ad.id,
        adName: ad.name,
        severity: this.calculateSeverity(ad.cpa, benchmarks.avgCPA, 2),
        message: `CPA is $${ad.cpa}, double the average $${benchmarks.avgCPA.toFixed(2)}`,
        value: ad.cpa,
        benchmark: benchmarks.avgCPA,
        timestamp: new Date().toISOString()
      });
    }

    // 5. 花费激增
    if (ad.spend > benchmarks.avgSpend * 2) {
      anomalies.push({
        type: this.ANOMALY_TYPES.SPEND_SPIKE,
        adId: ad.id,
        adName: ad.name,
        severity: this.SEVERITY_LEVELS.MEDIUM,
        message: `Spending $${ad.spend}, double the average $${benchmarks.avgSpend.toFixed(2)}`,
        value: ad.spend,
        benchmark: benchmarks.avgSpend,
        timestamp: new Date().toISOString()
      });
    }

    // 6. 展示激增但点击少
    if (ad.impressions > benchmarks.avgImpressions * 3 && ad.ctr < benchmarks.avgCTR) {
      anomalies.push({
        type: this.ANOMALY_TYPES.IMPRESSION_SPIKE,
        adId: ad.id,
        adName: ad.name,
        severity: this.SEVERITY_LEVELS.MEDIUM,
        message: `High impressions (${ad.impressions}) but low CTR (${ad.ctr}%)`,
        value: ad.impressions,
        benchmark: benchmarks.avgImpressions,
        timestamp: new Date().toISOString()
      });
    }

    return anomalies;
  },

  // 计算基准数据
  calculateBenchmarks(ads) {
    if (ads.length === 0) {
      return {
        avgCTR: 0.5,
        avgCPC: 5,
        avgCPA: 20,
        avgSpend: 100,
        avgImpressions: 1000,
        medianCTR: 0.5,
        medianCPC: 5
      };
    }

    const validAds = ads.filter(ad => ad.impressions > 0);

    return {
      avgCTR: validAds.reduce((sum, ad) => sum + ad.ctr, 0) / validAds.length,
      avgCPC: validAds.filter(ad => ad.clicks > 0).reduce((sum, ad) => sum + ad.cpc, 0) / Math.max(validAds.filter(ad => ad.clicks > 0).length, 1),
      avgCPA: validAds.filter(ad => ad.conversions > 0).reduce((sum, ad) => sum + ad.cpa, 0) / Math.max(validAds.filter(ad => ad.conversions > 0).length, 1),
      avgSpend: validAds.reduce((sum, ad) => sum + ad.spend, 0) / validAds.length,
      avgImpressions: validAds.reduce((sum, ad) => sum + ad.impressions, 0) / validAds.length,
      medianCTR: this.median(validAds.map(ad => ad.ctr)),
      medianCPC: this.median(validAds.filter(ad => ad.clicks > 0).map(ad => ad.cpc))
    };
  },

  // 计算严重程度
  calculateSeverity(value, benchmark, threshold) {
    const deviation = Math.abs(value - benchmark) / benchmark;
    
    if (deviation >= threshold * 2) {
      return this.SEVERITY_LEVELS.CRITICAL;
    } else if (deviation >= threshold * 1.5) {
      return this.SEVERITY_LEVELS.HIGH;
    } else if (deviation >= threshold) {
      return this.SEVERITY_LEVELS.MEDIUM;
    } else {
      return this.SEVERITY_LEVELS.LOW;
    }
  },

  // 中位数
  median(arr) {
    const sorted = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  },

  // 获取异常摘要
  getAnomalySummary(anomalies) {
    const summary = {
      total: anomalies.length,
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
      byType: {}
    };

    anomalies.forEach(anomaly => {
      summary[anomaly.severity]++;
      summary.byType[anomaly.type] = (summary.byType[anomaly.type] || 0) + 1;
    });

    return summary;
  },

  // 生成异常报告
  generateReport(anomalies, ads) {
    const summary = this.getAnomalySummary(anomalies);
    const benchmarks = this.calculateBenchmarks(ads);

    return {
      timestamp: new Date().toISOString(),
      summary: summary,
      benchmarks: benchmarks,
      anomalies: anomalies,
      recommendations: this.generateRecommendations(anomalies)
    };
  },

  // 生成建议
  generateRecommendations(anomalies) {
    const recommendations = [];

    const criticalCount = anomalies.filter(a => a.severity === 'critical').length;
    if (criticalCount > 0) {
      recommendations.push({
        priority: 'critical',
        message: `${criticalCount} critical anomalies detected. Immediate action required.`
      });
    }

    const lowCTRAds = anomalies.filter(a => a.type === 'low_ctr');
    if (lowCTRAds.length > 0) {
      recommendations.push({
        priority: 'high',
        message: `${lowCTRAds.length} ads have low CTR. Consider improving creative or targeting.`
      });
    }

    const highCPCAds = anomalies.filter(a => a.type === 'high_cpc');
    if (highCPCAds.length > 0) {
      recommendations.push({
        priority: 'high',
        message: `${highCPCAds.length} ads have high CPC. Review bidding strategy.`
      });
    }

    const zeroConvAds = anomalies.filter(a => a.type === 'zero_conversions');
    if (zeroConvAds.length > 0) {
      recommendations.push({
        priority: 'critical',
        message: `${zeroConvAds.length} ads with no conversions. Pause or optimize immediately.`
      });
    }

    return recommendations;
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = AnomalyDetector;
}
