/**
 * PodThief - 小宇宙播客文稿一键生成工具
 * 主应用逻辑
 */

// ===================================
// 配置
// ===================================

const CONFIG = {
    // CORS 代理（用于跨域请求）
    CORS_PROXY: 'https://api.allorigins.win/raw?url=',

    // Whisper API 配置
    // 注意：实际使用时需要替换为真实的 API Key
    // 为了安全，建议通过后端代理调用
    WHISPER_API: 'https://api.openai.com/v1/audio/transcriptions',

    // 小宇宙域名验证
    XIAOYUZHOU_DOMAIN: 'xiaoyuzhoufm.com',
};

// ===================================
// DOM 元素
// ===================================

const elements = {
    urlInput: null,
    submitBtn: null,
    errorBox: null,
    errorMessage: null,
    progressSection: null,
    progressBar: null,
    progressStatus: null,
    progressTime: null,
    resultSection: null,
    resultTitle: null,
    resultDuration: null,
    resultWordCount: null,
    resultTime: null,
    transcriptContent: null,
    copyBtn: null,
    downloadBtn: null,
    resetBtn: null,
    toast: null,
    toastMessage: null,
};

// ===================================
// 状态管理
// ===================================

const state = {
    isProcessing: false,
    currentUrl: '',
    currentTranscript: '',
    startTime: null,
};

// ===================================
// 初始化
// ===================================

function init() {
    // 获取 DOM 元素
    elements.urlInput = document.getElementById('urlInput');
    elements.submitBtn = document.getElementById('submitBtn');
    elements.errorBox = document.getElementById('errorBox');
    elements.errorMessage = document.getElementById('errorMessage');
    elements.progressSection = document.getElementById('progressSection');
    elements.progressBar = document.getElementById('progressBar');
    elements.progressStatus = document.getElementById('progressStatus');
    elements.progressTime = document.getElementById('progressTime');
    elements.resultSection = document.getElementById('resultSection');
    elements.resultTitle = document.getElementById('resultTitle');
    elements.resultDuration = document.getElementById('resultDuration');
    elements.resultWordCount = document.getElementById('resultWordCount');
    elements.resultTime = document.getElementById('resultTime');
    elements.transcriptContent = document.getElementById('transcriptContent');
    elements.copyBtn = document.getElementById('copyBtn');
    elements.downloadBtn = document.getElementById('downloadBtn');
    elements.resetBtn = document.getElementById('resetBtn');
    elements.toast = document.getElementById('toast');
    elements.toastMessage = document.getElementById('toastMessage');

    // 绑定事件
    bindEvents();

    console.log('PodThief initialized');
}

// ===================================
// 事件绑定
// ===================================

function bindEvents() {
    // 提交按钮
    elements.submitBtn.addEventListener('click', handleSubmit);

    // 输入框回车
    elements.urlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSubmit();
        }
    });

    // 输入框输入时隐藏错误
    elements.urlInput.addEventListener('input', () => {
        hideError();
    });

    // 复制按钮
    elements.copyBtn.addEventListener('click', handleCopy);

    // 下载按钮
    elements.downloadBtn.addEventListener('click', handleDownload);

    // 重新生成按钮
    elements.resetBtn.addEventListener('click', handleReset);
}

// ===================================
// 主要处理流程
// ===================================

async function handleSubmit() {
    const url = elements.urlInput.value.trim();

    // 验证 URL
    const validation = validateUrl(url);
    if (!validation.valid) {
        showError(validation.error);
        return;
    }

    // 开始处理
    state.isProcessing = true;
    state.currentUrl = url;
    state.startTime = Date.now();

    // 更新 UI
    setLoading(true);
    hideError();
    showProgress();

    try {
        // 步骤1: 提取音频链接 (0-30%)
        updateProgress(10, '正在获取网页内容...');
        const { audioUrl, title } = await extractAudio(url);

        updateProgress(30, `已找到播客: ${title}`);

        // 步骤2: 调用 ASR (30-90%)
        updateProgress(40, '正在生成文稿...');

        // 注意：这里需要真实的 API 调用
        // 由于这是一个演示，我们使用模拟数据
        const transcript = await callWhisperAPI(audioUrl, title);

        // 步骤3: 完成处理 (90-100%)
        updateProgress(95, '正在整理文稿...');

        // 模拟整理时间
        await sleep(500);

        updateProgress(100, '完成！');

        // 显示结果
        showResult({
            title,
            duration: '1小时23分', // 这里应该从音频元数据获取
            transcript,
        });

        showToast('✅ 文稿生成成功！');

    } catch (error) {
        console.error('Error:', error);
        showError(error.message || '处理失败，请稍后重试');
    } finally {
        state.isProcessing = false;
        setLoading(false);
        hideProgress();
    }
}

