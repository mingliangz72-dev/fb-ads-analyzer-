# Facebook Ads Manager 分析助手

一个强大的 Chrome 扩展，用于在 Facebook Ads Manager 中进行数据分析、异常检测和优化建议。

## 🎯 功能特性

### 核心功能
- ✅ **只读数据读取** - 仅读取当前页面可见的广告数据，不修改任何数据
- ✅ **自动计算指标** - CTR、CPC、CPA、ROAS、ROI 自动计算
- ✅ **异常检测** - 自动标红低效广告，标绿高表现广告
- ✅ **智能建议** - 基于数据分析生成优化建议
- ✅ **数据导出** - 支持导出 CSV、JSON、HTML 格式
- ✅ **ROAS 计算** - 支持手动输入成本、回收后自动计算 ROAS/ROI
- ✅ **代码结构清晰** - 模块化设计，易于二次开发

### 高级功能
- 📊 数据摘要统计
- ⚠️ 实时异常提示
- 💡 智能优化建议
- 📋 详细广告数据表
- 🧮 ROAS/ROI 计算器
- 💾 数据导出功能

## 📦 项目结构

```
fb-ads-analyzer/
├── manifest.json           # Manifest V3 配置
├── src/
│   ├── background.js       # 后台服务工作者
│   ├── content.js          # 内容脚本（数据读取）
│   ├── panel.js            # 面板交互逻辑
│   ├── calculator.js       # 计算和分析模块
│   ├── exporter.js         # 数据导出模块
│   └── utils.js            # 工具函数
├── pages/
│   └── popup.html          # 分析面板 HTML
├── styles/
│   ├── popup.css           # Popup 样式
│   └── panel.css           # 面板样式
├── icons/                  # 扩展图标
└── README.md              # 项目文档
```

## 🚀 安装指南

### 方式一：从源代码安装（开发模式）

1. **克隆项目**
   ```bash
   git clone https://github.com/mingliangz72-dev/fb-ads-analyzer-.git
   cd fb-ads-analyzer-
   ```

2. **打开 Chrome 扩展页面**
   - 在 Chrome 中访问 `chrome://extensions/`
   - 启用右上角的「开发者模式」
   - 点击「加载未打包的扩展程序」
   - 选择项目文件夹

3. **完成安装**
   - 刷新 Facebook Ads Manager 页面
   - 点击 Chrome 工具栏中的扩展图标

### 方式二：打包发布

```bash
# 打包扩展
zip -r fb-ads-analyzer.zip . -x "*.git*" "node_modules/*"
```

## 📖 使用指南

### 基本操作

1. **打开扩展**
   - 在 Facebook Ads Manager 页面中点击扩展图标
   - 自动加载页面中的广告数据

2. **查看数据分析**
   - 📈 数据摘要 - 总花费、总展示、平均 CPC 等
   - ⚠️ 异常提示 - 标记有问题的广告
   - 📋 广告明细 - 详细的广告数据表
   - 💡 优化建议 - 基于数据的改进建议

3. **计算 ROAS**
   - 点击「计算 ROAS/ROI」按钮
   - 输入总回收金额和总成本
   - 自动计算 ROAS 和 ROI 指标

4. **导出数据**
   - 点击「导出 CSV」或「导出 JSON」
   - 数据会自动下载到本地

## 🔒 隐私和安全

### 安全承诺

✅ **仅读不写** - 扩展只读取页面数据，不修改任何广告账户数据

✅ **不绕过登录** - 不破解验证码，不伪造数据，不自动操作广告账户

✅ **本地存储** - 所有数据处理都在本地进行，不上传到第三方服务器

✅ **无后台追踪** - 不收集用户信息，不进行隐蔽追踪

✅ **开源透明** - 完整的源代码，任何人都可以审计

## 📊 计算公式

### 关键指标

```
CTR(点击率) = (点击数 / 展示数) × 100%

CPC(单次点击成本) = 花费 / 点击数

CPA(单次行动成本) = 花费 / 转化数

ROAS(广告支出回报率) = 回收金额 / 花费

ROI(投资回报率) = ((回收金额 - 花费) / 花费) × 100%
```

### 异常检测标准

| 指标 | 异常标准 | 建议 |
|------|--------|------|
| CTR | < 0.5% | 优化创意或定位 |
| CPC | > 平均值 50% | 优化出价策略 |
| ROAS | < 2 | 暂停或调整广告 |
| 高花费低转化 | 花费 > $500 且转化 < 5 | 立即暂停 |

## 🛠️ 开发指南

### 技术栈
- **Manifest V3** - 最新的扩展开发标准
- **Vanilla JavaScript** - 无框架依赖，轻量级
- **Chrome API** - 原生 Chrome 扩展 API

### 二次开发

#### 添加新的计算函数

编辑 `src/calculator.js`：

```javascript
const Calculator = {
  // 新增计算方法
  calculateNewMetric(param1, param2) {
    // 实现逻辑
    return result;
  }
};
```

#### 添加新的数据字段

编辑 `src/content.js` 的 `extractAdDataFromRow` 方法：

```javascript
extractAdDataFromRow(row) {
  const cells = row.querySelectorAll('td, [role="gridcell"]');
  const adData = {
    // 现有字段...
    newField: this.parseNumber(this.getCellText(cells[6]))
  };
  return adData;
}
```

#### 修改 UI 样式

编辑 `styles/popup.css` 进行样式调整。

#### 添加新的导出格式

编辑 `src/exporter.js`：

```javascript
const Exporter = {
  exportToNewFormat(ads, filename) {
    // 实现导出逻辑
    this.downloadFile(content, filename, 'mimeType');
  }
};
```

### 调试技巧

1. **查看控制台日志**
   - F12 打开开发者工具
   - 在 Console 标签查看日志输出

2. **检查内容脚本**
   - 右键点击扩展图标 → 检查 popup
   - 查看 Network 标签追踪消息传递

3. **调试后台脚本**
   - 在 `chrome://extensions/` 中找到扩展
   - 点击「检查后台页面」

## 📝 常见问题

### Q: 为什么扩展无法读取数据？
A: 确保：
1. 已在 Facebook Ads Manager 页面（business.facebook.com）
2. 已正确登录 Facebook 账户
3. 页面已完全加载
4. 尝试刷新页面重新加载扩展

### Q: 能否修改广告数据？
A: 否。扩展只读取数据，不修改任何内容。所有操作必须在 Facebook 官方平台完成。

### Q: 数据安全吗？
A: 完全安全。所有数据处理都在本地进行，不上传任何信息到外部服务器。

### Q: 能否在移动设备上使用？
A: Chrome 扩展仅支持桌面版 Chrome 浏览器。移动设备暂不支持。

## 🤝 贡献指南

欢迎贡献代码、报告 bug 或提出功能建议！

### 提交 Issue

请描述：
- 问题的具体现象
- 复现步骤
- 预期行为
- 实际行为

### 提交 Pull Request

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 🙋 支持

- 📧 邮件：mingliangz72@gmail.com
- 🐛 问题反馈：[GitHub Issues](https://github.com/mingliangz72-dev/fb-ads-analyzer-/issues)
- 💬 讨论区：[GitHub Discussions](https://github.com/mingliangz72-dev/fb-ads-analyzer-/discussions)

## 🎉 致谢

感谢所有贡献者和用户的支持！

---

**免责声明**

本扩展仅用于数据读取和分析，不修改任何 Facebook 广告账户数据。用户应自行承担使用本扩展的所有风险。开发者不对因使用本扩展而产生的任何损失负责。
