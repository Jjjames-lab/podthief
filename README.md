# PodThief - 小宇宙播客文稿一键生成工具

> 让每一个播客都能被阅读

## 🎯 项目简介

PodThief 是一款专为小宇宙播客用户设计的**极简文稿生成工具**。用户只需粘贴小宇宙播客链接，即可一键将播客转换为可阅读的文字稿。

### 核心特性

- **极简操作**: 一个链接，一个按钮，3步完成
- **快速生成**: 3分钟完成1小时播客文稿生成
- **高准确率**: 基于 Whisper AI，90%+ 识别准确率
- **隐私保护**: 不存储音频和文稿，即用即走
- **响应式设计**: 支持桌面端和移动端

---

## 🚀 快速开始

### 方式一：直接使用（演示模式）

```bash
# 克隆项目
git clone <repository-url>
cd podthief

# 直接在浏览器中打开
open web/index.html
```

> ⚠️ **注意**: 演示模式使用模拟数据，不会调用真实的 ASR 服务。

### 方式二：本地服务器（推荐）

```bash
# 使用 Python 启动本地服务器
cd web
python -m http.server 8000

# 或使用 Node.js
npx http-server -p 8000

# 访问 http://localhost:8000
```

---

## 📁 项目结构

```
podthief/
├── docs/                   # 文档目录
│   ├── 需求评估文档.md
│   └── PRD文档.md
├── web/                    # Web 应用
│   ├── index.html         # 主页面
│   ├── css/
│   │   └── style.css      # 样式文件
│   └── js/
│       └── app.js         # 核心逻辑
├── memory.md              # 项目记忆
└── README.md              # 项目说明
```

---

## 🔧 技术栈

- **前端**: HTML5 + CSS3 + Vanilla JavaScript
- **ASR 服务**: OpenAI Whisper API
- **CORS 代理**: allorigins.win
- **设计风格**: 现代简约，响应式布局

---

## 📖 使用说明

### 1. 输入链接

```
https://xiaoyuzhoufm.com/episodes/xxxxxxxx
```

### 2. 点击生成

点击"开始生成文稿"按钮，系统会：
- 提取音频链接
- 调用 ASR 服务
- 生成文稿

### 3. 查看结果

- 查看生成的文稿
- 复制到剪贴板
- 下载为 TXT 文件

---

## ⚙️ 配置说明

### 启用真实的 ASR 服务

默认情况下，应用使用**模拟数据**演示。要启用真实的文稿生成功能：

#### 步骤 1: 获取 API Key

访问 [OpenAI Platform](https://platform.openai.com/) 获取 API Key。

#### 步骤 2: 创建后端代理（安全）

出于安全考虑，**不要在前端直接暴露 API Key**。创建一个简单的后端服务：

```javascript
// server.js (Node.js + Express)
const express = require('express');
const FormData = require('form-data');
const fetch = require('node-fetch');

const app = express();

app.post('/api/transcribe', async (req, res) => {
    const { audioUrl } = req.body;

    // 1. 下载音频文件
    const audioResponse = await fetch(audioUrl);
    const audioBuffer = await audioResponse.buffer();

    // 2. 调用 Whisper API
    const formData = new FormData();
    formData.append('file', audioBuffer, 'audio.mp3');
    formData.append('model', 'whisper-1');

    const whisperResponse = await fetch('https://api.openai.com/v1/audio/transcriptions', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
            ...formData.getHeaders(),
        },
        body: formData,
    });

    const result = await whisperResponse.json();
    res.json({ text: result.text });
});

app.listen(3000);
```

#### 步骤 3: 修改前端代码

编辑 `web/js/app.js`，修改 `callWhisperAPI` 函数：

```javascript
async function callWhisperAPI(audioUrl, title) {
    const response = await fetch('http://localhost:3000/api/transcribe', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ audioUrl }),
    });

    const result = await response.json();
    return result.text;
}
```

---

## 🎨 功能特性

### ✅ 已实现 (v1.0)

- [x] 链接验证和格式化
- [x] 网页爬取和元数据提取
- [x] 进度展示和状态更新
- [x] 文稿展示和格式化
- [x] 一键复制功能
- [x] TXT 文件下载
- [x] 响应式设计
- [x] 错误处理和提示
- [x] 模拟数据演示

### 🔄 计划中 (v2.0)

- [ ] 真实 ASR 服务集成
- [ ] 用户系统和登录
- [ ] 历史记录保存
- [ ] 批量处理多个链接
- [ ] 多种导出格式（PDF、Word）
- [ ] 文稿编辑功能
- [ ] 分享功能
- [ ] 浏览器插件
- [ ] 微信小程序

---

## 📊 成本估算

### Whisper API 定价

- **价格**: $0.006 / 分钟
- **1小时播客**: ~$0.36
- **1000次/月**: ~$360

### 优化建议

1. **限制免费额度**: 每日3次
2. **付费订阅**: ¥9.9/月 无限次数
3. **分段处理**: 超过1小时的音频分段识别

---

## ⚠️ 注意事项

### 法律合规

1. **版权声明**: 仅限个人学习使用，请勿商业用途
2. **数据保护**: 不存储用户音频和文稿
3. **服务条款**: 遵守小宇宙平台使用协议

### 技术限制

1. **音频格式**: 支持 mp3, wav, m4a 等常见格式
2. **文件大小**: Whisper API 限制 25MB
3. **语言支持**: 主要支持中文，其他语言识别率可能较低
4. **处理时间**: 1小时音频约需3-5分钟

---

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

### 开发流程

1. Fork 本项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

---

## 📝 文档

- [需求评估文档](docs/需求评估文档.md) - 完整的需求分析和可行性评估
- [PRD文档](docs/PRD文档.md) - 详细的产品需求文档
- [项目记忆](memory.md) - 项目开发记录

---

## 📮 联系方式

- **产品经理**: James
- **开发者**: Claude
- **项目地址**: [GitHub Repository]

---

## 📄 许可证

本项目采用 MIT 许可证。详见 [LICENSE](LICENSE) 文件。

---

## 🙏 致谢

- [小宇宙](https://xiaoyuzhoufm.com) - 优秀的播客平台
- [OpenAI Whisper](https://github.com/openai/whisper) - 强大的语音识别模型
- [allorigins](https://allorigins.win/) - CORS 代理服务

---

**Made with ❤️ by James & Claude**

让每一个播客都能被阅读 🎧