// ===================================
// URL 验证
// ===================================

function validateUrl(url) {
    if (!url) {
        return { valid: false, error: '请输入小宇宙播客链接' };
    }

    try {
        const urlObj = new URL(url);

        // 检查是否是小宇宙域名
        if (!urlObj.hostname.includes(CONFIG.XIAOYUZHOU_DOMAIN)) {
            return { valid: false, error: '这不是有效的小宇宙播客链接' };
        }

        return { valid: true };
    } catch (e) {
        return { valid: false, error: '链接格式不正确' };
    }
}

// ===================================
// 音频提取
// ===================================

async function extractAudio(url) {
    try {
        // 通过 CORS 代理获取网页
        const proxyUrl = CONFIG.CORS_PROXY + encodeURIComponent(url);
        const response = await fetch(proxyUrl);

        if (!response.ok) {
            throw new Error('无法获取网页内容');
        }

        const html = await response.text();

        // 解析 meta 标签
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');

        // 提取音频链接
        const audioMeta = doc.querySelector('meta[property="og:audio"]');
        const audioUrl = audioMeta?.getAttribute('content');

        // 提取标题
        const titleMeta = doc.querySelector('meta[property="og:title"]');
        const title = titleMeta?.getAttribute('content');

        if (!audioUrl) {
            throw new Error('无法找到音频文件');
        }

        if (!title) {
            throw new Error('无法找到播客标题');
        }

        return { audioUrl, title };

    } catch (error) {
        throw new Error('音频提取失败: ' + error.message);
    }
}

// ===================================
// Whisper API 调用
// ===================================

async function callWhisperAPI(audioUrl, title) {
    // ⚠️ 重要提示：这是一个演示实现
    // 实际使用时，你需要：
    // 1. 获取 OpenAI API Key
    // 2. 通过后端服务器代理调用（避免暴露 API Key）
    // 3. 处理大文件的分段上传

    try {
        // 模拟 ASR 处理时间
        await simulateProgress();

        // 这里应该是真实的 API 调用
        // const response = await fetch(CONFIG.WHISPER_API, {
        //     method: 'POST',
        //     headers: {
        //         'Authorization': `Bearer YOUR_API_KEY`,
        //         'Content-Type': 'multipart/form-data',
        //     },
        //     body: formData,
        // });

        // 实际实现时，我们需要：
        // 1. 下载音频文件
        // 2. 转换为支持的格式 (如 mp3, wav, m4a)
        // 3. 上传到 Whisper API
        // 4. 获取返回的文本

        // 演示用：返回模拟文稿
        return generateMockTranscript(title);

    } catch (error) {
        throw new Error('文稿生成失败: ' + error.message);
    }
}

// ===================================
// 模拟进度更新（演示用）
// ===================================

async function simulateProgress() {
    const steps = [
        { progress: 50, status: '正在下载音频文件...' },
        { progress: 60, status: '正在进行语音识别...' },
        { progress: 70, status: '正在分析音频内容...' },
        { progress: 80, status: '正在生成文本...' },
        { progress: 90, status: '正在优化文稿...' },
    ];

    for (const step of steps) {
        await sleep(800);
        updateProgress(step.progress, step.status);
    }
}

// ===================================
// 生成模拟文稿（演示用）
// ===================================

function generateMockTranscript(title) {
    return `【播客标题】: ${title}

【文稿内容】

大家好，欢迎收听本期播客节目。

今天我们要聊的话题非常有趣。在开始之前，我想先分享一个观点。很多时候，我们总是习惯于追求更多，却忘记了"少即是多"的道理。

（音乐起）

让我们回顾一下过去十五年，中国商业世界发生的巨大变化。从2008年到2023年，这短短的十五年间，我们见证了太多企业的起起落落。

有人说，这是一个最好的时代，也是一个最富挑战的时代。移动互联网的兴起，改变了我们生活的方方面面。从购物到出行，从社交到娱乐，每一个领域都被重新定义。

我记得在2010年的时候，很少有人能够想象，十年后的今天，我们可以用一部手机完成几乎所有的事情。这就是科技的力量，也是创新的力量。

但是，在追求快速发展的同时，我们也要思考一些问题：什么是真正重要的？什么值得我们去坚持？

（音乐渐弱）

我觉得答案很简单：回归本质，专注做一件事，把它做到极致。这就是"简单"的力量。

在商业世界中，那些能够长期存活并发展的企业，往往都是在某一个领域做到极致的企业。他们不追求多元化，不追求规模，而是专注于自己的核心能力。

这就是我想分享的核心观点：找到你的"单点击穿点"，然后All in。

好了，今天的分享就到这里。希望对大家有所启发。我们下期再见！

---

【注意】
这是演示文稿，实际使用时会调用真实的 ASR 服务生成准确的播客文稿。

【Powered by PodThief】
让每一个播客都能被阅读`;
}

