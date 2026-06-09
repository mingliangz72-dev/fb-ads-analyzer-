# Random Joke Generator Chrome Extension

一个轻量级的 Chrome 扩展，使用外部 API 生成随机笑话。

## 🎭 功能特性

### 核心功能
- ✅ **随机笑话生成** - 从多个 API 获取随机笑话
- ✅ **多个 API 支持** - 集成官方笑话 API 和 Joke API
- ✅ **笑话分类** - 支持不同类型的笑话（通用、编程、敲门笑话等）
- ✅ **复制和分享** - 一键复制笑话到剪贴板或分享
- ✅ **收藏功能** - 保存喜爱的笑话
- ✅ **历史记录** - 查看之前获取的笑话
- ✅ **笑话搜索** - 按关键词搜索笑话
- ✅ **自定义字体大小** - 调整显示文字的大小（小、中、大）
- ✅ **本地存储** - 所有数据存储在本地

## 📦 项目结构

```
joke-generator/
├── manifest.json          # Manifest V3 配置
├── src/
│   ├── background.js      # 后台服务（API 调用）
│   └── popup.js           # Popup 交互逻辑
├── pages/
│   └── popup.html         # 主界面 HTML
├── styles/
│   └── popup.css          # 样式文件
├── icons/                 # 扩展图标
└── README.md              # 项目文档
```

## 🚀 安装与使用

### 步骤 1：克隆项目

```bash
git clone https://github.com/mingliangz72-dev/fb-ads-analyzer-.git
cd fb-ads-analyzer-/joke-generator
```

### 步骤 2：加载到 Chrome

1. 打开 Chrome 浏览器
2. 访问 `chrome://extensions/`
3. 启用右上角的 **"开发者模式"**
4. 点击 **"加载未打包的扩展程序"**
5. 选择 `joke-generator` 文件夹

### 步骤 3：使用扩展

1. 点击 Chrome 工具栏中的扩展图标
2. 选择笑话类别和 API
3. 点击 **"New Joke"** 获取笑话
4. 使用其他功能（复制、分享、收藏等）

## 🎮 功能说明

### 笑话生成

- **Category（分类）**
  - Any：任意笑话
  - General：通用笑话
  - Programming：编程笑话
  - Knock Knock：敲门笑话

- **API 选择**
  - Jokes API：官方笑话 API
  - Joke API：Joke API

### 操作按钮

- **New Joke** - 获取新笑话
- **Copy** - 复制笑话到剪贴板
- **Share** - 分享笑话
- **Favorite** - 收藏当前笑话

### 高级功能

- **历史记录** - 查看最近获取的 50 个笑话
- **收藏** - 管理喜爱的笑话
- **搜索** - 按关键词搜索笑话
- **字体大小** - 调整显示文字的大小（小、中、大）

## 🔗 API 源

### 官方笑话 API
- **URL**: https://official-joke-api.appspot.com
- **说明**: 提供通用笑话、敲门笑话等
- **免费**: 是
- **需要密钥**: 否

### Joke API
- **URL**: https://v2.jokeapi.dev
- **说明**: 提供多种类别笑话（编程、黑暗幽默等）
- **免费**: 是
- **需要密钥**: 否

## 💾 数据存储

所有数据都存储在本地的 Chrome 存储中：

- `settings` - 用户设置（分类、API 选择、字体大小）
- `favorites` - 收藏的笑话
- `history` - 浏览历史（最多 50 条）
- `lastJoke` - 最后一个笑话
- `lastUpdate` - 最后更新时间

## 🔐 隐私与安全

- ✅ **只读不写** - 不修改任何网站数据
- ✅ **本地处理** - 数据仅在本地存储
- ✅ **无跟踪** - 不收集用户信息
- ✅ **开源透明** - 完整源代码可审查

## 🛠️ 开发指南

### 修改笑话类别

编辑 `pages/popup.html` 的 `categorySelect` 部分：

```html
<select id="categorySelect">
  <option value="any">Any</option>
  <option value="your-category">Your Category</option>
</select>
```

### 添加新的 API

编辑 `src/background.js`：

```javascript
const JokeAPI = {
  apis: {
    jokesAPI: 'https://api.example.com',
    newAPI: 'https://new-api.com'
  },
  
  async getRandomJoke(category, apiType) {
    if (apiType === 'newAPI') {
      // 实现逻辑
    }
  }
};
```

### 修改样式

编辑 `styles/popup.css` 的 CSS 变量：

```css
:root {
  --primary-color: #ff6b6b;
  --secondary-color: #4ecdc4;
  /* 修改颜色和样式 */
}
```

## ❓ 常见问题

### Q: 为什么无法获取笑话？
A: 请检查：
1. 网络连接是否正常
2. API 服务是否在线
3. 浏览器是否允许扩展访问网络

### Q: 历史记录和收藏存储在哪里？
A: 存储在 Chrome 本地存储中，不会上传到任何服务器。

### Q: 支持离线使用吗？
A: 不支持。扩展需要网络连接来获取笑话。

### Q: 能在移动设备上使用吗？
A: Chrome Mobile 不支持加载本地扩展。仅支持桌面版 Chrome。

## 📝 更新日志

### v1.0.0 (2024-06-09)
- 初始版本发布
- 支持两个主要笑话 API
- 完整的收藏和历史功能
- 笑话搜索功能

## 📄 许可证

MIT License - 详见 [LICENSE](../LICENSE) 文件

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📧 联系

- Email: mingliangz72@gmail.com
- GitHub Issues: [提交问题](https://github.com/mingliangz72-dev/fb-ads-analyzer-/issues)

---

**免责声明**

本扩展仅用于娱乐目的。所有笑话来自公开 API，与开发者无关。
