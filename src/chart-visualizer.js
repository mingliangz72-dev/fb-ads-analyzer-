/**
 * 图表可视化模块 - 使用 Chart.js 绘制广告数据图表
 */

const ChartVisualizer = {
  charts: {},
  chartColors: {
    primary: '#1877f2',
    success: '#31a24c',
    danger: '#d9534f',
    warning: '#f0ad4e',
    info: '#5bc0de'
  },

  // 创建柱状图（花费 vs 点击 vs 转化）
  createBarChart(ads, containerId = 'barChartContainer') {
    const ctx = document.getElementById(containerId)?.getContext('2d');
    if (!ctx) return null;

    // 取前 10 个广告
    const topAds = ads.slice(0, 10);

    const chartConfig = {
      type: 'bar',
      data: {
        labels: topAds.map(ad => ad.name.substring(0, 15)),
        datasets: [
          {
            label: 'Spend ($)',
            data: topAds.map(ad => ad.spend),
            backgroundColor: this.chartColors.danger,
            borderColor: this.chartColors.danger,
            borderWidth: 1
          },
          {
            label: 'Clicks',
            data: topAds.map(ad => ad.clicks),
            backgroundColor: this.chartColors.info,
            borderColor: this.chartColors.info,
            borderWidth: 1
          },
          {
            label: 'Conversions',
            data: topAds.map(ad => ad.conversions),
            backgroundColor: this.chartColors.success,
            borderColor: this.chartColors.success,
            borderWidth: 1
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            display: true,
            position: 'top'
          },
          title: {
            display: true,
            text: 'Top 10 Ads Performance'
          }
        },
        scales: {
          y: {
            beginAtZero: true
          }
        }
      }
    };

    // 销毁旧图表
    if (this.charts[containerId]) {
      this.charts[containerId].destroy();
    }

    this.charts[containerId] = new Chart(ctx, chartConfig);
    return this.charts[containerId];
  },

  // 创建折线图（CTR 和 CPC 趋势）
  createLineChart(ads, containerId = 'lineChartContainer') {
    const ctx = document.getElementById(containerId)?.getContext('2d');
    if (!ctx) return null;

    const topAds = ads.slice(0, 10);

    const chartConfig = {
      type: 'line',
      data: {
        labels: topAds.map(ad => ad.name.substring(0, 15)),
        datasets: [
          {
            label: 'CTR (%)',
            data: topAds.map(ad => ad.ctr),
            borderColor: this.chartColors.primary,
            backgroundColor: 'rgba(24, 119, 242, 0.1)',
            tension: 0.3,
            borderWidth: 2
          },
          {
            label: 'CPC ($)',
            data: topAds.map(ad => ad.cpc),
            borderColor: this.chartColors.warning,
            backgroundColor: 'rgba(240, 173, 78, 0.1)',
            tension: 0.3,
            borderWidth: 2,
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        interaction: {
          mode: 'index',
          intersect: false
        },
        plugins: {
          legend: {
            display: true,
            position: 'top'
          },
          title: {
            display: true,
            text: 'CTR & CPC Trends'
          }
        },
        scales: {
          y: {
            type: 'linear',
            display: true,
            position: 'left',
            title: {
              display: true,
              text: 'CTR (%)'
            }
          },
          y1: {
            type: 'linear',
            display: true,
            position: 'right',
            title: {
              display: true,
              text: 'CPC ($)'
            },
            grid: {
              drawOnChartArea: false
            }
          }
        }
      }
    };

    if (this.charts[containerId]) {
      this.charts[containerId].destroy();
    }

    this.charts[containerId] = new Chart(ctx, chartConfig);
    return this.charts[containerId];
  },

  // 创建饼图（广告组占比）
  createPieChart(ads, containerId = 'pieChartContainer') {
    const ctx = document.getElementById(containerId)?.getContext('2d');
    if (!ctx) return null;

    // 计算花费占比
    const topAds = ads.slice(0, 8);
    const otherSpend = ads.slice(8).reduce((sum, ad) => sum + ad.spend, 0);

    const labels = [...topAds.map(ad => ad.name.substring(0, 12))];
    const data = [...topAds.map(ad => ad.spend)];

    if (otherSpend > 0) {
      labels.push('Others');
      data.push(otherSpend);
    }

    const chartConfig = {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [
          {
            data: data,
            backgroundColor: [
              '#FF6384',
              '#36A2EB',
              '#FFCE56',
              '#4BC0C0',
              '#9966FF',
              '#FF9F40',
              '#FF6384',
              '#C9CBCF'
            ],
            borderColor: '#fff',
            borderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            display: true,
            position: 'right'
          },
          title: {
            display: true,
            text: 'Spend Distribution by Ad'
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const label = context.label || '';
                const value = context.parsed || 0;
                const sum = context.dataset.data.reduce((a, b) => a + b, 0);
                const percentage = ((value / sum) * 100).toFixed(1);
                return `${label}: $${value.toFixed(2)} (${percentage}%)`;
              }
            }
          }
        }
      }
    };

    if (this.charts[containerId]) {
      this.charts[containerId].destroy();
    }

    this.charts[containerId] = new Chart(ctx, chartConfig);
    return this.charts[containerId];
  },

  // 创建散点图（花费 vs 转化率）
  createScatterChart(ads, containerId = 'scatterChartContainer') {
    const ctx = document.getElementById(containerId)?.getContext('2d');
    if (!ctx) return null;

    const data = ads.map(ad => ({
      x: ad.spend,
      y: ad.conversionRate,
      label: ad.name,
      status: ad.status
    }));

    const chartConfig = {
      type: 'scatter',
      data: {
        datasets: [
          {
            label: 'Active Ads',
            data: data.filter(d => d.status === 'active'),
            backgroundColor: this.chartColors.success,
            borderColor: this.chartColors.success,
            showLine: false
          },
          {
            label: 'Paused Ads',
            data: data.filter(d => d.status === 'paused'),
            backgroundColor: this.chartColors.warning,
            borderColor: this.chartColors.warning,
            showLine: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            display: true
          },
          title: {
            display: true,
            text: 'Spend vs Conversion Rate'
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                return `Spend: $${context.parsed.x.toFixed(2)}, Conv Rate: ${context.parsed.y.toFixed(2)}%`;
              }
            }
          }
        },
        scales: {
          x: {
            title: {
              display: true,
              text: 'Spend ($)'
            }
          },
          y: {
            title: {
              display: true,
              text: 'Conversion Rate (%)'
            }
          }
        }
      }
    };

    if (this.charts[containerId]) {
      this.charts[containerId].destroy();
    }

    this.charts[containerId] = new Chart(ctx, chartConfig);
    return this.charts[containerId];
  },

  // 创建所有图表
  createAllCharts(ads) {
    this.createBarChart(ads);
    this.createLineChart(ads);
    this.createPieChart(ads);
    this.createScatterChart(ads);
  },

  // 销毁所有图表
  destroyAllCharts() {
    Object.values(this.charts).forEach(chart => {
      if (chart) chart.destroy();
    });
    this.charts = {};
  },

  // 更新所有图表
  updateAllCharts(ads) {
    this.destroyAllCharts();
    this.createAllCharts(ads);
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = ChartVisualizer;
}