// ===================================
// UI 更新函数
// ===================================

function setLoading(loading) {
    if (loading) {
        elements.submitBtn.classList.add('loading');
        elements.submitBtn.disabled = true;
    } else {
        elements.submitBtn.classList.remove('loading');
        elements.submitBtn.disabled = false;
    }
}

function showError(message) {
    elements.errorMessage.textContent = message;
    elements.errorBox.classList.remove('hidden');
}

function hideError() {
    elements.errorBox.classList.add('hidden');
}

function showProgress() {
    elements.progressSection.classList.remove('hidden');
    elements.resultSection.classList.add('hidden');
    updateProgress(0, '正在处理...');
}

function hideProgress() {
    elements.progressSection.classList.add('hidden');
}

function updateProgress(percent, status) {
    elements.progressBar.style.width = percent + '%';

    if (status) {
        elements.progressStatus.textContent = status;
    }

    // 估算剩余时间（简单算法）
    if (percent > 0 && percent < 100) {
        const elapsed = Date.now() - state.startTime;
        const remaining = (elapsed / percent) * (100 - percent);
        const seconds = Math.ceil(remaining / 1000);
        elements.progressTime.textContent = `预计剩余: ${seconds}秒`;
    }
}

function showResult(data) {
    const { title, duration, transcript } = data;

    // 更新元数据
    elements.resultTitle.textContent = title;
    elements.resultDuration.textContent = duration;
    elements.resultWordCount.textContent = transcript.length + ' 字';

    const now = new Date();
    elements.resultTime.textContent = now.toLocaleString('zh-CN');

    // 更新文稿内容
    elements.transcriptContent.textContent = transcript;
    state.currentTranscript = transcript;

    // 显示结果区域
    elements.resultSection.classList.remove('hidden');
}

// ===================================
// 复制功能
// ===================================

async function handleCopy() {
    if (!state.currentTranscript) {
        showToast('❌ 没有可复制的内容');
        return;
    }

    try {
        const text = formatTranscript(state.currentTranscript);
        await navigator.clipboard.writeText(text);
        showToast('✅ 已复制到剪贴板');
    } catch (error) {
        console.error('Copy failed:', error);
        showToast('❌ 复制失败，请手动复制');
    }
}

function formatTranscript(transcript) {
    return `${transcript}

---
Generated by PodThief
${state.currentUrl}`;
}

// ===================================
// 下载功能
// ===================================

function handleDownload() {
    if (!state.currentTranscript) {
        showToast('❌ 没有可下载的内容');
        return;
    }

    try {
        const text = formatTranscript(state.currentTranscript);
        const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `${elements.resultTitle.textContent}_文稿.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);

        showToast('✅ 下载成功');
    } catch (error) {
        console.error('Download failed:', error);
        showToast('❌ 下载失败');
    }
}

// ===================================
// 重新生成
// ===================================

function handleReset() {
    state.currentTranscript = '';
    elements.resultSection.classList.add('hidden');
    elements.urlInput.value = '';
    elements.urlInput.focus();
    hideError();
    hideProgress();
}

// ===================================
// Toast 提示
// ===================================

function showToast(message) {
    elements.toastMessage.textContent = message;
    elements.toast.classList.remove('hidden');

    setTimeout(() => {
        elements.toast.classList.add('hidden');
    }, 3000);
}

// ===================================
// 工具函数
// ===================================

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ===================================
// 应用启动
// ===================================

// 等待 DOM 加载完成
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// ===================================
// 开发者提示
// ===================================

console.log(`
%c🎧 PodThief v1.0
%c让每一个播客都能被阅读

⚠️ 开发者提示：
这是一个演示版本，使用模拟数据。

要启用真实的文稿生成功能，你需要：
1. 获取 OpenAI API Key (https://platform.openai.com/)
2. 实现后端代理服务（保护 API Key）
3. 修改 js/app.js 中的 callWhisperAPI 函数

详细文档请参考：docs/PRD文档.md
`,
    'font-size: 20px; font-weight: bold; color: #6366f1;',
    'font-size: 14px; color: #6b7280;'
);
