const TOKEN_REFRESH_BEFORE_EXPIRY = 3 * 60;
const MAX_SSML_BYTES = 8 * 1024;
const MAX_SINGLE_PAUSE_MS = 5000;
const MAX_TOTAL_PAUSE_MS = 30000;
const MAX_DIRECTIVES = 50;

let tokenInfo = {
    endpoint: null,
    token: null,
    expiredAt: null
};

const HTML_PAGE = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title data-i18n="page.title">VoiceCraft - AI-Powered Voice Processing Platform</title>
    <meta name="description" content="" data-i18n-content="page.description">
    <meta name="keywords" content="" data-i18n-content="page.keywords">
    <meta property="og:title" content="VoiceCraft - AI Voice Processing Platform">
    <meta property="og:description" content="Free AI-powered text-to-speech and speech-to-text platform with 90+ voice options in 8 languages.">
    <meta property="og:type" content="website">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="VoiceCraft - AI Voice Processing Platform">
    <meta name="twitter:description" content="Free AI-powered text-to-speech and speech-to-text platform with 90+ voice options in 8 languages.">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
    <style>
        :root {
            --bg-app: #f8fafc;
            --bg-surface: #ffffff;
            --bg-subtle: #f1f5f9;
            --bg-elevated: #ffffff;
            --text-primary: #0f172a;
            --text-secondary: #475569;
            --text-muted: #64748b;
            --border-color: #e2e8f0;
            --border-strong: #cbd5e1;
            --accent: #2563eb;
            --accent-hover: #1d4ed8;
            --accent-soft: rgba(37, 99, 235, 0.1);
            --success: #059669;
            --success-hover: #047857;
            --danger: #dc2626;
            --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.05);
            --shadow-md: 0 4px 12px rgba(15, 23, 42, 0.08);
            --shadow-lg: 0 12px 28px rgba(15, 23, 42, 0.12);
            --radius-sm: 6px;
            --radius-md: 10px;
            --radius-lg: 14px;
            --radius-xl: 18px;
        }
        [data-theme="dark"] {
            --bg-app: #0b1120;
            --bg-surface: #111827;
            --bg-subtle: #1e293b;
            --bg-elevated: #172033;
            --text-primary: #f8fafc;
            --text-secondary: #cbd5e1;
            --text-muted: #94a3b8;
            --border-color: #1e293b;
            --border-strong: #334155;
            --accent: #3b82f6;
            --accent-hover: #2563eb;
            --accent-soft: rgba(59, 130, 246, 0.16);
            --success: #10b981;
            --success-hover: #059669;
            --danger: #ef4444;
            --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.25);
            --shadow-md: 0 6px 16px rgba(0, 0, 0, 0.35);
            --shadow-lg: 0 16px 36px rgba(0, 0, 0, 0.5);
        }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background-color: var(--bg-app);
            color: var(--text-primary);
            line-height: 1.6;
            min-height: 100vh;
            transition: background-color 0.2s ease, color 0.2s ease;
        }
        code, .ssml-editor, .pause-modal__example-code {
            font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
        }
        .top-toolbar {
            position: sticky; top: 0; z-index: 100;
            display: flex; align-items: center; justify-content: space-between; gap: 12px;
            padding: 12px 24px;
            background: color-mix(in srgb, var(--bg-surface) 88%, transparent);
            backdrop-filter: blur(12px);
            border-bottom: 1px solid var(--border-color);
        }
        .brand-badge { display: flex; align-items: center; gap: 10px; }
        .brand-logo-dot {
            width: 26px; height: 26px; border-radius: 7px;
            background: var(--accent); color: #fff; font-weight: 700; font-size: 0.85rem;
            display: inline-flex; align-items: center; justify-content: center;
        }
        .brand-title { font-weight: 700; font-size: 1rem; }
        .brand-tag {
            font-size: 0.72rem; font-weight: 600; padding: 2px 8px;
            border-radius: 999px; background: var(--accent-soft); color: var(--accent);
        }
        .toolbar-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .toolbar-btn {
            display: inline-flex; align-items: center; gap: 6px; padding: 7px 12px;
            border-radius: var(--radius-md); border: 1px solid var(--border-color);
            background: var(--bg-surface); color: var(--text-secondary);
            font-size: 0.85rem; font-weight: 500; text-decoration: none; cursor: pointer;
            transition: all 0.2s ease;
        }
        .toolbar-btn:hover { color: var(--accent); border-color: var(--accent); background: var(--accent-soft); }
        .wechat-qrcode, .tip-trigger, .language-switcher { position: relative; }
        .qrcode-popup, .tip-popup, .language-dropdown {
            position: absolute; top: calc(100% + 8px); right: 0; display: none;
            background: var(--bg-elevated); border: 1px solid var(--border-color);
            border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); z-index: 200; min-width: 160px;
        }
        .qrcode-popup.show, .tip-popup.show, .language-dropdown.show { display: block; }
        .qrcode-content, .tip-popup-content { padding: 14px; text-align: center; }
        .qrcode-content img, .tip-popup-content img {
            width: 140px; height: 140px; object-fit: cover; border-radius: var(--radius-md);
            display: block; margin: 0 auto 8px;
        }
        .qrcode-content p, .tip-popup-content p { font-size: 0.8rem; color: var(--text-secondary); }
        .language-option {
            display: flex; align-items: center; gap: 8px; padding: 9px 14px;
            font-size: 0.85rem; color: var(--text-secondary); cursor: pointer;
        }
        .language-option:hover, .language-option.active {
            background: var(--accent-soft); color: var(--accent); font-weight: 600;
        }
        .container { max-width: 920px; margin: 0 auto; padding: 28px 20px 48px; }
        .header {
            background: var(--bg-surface); border: 1px solid var(--border-color);
            border-radius: var(--radius-xl); box-shadow: var(--shadow-md);
            padding: 36px 28px; text-align: center; margin-bottom: 24px;
        }
        .header h1 { font-size: 2.35rem; font-weight: 800; color: var(--accent); letter-spacing: -0.025em; margin-bottom: 8px; }
        .header .subtitle { color: var(--text-secondary); font-size: 1.05rem; }
        .features { display: flex; justify-content: center; gap: 24px; flex-wrap: wrap; margin-top: 20px; }
        .feature-item { display: inline-flex; align-items: center; gap: 6px; font-size: 0.875rem; color: var(--text-secondary); font-weight: 500; }
        .feature-icon { color: var(--success); display: inline-flex; }
        .mode-switcher { display: flex; justify-content: center; gap: 16px; margin-bottom: 24px; }
        .mode-btn {
            flex: 1; max-width: 260px; display: inline-flex; align-items: center; justify-content: center; gap: 10px;
            padding: 14px 24px; border-radius: var(--radius-lg); border: 1.5px solid var(--border-color);
            background: var(--bg-surface); color: var(--text-secondary); font-size: 0.95rem; font-weight: 600;
            cursor: pointer; transition: all 0.2s ease;
        }
        .mode-btn:hover { border-color: var(--accent); color: var(--accent); }
        .mode-btn.active { background: var(--accent); border-color: var(--accent); color: #fff; box-shadow: var(--shadow-md); }
        .main-content, .transcription-container {
            background: var(--bg-surface); border: 1px solid var(--border-color);
            border-radius: var(--radius-xl); box-shadow: var(--shadow-md); overflow: hidden;
        }
        .form-container { padding: 32px; }
        .form-group { margin-bottom: 22px; }
        .form-label-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
        .form-label { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; font-size: 0.875rem; font-weight: 600; }
        .form-label-row .form-label { margin-bottom: 0; }
        .pause-help-btn {
            display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px;
            border-radius: var(--radius-sm); border: 1px solid var(--border-color);
            background: var(--bg-subtle); color: var(--text-secondary); font-size: 0.78rem; font-weight: 500; cursor: pointer;
        }
        .pause-help-btn:hover { border-color: var(--accent); color: var(--accent); }
        .form-input, .form-select, .form-textarea {
            width: 100%; padding: 12px 14px; border: 1.5px solid var(--border-color);
            border-radius: var(--radius-md); background: var(--bg-surface); color: var(--text-primary); font-size: 0.95rem;
        }
        .form-input:focus, .form-select:focus, .form-textarea:focus {
            outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft);
        }
        .form-textarea { min-height: 130px; resize: vertical; }
        .ssml-editor { min-height: 170px; font-size: 0.86rem; }
        .ssml-hint-text { margin-top: 8px; font-size: 0.8rem; color: var(--text-muted); }
        .input-method-tabs {
            display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; padding: 4px;
            background: var(--bg-subtle); border: 1px solid var(--border-color); border-radius: var(--radius-lg);
        }
        .tab-btn {
            display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 11px 14px;
            border: none; border-radius: var(--radius-md); background: transparent; color: var(--text-secondary);
            font-size: 0.88rem; font-weight: 600; cursor: pointer; transition: all 0.2s ease;
        }
        .tab-btn.active { background: var(--accent); color: #fff; box-shadow: var(--shadow-sm); }
        .file-drop-zone, .audio-upload-zone {
            border: 2px dashed var(--border-strong); border-radius: var(--radius-lg); padding: 36px 20px;
            text-align: center; cursor: pointer; background: var(--bg-subtle); transition: all 0.2s ease;
        }
        .file-drop-zone:hover, .file-drop-zone.dragover, .audio-upload-zone:hover, .audio-upload-zone.dragover {
            border-color: var(--accent); background: var(--accent-soft);
        }
        .file-drop-content { display: flex; flex-direction: column; align-items: center; gap: 8px; }
        .file-drop-icon {
            width: 52px; height: 52px; border-radius: var(--radius-lg); background: var(--accent);
            color: #fff; display: flex; align-items: center; justify-content: center;
        }
        .file-drop-text { font-weight: 600; }
        .file-drop-hint { font-size: 0.82rem; color: var(--text-muted); }
        .file-info {
            display: flex; align-items: center; justify-content: space-between; padding: 14px 18px;
            margin-top: 12px; border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-subtle);
        }
        .file-details { display: flex; flex-direction: column; gap: 4px; }
        .file-name { font-weight: 600; font-size: 0.9rem; }
        .file-size { font-size: 0.78rem; color: var(--text-muted); }
        .file-remove-btn {
            width: 30px; height: 30px; border: none; border-radius: var(--radius-sm);
            background: var(--danger); color: #fff; cursor: pointer;
        }
        .controls-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin-bottom: 24px; }
        .control-value {
            font-family: "JetBrains Mono", monospace; font-size: 0.8rem; color: var(--accent);
            background: var(--accent-soft); padding: 2px 8px; border-radius: 999px;
        }
        .range-control { padding: 12px; border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-subtle); }
        .range-presets { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; }
        .preset-btn {
            padding: 4px 9px; border-radius: var(--radius-sm); border: 1px solid var(--border-color);
            background: var(--bg-surface); color: var(--text-secondary); font-size: 0.76rem; font-weight: 600; cursor: pointer;
        }
        .preset-btn.active, .preset-btn:hover { border-color: var(--accent); background: var(--accent); color: #fff; }
        .form-range { width: 100%; accent-color: var(--accent); cursor: pointer; }
        .range-labels { display: flex; justify-content: space-between; font-size: 0.72rem; color: var(--text-muted); margin-top: 4px; }
        .btn-primary {
            width: 100%; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
            padding: 15px 24px; border: none; border-radius: var(--radius-md); background: var(--accent);
            color: #fff; font-size: 1rem; font-weight: 600; cursor: pointer; transition: all 0.2s ease;
        }
        .btn-primary:hover:not(:disabled) { background: var(--accent-hover); }
        .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
        .btn-secondary {
            display: inline-flex; align-items: center; justify-content: center; gap: 8px;
            padding: 11px 18px; border: none; border-radius: var(--radius-md); background: var(--success);
            color: #fff; font-size: 0.88rem; font-weight: 600; text-decoration: none; cursor: pointer;
        }
        .btn-secondary:hover { background: var(--success-hover); }
        .result-container {
            margin-top: 24px; padding: 20px; border: 1px solid var(--border-color);
            border-radius: var(--radius-lg); background: var(--bg-subtle); display: none;
        }
        .loading-container { text-align: center; padding: 20px 10px; }
        .loading-spinner {
            width: 36px; height: 36px; border: 3px solid var(--border-color); border-top-color: var(--accent);
            border-radius: 50%; animation: spin 0.9s linear infinite; margin: 0 auto 12px;
        }
        .progress-info { margin-top: 8px; font-size: 0.84rem; color: var(--text-muted); }
        .audio-player { width: 100%; margin-bottom: 14px; }
        .error-message {
            padding: 14px; border-radius: var(--radius-md); background: rgba(220, 38, 38, 0.1);
            border: 1px solid rgba(220, 38, 38, 0.3); color: var(--danger); font-size: 0.9rem;
        }
        .token-config { display: flex; gap: 20px; margin-bottom: 12px; flex-wrap: wrap; }
        .token-label { display: inline-flex; align-items: center; gap: 8px; cursor: pointer; font-size: 0.88rem; color: var(--text-secondary); }
        .result-actions { display: flex; gap: 10px; margin-top: 12px; flex-wrap: wrap; }
        .wechat-promotion, .app-disclaimer-card {
            margin-top: 24px; background: var(--bg-surface); border: 1px solid var(--border-color);
            border-radius: var(--radius-xl); box-shadow: var(--shadow-sm); overflow: hidden;
        }
        .promotion-header { padding: 18px 24px; background: var(--bg-subtle); border-bottom: 1px solid var(--border-color); }
        .promotion-title { font-size: 1.15rem; font-weight: 700; }
        .promotion-subtitle { font-size: 0.85rem; color: var(--text-muted); }
        .promotion-content { padding: 24px; display: grid; grid-template-columns: auto 1fr; gap: 20px; align-items: center; }
        .qr-code img { width: 112px; height: 112px; border-radius: var(--radius-md); object-fit: cover; border: 1px solid var(--border-color); }
        .benefits-list { list-style: none; margin-top: 10px; }
        .benefits-list li { font-size: 0.86rem; color: var(--text-secondary); margin-bottom: 6px; }
        .tip-section { padding: 0 24px 24px; }
        .tip-divider { height: 1px; background: var(--border-color); margin-bottom: 20px; }
        .tip-content { display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap; }
        .tip-title { display: flex; align-items: center; gap: 8px; font-size: 1rem; margin-bottom: 6px; }
        .tip-desc { font-size: 0.85rem; color: var(--text-muted); }
        .tip-qr { text-align: center; }
        .tip-qr img { width: 108px; height: 108px; border-radius: var(--radius-md); object-fit: cover; border: 1px solid var(--border-color); }
        .tip-qr-caption { font-size: 0.76rem; color: var(--text-muted); margin-top: 4px; }
        .app-disclaimer-card { padding: 20px 24px; }
        .disclaimer-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 10px; flex-wrap: wrap; }
        .disclaimer-title-wrap { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; }
        .disclaimer-repo-btn { display: inline-flex; align-items: center; gap: 6px; font-size: 0.82rem; color: var(--accent); text-decoration: none; font-weight: 600; }
        .disclaimer-text { font-size: 0.84rem; color: var(--text-muted); }
        .pause-modal { position: fixed; inset: 0; z-index: 500; display: flex; align-items: center; justify-content: center; padding: 16px; }
        .pause-modal__backdrop { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.55); }
        .pause-modal__panel {
            position: relative; z-index: 2; width: 100%; max-width: 680px; max-height: 86vh; overflow-y: auto;
            background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-xl);
            padding: 24px; box-shadow: var(--shadow-lg);
        }
        .pause-modal__close {
            position: absolute; top: 14px; right: 16px; width: 32px; height: 32px; border: none;
            border-radius: var(--radius-sm); background: var(--bg-subtle); color: var(--text-secondary); font-size: 1.2rem; cursor: pointer;
        }
        .pause-modal__header { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
        .pause-modal__intro, .pause-modal__limits { font-size: 0.86rem; color: var(--text-secondary); margin-bottom: 14px; }
        .marker-help-section { margin-bottom: 14px; }
        .marker-help-section__title { font-size: 0.9rem; margin-bottom: 6px; }
        .pause-modal__examples { padding-left: 18px; font-size: 0.84rem; color: var(--text-secondary); }
        .pause-modal__examples li { margin-bottom: 4px; }
        .pause-modal__example-box { padding: 12px; border-radius: var(--radius-md); background: var(--bg-subtle); margin-bottom: 14px; }
        .pause-modal__example-label { font-size: 0.8rem; font-weight: 600; margin-bottom: 4px; }
        .pause-modal__example-code { font-size: 0.8rem; word-break: break-all; }
        .pause-modal__footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 16px; }
        .pause-modal__dontshow { display: inline-flex; align-items: center; gap: 6px; font-size: 0.84rem; color: var(--text-secondary); cursor: pointer; }
        .pause-modal__ok { padding: 9px 20px; border: none; border-radius: var(--radius-md); background: var(--accent); color: #fff; font-weight: 600; cursor: pointer; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 768px) {
            .top-toolbar { padding: 10px 14px; }
            .toolbar-btn-text { display: none; }
            .form-container { padding: 20px; }
            .controls-grid, .input-method-tabs { grid-template-columns: 1fr; }
            .promotion-content { grid-template-columns: 1fr; text-align: center; }
        }
    </style>
</head>
<body>
    <header class="top-toolbar">
        <div class="brand-badge">
            <span class="brand-logo-dot">V</span>
            <span class="brand-title">VoiceCraft</span>
            <span class="brand-tag">EdgeTTS</span>
        </div>
        <div class="toolbar-actions">
            <a href="https://github.com/wangwangit/tts" target="_blank" rel="noopener noreferrer" class="toolbar-btn" title="GitHub - wangwangit/tts">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>
                <span class="toolbar-btn-text">GitHub</span>
            </a>
            <button type="button" class="toolbar-btn" id="themeToggle" aria-label="Toggle theme">🌗 <span class="toolbar-btn-text" data-i18n="theme.toggle">Theme</span></button>
            <div class="wechat-qrcode">
                <button type="button" class="toolbar-btn" id="wechatBtn">💬 <span class="toolbar-btn-text" data-i18n="wechat.follow">WeChat</span></button>
                <div class="qrcode-popup" id="qrcodePopup">
                    <div class="qrcode-content">
                        <img src="https://img.996007.icu/file/img1/a48c4eac2f2a99909da5611c3885726.jpg" alt="WeChat QR Code">
                        <p data-i18n="wechat.scanCode">Scan to follow</p>
                    </div>
                </div>
            </div>
            <div class="tip-trigger" id="tipTrigger" style="display: none;">
                <button type="button" class="toolbar-btn" id="tipBtn">☕ <span class="toolbar-btn-text" data-i18n="tip.topLink">请作者喝杯咖啡</span></button>
                <div class="tip-popup" id="tipPopup">
                    <div class="tip-popup-content">
                        <img src="https://img.996007.icu/file/img1/a48c4eac2f2a99909da5611c3885726.jpg" alt="赞赏码" loading="lazy">
                        <p data-i18n="tip.scanCaption">微信扫码赞赏</p>
                    </div>
                </div>
            </div>
            <div class="language-switcher">
                <div class="language-btn" id="languageBtn">
                    🌐 <span id="currentLangName" data-i18n="lang.current">English</span>
                </div>
                <div class="language-dropdown" id="languageDropdown">
                    <div class="language-option" data-lang="en">🇺🇸 <span data-i18n="lang.en">English</span></div>
                    <div class="language-option" data-lang="zh">🇨🇳 <span data-i18n="lang.zh">中文</span></div>
                </div>
            </div>
        </div>
    </header>

    <main class="container">
        <div class="header">
            <h1 data-i18n="header.title">VoiceCraft</h1>
            <p class="subtitle" data-i18n="header.subtitle">AI-Powered Voice Processing Platform</p>
            <div class="features">
                <div class="feature-item"><span class="feature-icon">✓</span><span data-i18n="header.feature1">90+ Voice Options</span></div>
                <div class="feature-item"><span class="feature-icon">✓</span><span data-i18n="header.feature2">Lightning Fast</span></div>
                <div class="feature-item"><span class="feature-icon">✓</span><span data-i18n="header.feature3">Completely Free</span></div>
                <div class="feature-item"><span class="feature-icon">✓</span><span data-i18n="header.feature4">Download Support</span></div>
            </div>
        </div>

        <div class="mode-switcher">
            <button type="button" class="mode-btn active" id="ttsMode">🎙️ <span data-i18n="mode.tts">Text to Speech</span></button>
            <button type="button" class="mode-btn" id="transcriptionMode">🎧 <span data-i18n="mode.transcription">Speech to Text</span></button>
        </div>

        <div class="main-content">
            <div class="form-container">
                <form id="ttsForm">
                    <div class="form-group">
                        <label class="form-label" data-i18n="input.label">Select Input Method</label>
                        <div class="input-method-tabs">
                            <button type="button" class="tab-btn active" id="textInputTab">✏️ <span data-i18n="input.manual">Manual Input</span></button>
                            <button type="button" class="tab-btn" id="fileUploadTab">📄 <span data-i18n="input.upload">Upload File</span></button>
                            <button type="button" class="tab-btn" id="ssmlInputTab">&lt;/&gt; <span data-i18n="input.ssml">SSML</span></button>
                        </div>
                    </div>

                    <div class="form-group" id="textInputArea">
                        <div class="form-label-row">
                            <label class="form-label" for="text" data-i18n="text.label">Input Text</label>
                            <button type="button" class="pause-help-btn" id="pauseHelpBtn">ⓘ <span data-i18n="marker.helpButton">Directives</span></button>
                        </div>
                        <textarea class="form-textarea" id="text" data-i18n-placeholder="text.placeholder" placeholder="Enter text to convert to speech..." required></textarea>
                    </div>

                    <div class="form-group" id="fileUploadArea" style="display: none;">
                        <label class="form-label" for="fileInput" data-i18n="file.label">Upload txt file</label>
                        <div class="file-drop-zone" id="fileDropZone">
                            <div class="file-drop-content">
                                <div class="file-drop-icon">TXT</div>
                                <p class="file-drop-text" data-i18n="file.dropText">Drag txt file here or click to select</p>
                                <p class="file-drop-hint" data-i18n="file.dropHint">Supports txt format, max 500KB</p>
                            </div>
                            <input type="file" id="fileInput" accept=".txt,text/plain" style="display: none;">
                        </div>
                        <div class="file-info" id="fileInfo" style="display: none;">
                            <div class="file-details">
                                <span class="file-name" id="fileName"></span>
                                <span class="file-size" id="fileSize"></span>
                            </div>
                            <button type="button" class="file-remove-btn" id="fileRemoveBtn">✕</button>
                        </div>
                    </div>

                    <div class="form-group" id="ssmlInputArea" style="display: none;">
                        <div class="form-label-row">
                            <label class="form-label" for="ssmlText" data-i18n="ssml.label">SSML Markup</label>
                            <button type="button" class="pause-help-btn" id="ssmlExampleBtn"><span data-i18n="ssml.exampleBtn">Example</span></button>
                        </div>
                        <textarea class="form-textarea ssml-editor" id="ssmlText" spellcheck="false" placeholder='<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="zh-CN"><voice name="zh-CN-XiaoxiaoNeural">你好<break time="500ms"/>世界</voice></speak>'></textarea>
                        <p class="ssml-hint-text" data-i18n="ssml.hint">SSML mode passes raw markup directly to Microsoft TTS. Max 8KB.</p>
                    </div>

                    <div class="controls-grid">
                        <div class="form-group">
                            <label class="form-label" for="voice" data-i18n="voice.label">Voice Selection</label>
                            <select class="form-select" id="voice">
                                <optgroup label="Chinese">
                                    <option value="zh-CN-XiaoxiaoNeural">晓晓 Xiaoxiao (女声·温柔)</option>
                                    <option value="zh-CN-YunxiNeural">云希 Yunxi (男声·清朗)</option>
                                    <option value="zh-CN-YunyangNeural">云扬 Yunyang (男声·阳光)</option>
                                    <option value="zh-CN-XiaoyiNeural">晓伊 Xiaoyi (女声·甜美)</option>
                                    <option value="zh-CN-YunjianNeural">云健 Yunjian (男声·稳重)</option>
                                    <option value="zh-CN-XiaochenNeural">晓辰 Xiaochen (女声·知性)</option>
                                    <option value="zh-CN-XiaohanNeural">晓涵 Xiaohan (女声·优雅)</option>
                                    <option value="zh-CN-XiaomengNeural">晓梦 Xiaomeng (女声·梦幻)</option>
                                    <option value="zh-CN-XiaomoNeural">晓墨 Xiaomo (女声·文艺)</option>
                                    <option value="zh-CN-XiaoqiuNeural">晓秋 Xiaoqiu (女声·成熟)</option>
                                    <option value="zh-CN-XiaoruiNeural">晓睿 Xiaorui (女声·智慧)</option>
                                    <option value="zh-CN-XiaoshuangNeural">晓双 Xiaoshuang (女声·活泼)</option>
                                    <option value="zh-CN-XiaoxuanNeural">晓萱 Xiaoxuan (女声·清新)</option>
                                    <option value="zh-CN-XiaoyanNeural">晓颜 Xiaoyan (女声·柔美)</option>
                                    <option value="zh-CN-XiaoyouNeural">晓悠 Xiaoyou (女声·悠扬)</option>
                                    <option value="zh-CN-XiaozhenNeural">晓甄 Xiaozhen (女声·端庄)</option>
                                    <option value="zh-CN-YunfengNeural">云枫 Yunfeng (男声·磁性)</option>
                                    <option value="zh-CN-YunhaoNeural">云皓 Yunhao (男声·豪迈)</option>
                                    <option value="zh-CN-YunxiaNeural">云夏 Yunxia (男声·热情)</option>
                                    <option value="zh-CN-YunyeNeural">云野 Yunye (男声·野性)</option>
                                    <option value="zh-CN-YunzeNeural">云泽 Yunze (男声·深沉)</option>
                                </optgroup>
                                <optgroup label="English">
                                    <option value="en-US-JennyNeural">Jenny (Female, US)</option>
                                    <option value="en-US-GuyNeural">Guy (Male, US)</option>
                                    <option value="en-US-AriaNeural">Aria (Female, US)</option>
                                    <option value="en-US-DavisNeural">Davis (Male, US)</option>
                                    <option value="en-US-AndrewNeural">Andrew (Male, US)</option>
                                    <option value="en-US-AshleyNeural">Ashley (Female, US)</option>
                                    <option value="en-GB-SoniaNeural">Sonia (Female, UK)</option>
                                    <option value="en-GB-RyanNeural">Ryan (Male, UK)</option>
                                    <option value="en-AU-NatashaNeural">Natasha (Female, AU)</option>
                                    <option value="en-AU-WilliamNeural">William (Male, AU)</option>
                                </optgroup>
                                <optgroup label="Japanese">
                                    <option value="ja-JP-NanamiNeural">Nanami 七海 (女性)</option>
                                    <option value="ja-JP-KeitaNeural">Keita 圭太 (男性)</option>
                                    <option value="ja-JP-AoiNeural">Aoi 葵 (女性)</option>
                                    <option value="ja-JP-DaichiNeural">Daichi 大地 (男性)</option>
                                </optgroup>
                                <optgroup label="Korean">
                                    <option value="ko-KR-SunHiNeural">SunHi 선희 (여성)</option>
                                    <option value="ko-KR-InJoonNeural">InJoon 인준 (남성)</option>
                                    <option value="ko-KR-JiMinNeural">JiMin 지민 (여성)</option>
                                </optgroup>
                                <optgroup label="French">
                                    <option value="fr-FR-DeniseNeural">Denise (Femme)</option>
                                    <option value="fr-FR-HenriNeural">Henri (Homme)</option>
                                    <option value="fr-FR-EloiseNeural">Eloise (Femme)</option>
                                </optgroup>
                                <optgroup label="German">
                                    <option value="de-DE-KatjaNeural">Katja (Frau)</option>
                                    <option value="de-DE-ConradNeural">Conrad (Mann)</option>
                                    <option value="de-DE-AmalaNeural">Amala (Frau)</option>
                                </optgroup>
                                <optgroup label="Spanish">
                                    <option value="es-ES-ElviraNeural">Elvira (Mujer)</option>
                                    <option value="es-ES-AlvaroNeural">Alvaro (Hombre)</option>
                                    <option value="es-MX-DaliaNeural">Dalia (Mujer, MX)</option>
                                    <option value="es-MX-JorgeNeural">Jorge (Hombre, MX)</option>
                                </optgroup>
                                <optgroup label="Russian">
                                    <option value="ru-RU-SvetlanaNeural">Svetlana Светлана (Женский)</option>
                                    <option value="ru-RU-DmitryNeural">Dmitry Дмитрий (Мужской)</option>
                                </optgroup>
                            </select>
                        </div>

                        <div class="form-group">
                            <label class="form-label" for="style" data-i18n="style.label">Voice Style</label>
                            <select class="form-select" id="style">
                                <option value="general" selected data-i18n="style.general">General</option>
                                <option value="assistant" data-i18n="style.assistant">Assistant</option>
                                <option value="chat" data-i18n="style.chat">Chat</option>
                                <option value="customerservice" data-i18n="style.customerservice">Customer Service</option>
                                <option value="newscast" data-i18n="style.newscast">Newscast</option>
                                <option value="affectionate" data-i18n="style.affectionate">Affectionate</option>
                                <option value="calm" data-i18n="style.calm">Calm</option>
                                <option value="cheerful" data-i18n="style.cheerful">Cheerful</option>
                                <option value="gentle" data-i18n="style.gentle">Gentle</option>
                                <option value="lyrical" data-i18n="style.lyrical">Lyrical</option>
                                <option value="serious" data-i18n="style.serious">Serious</option>
                            </select>
                        </div>

                        <div class="form-group">
                            <label class="form-label" for="speed">
                                <span data-i18n="speed.label">Speed Adjustment</span>
                                <span class="control-value" id="speedValue">1.00x</span>
                            </label>
                            <div class="range-control">
                                <div class="range-presets">
                                    <button type="button" class="preset-btn" data-target="speed" data-value="0.5">0.5x</button>
                                    <button type="button" class="preset-btn" data-target="speed" data-value="0.75">0.75x</button>
                                    <button type="button" class="preset-btn active" data-target="speed" data-value="1.0">1.0x</button>
                                    <button type="button" class="preset-btn" data-target="speed" data-value="1.5">1.5x</button>
                                    <button type="button" class="preset-btn" data-target="speed" data-value="2.0">2.0x</button>
                                </div>
                                <input type="range" class="form-range" id="speed" min="0.25" max="3.0" step="0.05" value="1.0">
                                <div class="range-labels"><span>0.25x</span><span>1.0x</span><span>3.0x</span></div>
                            </div>
                        </div>

                        <div class="form-group">
                            <label class="form-label" for="pitch">
                                <span data-i18n="pitch.label">Pitch Adjustment</span>
                                <span class="control-value" id="pitchValue">0Hz</span>
                            </label>
                            <div class="range-control">
                                <div class="range-presets">
                                    <button type="button" class="preset-btn" data-target="pitch" data-value="-50">-50Hz</button>
                                    <button type="button" class="preset-btn" data-target="pitch" data-value="-25">-25Hz</button>
                                    <button type="button" class="preset-btn active" data-target="pitch" data-value="0">0Hz</button>
                                    <button type="button" class="preset-btn" data-target="pitch" data-value="25">+25Hz</button>
                                    <button type="button" class="preset-btn" data-target="pitch" data-value="50">+50Hz</button>
                                </div>
                                <input type="range" class="form-range" id="pitch" min="-50" max="50" step="1" value="0">
                                <div class="range-labels"><span>-50Hz</span><span>0Hz</span><span>+50Hz</span></div>
                            </div>
                        </div>
                    </div>

                    <button type="submit" class="btn-primary" id="generateBtn">🎙️ <span data-i18n="btn.generate">Generate Voice</span></button>
                </form>

                <div id="result" class="result-container">
                    <div id="loading" class="loading-container" style="display: none;">
                        <div class="loading-spinner"></div>
                        <p id="loadingText" data-i18n="loading.generating">Generating voice, please wait...</p>
                        <div class="progress-info" id="progressInfo"></div>
                    </div>
                    <div id="success" style="display: none;">
                        <audio id="audioPlayer" class="audio-player" controls></audio>
                        <a id="downloadBtn" class="btn-secondary" download="speech.mp3">📥 <span data-i18n="btn.download">Download Audio</span></a>
                    </div>
                    <div id="error" class="error-message" style="display: none;"></div>
                </div>
            </div>
        </div>

        <div class="transcription-container" id="transcriptionContainer" style="display: none;">
            <div class="form-container">
                <form id="transcriptionForm">
                    <div class="form-group">
                        <label class="form-label" data-i18n="file.audioLabel">Upload Audio File</label>
                        <div class="audio-upload-zone" id="audioDropZone">
                            <div class="file-drop-content">
                                <div class="file-drop-icon">STT</div>
                                <p class="file-drop-text" data-i18n="file.audioDropText">Drag audio file here or click to select</p>
                                <p class="file-drop-hint" data-i18n="file.audioDropHint">Supports mp3, wav, m4a, flac, aac, ogg, webm, amr, 3gp, max 10MB</p>
                            </div>
                            <input type="file" id="audioFileInput" accept=".mp3,.wav,.m4a,.flac,.aac,.ogg,.webm,.amr,.3gp,audio/*" style="display: none;">
                        </div>
                        <div class="file-info" id="audioFileInfo" style="display: none;">
                            <div class="file-details">
                                <span class="file-name" id="audioFileName"></span>
                                <span class="file-size" id="audioFileSize"></span>
                            </div>
                            <button type="button" class="file-remove-btn" id="audioFileRemoveBtn">✕</button>
                        </div>
                    </div>

                    <div class="form-group">
                        <label class="form-label" for="tokenInput" data-i18n="token.label">API Token Configuration</label>
                        <div class="token-config">
                            <label class="token-label"><input type="radio" name="tokenOption" value="default" checked> <span data-i18n="token.default">Use Default Token</span></label>
                            <label class="token-label"><input type="radio" name="tokenOption" value="custom"> <span data-i18n="token.custom">Use Custom Token (SiliconFlow)</span></label>
                        </div>
                        <input type="password" class="form-input" id="tokenInput" data-i18n-placeholder="token.placeholder" placeholder="Enter your API token (optional)" style="display: none;">
                    </div>

                    <button type="submit" class="btn-primary" id="transcribeBtn">🎧 <span data-i18n="btn.transcribe">Start Transcription</span></button>
                </form>

                <div id="transcriptionResult" class="result-container">
                    <div id="transcriptionLoading" class="loading-container" style="display: none;">
                        <div class="loading-spinner"></div>
                        <p id="transcriptionLoadingText" data-i18n="loading.transcribing">Transcribing audio, please wait...</p>
                        <div class="progress-info" id="transcriptionProgressInfo"></div>
                    </div>
                    <div id="transcriptionSuccess" style="display: none;">
                        <label class="form-label" data-i18n="result.label">Transcription Result</label>
                        <textarea class="form-textarea" id="transcriptionText" readonly></textarea>
                        <div class="result-actions">
                            <button type="button" class="btn-secondary" id="copyTranscriptionBtn">📋 <span data-i18n="btn.copy">Copy Text</span></button>
                            <button type="button" class="btn-secondary" id="editTranscriptionBtn">✏️ <span data-i18n="btn.edit">Edit Text</span></button>
                            <button type="button" class="btn-secondary" id="useForTtsBtn">🎙️ <span data-i18n="btn.useForTts">Convert to Speech</span></button>
                        </div>
                    </div>
                    <div id="transcriptionError" class="error-message" style="display: none;"></div>
                </div>
            </div>
        </div>

        <div class="wechat-promotion" id="wechatPromotion" style="display: none;">
            <div class="promotion-header">
                <h2 class="promotion-title" data-i18n="promo.title">Generation successful! Like this tool?</h2>
                <p class="promotion-subtitle" data-i18n="promo.subtitle">Follow us for more AI tools and tech updates</p>
            </div>
            <div class="promotion-content">
                <div class="qr-code">
                    <img src="https://img.996007.icu/file/img1/a48c4eac2f2a99909da5611c3885726.jpg" alt="WeChat QR Code">
                </div>
                <div>
                    <h3 data-i18n="promo.accountName">关注「一只会飞的旺旺」公众号</h3>
                    <p data-i18n="promo.accountDesc">获取更多实用的AI工具、技术教程和独家资源分享</p>
                    <ul class="benefits-list">
                        <li data-i18n="promo.feature1">✓ 最新AI工具推荐和使用教程</li>
                        <li data-i18n="promo.feature2">✓ 前沿技术解析和实战案例</li>
                        <li data-i18n="promo.feature3">✓ 独家资源和工具源码分享</li>
                        <li data-i18n="promo.feature4">✓ 技术问题答疑和交流社群</li>
                    </ul>
                </div>
            </div>
            <div class="tip-section" id="tipSection" style="display: none;">
                <div class="tip-divider"></div>
                <div class="tip-content">
                    <div>
                        <h3 class="tip-title">☕ <span data-i18n="tip.title">喜欢这个工具？请作者喝杯咖啡</span></h3>
                        <p class="tip-desc" data-i18n="tip.desc">本服务完全免费，您的赞赏是持续维护的最大动力</p>
                    </div>
                    <div class="tip-qr">
                        <img src="https://img.996007.icu/file/img1/a48c4eac2f2a99909da5611c3885726.jpg" alt="赞赏码" loading="lazy">
                        <p class="tip-qr-caption" data-i18n="tip.scanCaption">微信扫码赞赏</p>
                    </div>
                </div>
            </div>
        </div>

        <footer class="app-disclaimer-card">
            <div class="disclaimer-header">
                <div class="disclaimer-title-wrap">ⓘ <span data-i18n="disclaimer.title">免责声明与开源说明</span></div>
                <a href="https://github.com/wangwangit/tts" target="_blank" rel="noopener noreferrer" class="disclaimer-repo-btn">GitHub 仓库</a>
            </div>
            <p class="disclaimer-text" data-i18n="disclaimer.content">本项目基于微软 Edge TTS 服务构建，仅供个人技术研究、编程学习与非商业用途体验。请勿用于商业生产营利、网络违法侵权或大规模恶意请求。</p>
        </footer>
    </main>

    <div class="pause-modal" id="pauseModal" role="dialog" aria-modal="true" style="display: none;">
        <div class="pause-modal__backdrop" id="pauseModalBackdrop"></div>
        <div class="pause-modal__panel">
            <button type="button" class="pause-modal__close" id="pauseModalClose">×</button>
            <div class="pause-modal__header"><h2>在文本中插入语音指令</h2></div>
            <p class="pause-modal__intro">使用 <code>[名字:值]内容[/名字]</code> 风格控制停顿、重音、语速、音调、风格与朗读方式，<code>pause</code> 为自闭合。</p>
            <div class="marker-help-section">
                <h3 class="marker-help-section__title">⏸ 停顿（自闭合）</h3>
                <ul class="pause-modal__examples">
                    <li><code>[pause:500ms]</code> / <code>[pause:1.5s]</code> — 精确时长（单次上限 5000ms）</li>
                    <li><code>[pause:weak]</code> / <code>[pause:medium]</code> / <code>[pause:strong]</code> / <code>[pause]</code> — 停顿强度</li>
                </ul>
            </div>
            <div class="marker-help-section">
                <h3 class="marker-help-section__title">💪 重音 / 语速 / 音调 / 音量 / 风格 / 读法 / 别名</h3>
                <ul class="pause-modal__examples">
                    <li><code>[emphasis:strong]重点[/emphasis]</code> · <code>[rate:slow]慢读[/rate]</code> · <code>[pitch:+10%]高音[/pitch]</code> · <code>[volume:loud]大声[/volume]</code></li>
                    <li><code>[style:cheerful:1.5]开心[/style]</code> · <code>[say-as:telephone]13800138000[/say-as]</code> · <code>[sub:北京]bj[/sub]</code></li>
                </ul>
            </div>
            <div class="pause-modal__example-box">
                <div class="pause-modal__example-label">示例：</div>
                <code class="pause-modal__example-code">大家好[pause:500ms][emphasis:strong]欢迎使用[/emphasis][rate:slow]慢慢介绍[/rate]</code>
            </div>
            <p class="pause-modal__limits">非法或未闭合指令将原样保留；整段总停顿 ≤ 30s，全部指令上限 50 个；复杂标签建议使用 SSML 模式。</p>
            <div class="pause-modal__footer">
                <label class="pause-modal__dontshow"><input type="checkbox" id="pauseModalDontShow"> <span data-i18n="pause.dontShowAgain">不再自动显示</span></label>
                <button type="button" class="pause-modal__ok" id="pauseModalOk" data-i18n="pause.gotIt">知道了</button>
            </div>
        </div>
    </div>

    <script>
    (function () {
        let selectedFile = null, currentInputMethod = "text", selectedAudioFile = null, currentLanguage = "en";
        const translations = {
            en: {
                "page.title": "VoiceCraft - AI-Powered Voice Processing Platform",
                "page.description": "Free AI-powered text-to-speech and speech-to-text platform with 90+ voice options.",
                "page.keywords": "text to speech,AI voice synthesis,online TTS,speech to text",
                "lang.current": "English", "lang.en": "English", "lang.zh": "中文", "theme.toggle": "Theme",
                "wechat.follow": "WeChat", "wechat.scanCode": "Scan to follow",
                "tip.topLink": "Buy me a coffee", "tip.scanCaption": "WeChat Tip QR",
                "header.title": "VoiceCraft", "header.subtitle": "AI-Powered Voice Processing Platform",
                "header.feature1": "90+ Voice Options", "header.feature2": "Lightning Fast",
                "header.feature3": "Completely Free", "header.feature4": "Download Support",
                "mode.tts": "Text to Speech", "mode.transcription": "Speech to Text",
                "input.label": "Select Input Method", "input.manual": "Manual Input", "input.upload": "Upload File", "input.ssml": "SSML",
                "text.label": "Input Text", "text.placeholder": "Enter text to convert to speech...", "marker.helpButton": "Directives",
                "file.label": "Upload txt file", "file.dropText": "Drag txt file here or click to select", "file.dropHint": "Supports txt format, max 500KB",
                "ssml.label": "SSML Markup", "ssml.exampleBtn": "Example",
                "ssml.hint": "SSML mode passes raw markup directly to Microsoft TTS. Max 8KB.",
                "voice.label": "Voice Selection", "style.label": "Voice Style",
                "style.general": "General", "style.assistant": "Assistant", "style.chat": "Chat",
                "style.customerservice": "Customer Service", "style.newscast": "Newscast", "style.affectionate": "Affectionate",
                "style.calm": "Calm", "style.cheerful": "Cheerful", "style.gentle": "Gentle",
                "style.lyrical": "Lyrical", "style.serious": "Serious",
                "speed.label": "Speed Adjustment", "pitch.label": "Pitch Adjustment",
                "btn.generate": "Generate Voice", "loading.generating": "Generating voice, please wait...", "btn.download": "Download Audio",
                "file.audioLabel": "Upload Audio File", "file.audioDropText": "Drag audio file here or click to select",
                "file.audioDropHint": "Supports mp3, wav, m4a, flac, aac, ogg, webm, amr, 3gp, max 10MB",
                "token.label": "API Token Configuration", "token.default": "Use Default Token", "token.custom": "Use Custom Token (SiliconFlow)",
                "token.placeholder": "Enter your API token (optional)", "btn.transcribe": "Start Transcription",
                "loading.transcribing": "Transcribing audio, please wait...", "result.label": "Transcription Result",
                "btn.copy": "Copy Text", "btn.edit": "Edit Text", "btn.useForTts": "Convert to Speech",
                "promo.title": "Generation successful! Like this tool?", "promo.subtitle": "Follow us for more AI tools and tech updates",
                "promo.accountName": "Follow our WeChat Account", "promo.accountDesc": "Get more practical AI tools, tutorials and exclusive resources",
                "promo.feature1": "✓ Latest AI tool recommendations and tutorials", "promo.feature2": "✓ Cutting-edge tech analysis and practical cases",
                "promo.feature3": "✓ Exclusive resources and source code sharing", "promo.feature4": "✓ Tech Q&A and community discussions",
                "tip.title": "Like this tool? Buy the author a coffee", "tip.desc": "This service is completely free; your support motivates ongoing maintenance",
                "disclaimer.title": "Disclaimer & Open Source",
                "disclaimer.content": "Built on Microsoft Edge TTS for personal research and non-commercial use. Do not use for commercial production or abusive traffic.",
                "pause.dontShowAgain": "Don't show automatically again", "pause.gotIt": "Got it"
            },
            zh: {
                "page.title": "VoiceCraft - AI驱动的语音处理平台",
                "page.description": "VoiceCraft是一个AI驱动的平台，支持文字转语音和语音转文字，拥有90+种语音选项，完全免费使用。",
                "page.keywords": "文字转语音,AI语音合成,在线TTS,语音转文字,语音转录",
                "lang.current": "中文", "lang.en": "English", "lang.zh": "中文", "theme.toggle": "主题",
                "wechat.follow": "微信公众号", "wechat.scanCode": "扫码关注公众号",
                "tip.topLink": "请作者喝杯咖啡", "tip.scanCaption": "微信扫码赞赏",
                "header.title": "VoiceCraft", "header.subtitle": "AI驱动的语音处理平台",
                "header.feature1": "90+种语音选项", "header.feature2": "闪电般快速",
                "header.feature3": "完全免费", "header.feature4": "支持下载",
                "mode.tts": "文字转语音", "mode.transcription": "语音转文字",
                "input.label": "选择输入方式", "input.manual": "手动输入", "input.upload": "上传文件", "input.ssml": "SSML",
                "text.label": "输入文本", "text.placeholder": "请输入要转换为语音的文本内容，支持多语言与行内语音指令...", "marker.helpButton": "语音指令",
                "file.label": "上传txt文件", "file.dropText": "拖拽txt文件到此处，或点击选择文件", "file.dropHint": "支持txt格式，最大500KB",
                "ssml.label": "SSML 标记直通", "ssml.exampleBtn": "插入示例",
                "ssml.hint": "SSML 模式会将原始标记直接提交给微软 TTS，下方的语音/语速/音调/风格设置将被忽略，最大 8KB。",
                "voice.label": "语音选择", "style.label": "语音风格",
                "style.general": "通用风格", "style.assistant": "智能助手", "style.chat": "聊天对话",
                "style.customerservice": "客服专业", "style.newscast": "新闻播报", "style.affectionate": "亲切温暖",
                "style.calm": "平静舒缓", "style.cheerful": "愉快欢乐", "style.gentle": "温和柔美",
                "style.lyrical": "抒情诗意", "style.serious": "严肃正式",
                "speed.label": "语速调节", "pitch.label": "音调高低",
                "btn.generate": "开始生成语音", "loading.generating": "正在生成语音，请稍候...", "btn.download": "下载音频文件",
                "file.audioLabel": "上传音频文件", "file.audioDropText": "拖拽音频文件到此处，或点击选择文件",
                "file.audioDropHint": "支持mp3、wav、m4a、flac、aac、ogg、webm、amr、3gp格式，最大10MB",
                "token.label": "API Token配置", "token.default": "使用默认Token", "token.custom": "使用硅基流动自定义Token",
                "token.placeholder": "输入您的API Token（可选）", "btn.transcribe": "开始语音转录",
                "loading.transcribing": "正在转录音频，请稍候...", "result.label": "转录结果",
                "btn.copy": "复制文本", "btn.edit": "编辑文本", "btn.useForTts": "转为语音",
                "promo.title": "生成成功！喜欢这个工具吗？", "promo.subtitle": "关注我们获取更多AI工具和技术分享",
                "promo.accountName": "关注「一只会飞的旺旺」公众号", "promo.accountDesc": "获取更多实用的AI工具、技术教程和独家资源分享",
                "promo.feature1": "✓ 最新AI工具推荐和使用教程", "promo.feature2": "✓ 前沿技术解析和实战案例",
                "promo.feature3": "✓ 独家资源和工具源码分享", "promo.feature4": "✓ 技术问题答疑和交流社群",
                "tip.title": "喜欢这个工具？请作者喝杯咖啡", "tip.desc": "本服务完全免费，您的赞赏是持续维护的最大动力",
                "disclaimer.title": "免责声明与开源说明",
                "disclaimer.content": "本项目基于微软 Edge TTS 服务构建，仅供个人技术研究、编程学习与非商业用途体验。请勿用于商业生产营利、网络违法侵权或大规模恶意请求。",
                "pause.dontShowAgain": "不再自动显示", "pause.gotIt": "知道了"
            }
        };

        function formatFileSize(bytes) {
            if (!bytes) return "0 Bytes";
            const k = 1024, sizes = ["Bytes", "KB", "MB"], i = Math.floor(Math.log(bytes) / Math.log(k));
            return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
        }

        function applyTheme(theme) {
            document.documentElement.setAttribute("data-theme", theme);
            localStorage.setItem("voicecraft-theme", theme);
        }

        function setLanguage(lang) {
            currentLanguage = translations[lang] ? lang : "en";
            localStorage.setItem("voicecraft-language", currentLanguage);
            document.documentElement.lang = currentLanguage === "zh" ? "zh-CN" : "en";
            const dict = translations[currentLanguage];
            document.querySelectorAll("[data-i18n]").forEach(el => {
                const k = el.getAttribute("data-i18n");
                if (dict[k] !== undefined) el.textContent = dict[k];
            });
            document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
                const k = el.getAttribute("data-i18n-placeholder");
                if (dict[k] !== undefined) el.setAttribute("placeholder", dict[k]);
            });
            document.querySelectorAll("[data-i18n-content]").forEach(el => {
                const k = el.getAttribute("data-i18n-content");
                if (dict[k] !== undefined) el.setAttribute("content", dict[k]);
            });
            document.title = dict["page.title"];
            const isZh = currentLanguage === "zh";
            document.getElementById("tipTrigger").style.display = isZh ? "inline-flex" : "none";
            document.getElementById("tipSection").style.display = isZh ? "block" : "none";
            document.querySelectorAll(".language-option").forEach(opt => {
                opt.classList.toggle("active", opt.getAttribute("data-lang") === currentLanguage);
            });
        }

        function switchMode(mode) {
            const isTts = mode === "tts";
            document.getElementById("ttsMode").classList.toggle("active", isTts);
            document.getElementById("transcriptionMode").classList.toggle("active", !isTts);
            document.querySelector(".main-content").style.display = isTts ? "block" : "none";
            document.getElementById("transcriptionContainer").style.display = isTts ? "none" : "block";
            document.getElementById("wechatPromotion").style.display = "none";
        }

        document.addEventListener("DOMContentLoaded", () => {
            const savedTheme = localStorage.getItem("voicecraft-theme") || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
            applyTheme(savedTheme);
            document.getElementById("themeToggle").addEventListener("click", () => {
                applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
            });

            const savedLang = localStorage.getItem("voicecraft-language") || ((navigator.language || "").toLowerCase().startsWith("zh") ? "zh" : "en");
            setLanguage(savedLang);

            const langDropdown = document.getElementById("languageDropdown");
            const qrcodePopup = document.getElementById("qrcodePopup");
            const tipPopup = document.getElementById("tipPopup");
            document.getElementById("languageBtn").addEventListener("click", e => { e.stopPropagation(); qrcodePopup.classList.remove("show"); tipPopup.classList.remove("show"); langDropdown.classList.toggle("show"); });
            document.getElementById("wechatBtn").addEventListener("click", e => { e.stopPropagation(); langDropdown.classList.remove("show"); tipPopup.classList.remove("show"); qrcodePopup.classList.toggle("show"); });
            document.getElementById("tipBtn").addEventListener("click", e => { e.stopPropagation(); langDropdown.classList.remove("show"); qrcodePopup.classList.remove("show"); tipPopup.classList.toggle("show"); });
            document.addEventListener("click", () => { langDropdown.classList.remove("show"); qrcodePopup.classList.remove("show"); tipPopup.classList.remove("show"); });
            document.querySelectorAll(".language-option").forEach(opt => opt.addEventListener("click", () => { setLanguage(opt.getAttribute("data-lang")); langDropdown.classList.remove("show"); }));

            document.getElementById("ttsMode").addEventListener("click", () => switchMode("tts"));
            document.getElementById("transcriptionMode").addEventListener("click", () => switchMode("transcription"));

            const tabs = [
                { id: "textInputTab", mode: "text", area: "textInputArea" },
                { id: "fileUploadTab", mode: "file", area: "fileUploadArea" },
                { id: "ssmlInputTab", mode: "ssml", area: "ssmlInputArea" }
            ];
            tabs.forEach(t => document.getElementById(t.id).addEventListener("click", () => {
                currentInputMethod = t.mode;
                tabs.forEach(x => {
                    document.getElementById(x.id).classList.toggle("active", x.mode === t.mode);
                    document.getElementById(x.area).style.display = x.mode === t.mode ? "block" : "none";
                });
                document.getElementById("text").required = t.mode === "text";
                document.getElementById("ssmlText").required = t.mode === "ssml";
            }));

            const fileDropZone = document.getElementById("fileDropZone"), fileInput = document.getElementById("fileInput");
            const handleTxt = f => {
                if (!f.type.includes("text/") && !f.name.toLowerCase().endsWith(".txt")) return alert("请选择 txt 格式文件");
                if (f.size > 500 * 1024) return alert("文件大小不能超过 500KB");
                selectedFile = f;
                document.getElementById("fileName").textContent = f.name;
                document.getElementById("fileSize").textContent = formatFileSize(f.size);
                document.getElementById("fileInfo").style.display = "flex";
                fileDropZone.style.display = "none";
            };
            fileDropZone.addEventListener("click", () => fileInput.click());
            fileInput.addEventListener("change", e => e.target.files?.[0] && handleTxt(e.target.files[0]));
            fileDropZone.addEventListener("dragover", e => { e.preventDefault(); fileDropZone.classList.add("dragover"); });
            fileDropZone.addEventListener("dragleave", () => fileDropZone.classList.remove("dragover"));
            fileDropZone.addEventListener("drop", e => { e.preventDefault(); fileDropZone.classList.remove("dragover"); e.dataTransfer?.files?.[0] && handleTxt(e.dataTransfer.files[0]); });
            document.getElementById("fileRemoveBtn").addEventListener("click", () => { selectedFile = null; fileInput.value = ""; document.getElementById("fileInfo").style.display = "none"; fileDropZone.style.display = "block"; });

            document.getElementById("ssmlExampleBtn").addEventListener("click", () => {
                const v = document.getElementById("voice").value;
                document.getElementById("ssmlText").value = \`<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="http://www.w3.org/2001/mstts" xml:lang="zh-CN">
  <voice name="\${v}">
    <mstts:express-as style="cheerful" styledegree="1.5">你好，欢迎使用 SSML 模式。</mstts:express-as>
    <break time="500ms"/>
    <prosody rate="+15%">语速稍微加快。</prosody>
  </voice>
</speak>\`;
            });

            const speedInput = document.getElementById("speed"), pitchInput = document.getElementById("pitch");
            const syncSpeed = v => {
                const n = parseFloat(v);
                document.getElementById("speedValue").textContent = \`\${n.toFixed(2)}x\`;
                document.querySelectorAll('.preset-btn[data-target="speed"]').forEach(b => b.classList.toggle("active", Math.abs(parseFloat(b.dataset.value) - n) < 0.01));
            };
            const syncPitch = v => {
                const n = parseInt(v, 10);
                document.getElementById("pitchValue").textContent = \`\${n > 0 ? "+" : ""}\${n}Hz\`;
                document.querySelectorAll('.preset-btn[data-target="pitch"]').forEach(b => b.classList.toggle("active", parseInt(b.dataset.value, 10) === n));
            };
            speedInput.addEventListener("input", e => syncSpeed(e.target.value));
            pitchInput.addEventListener("input", e => syncPitch(e.target.value));
            document.querySelectorAll(".preset-btn").forEach(btn => btn.addEventListener("click", () => {
                if (btn.dataset.target === "speed") { speedInput.value = btn.dataset.value; syncSpeed(btn.dataset.value); }
                else { pitchInput.value = btn.dataset.value; syncPitch(btn.dataset.value); }
            }));

            const audioDropZone = document.getElementById("audioDropZone"), audioInput = document.getElementById("audioFileInput");
            const handleAudio = f => {
                const ok = ["audio/mpeg","audio/mp3","audio/wav","audio/m4a","audio/flac","audio/aac","audio/ogg","audio/webm","audio/amr","audio/3gpp"].some(t => f.type.includes(t) || f.name.toLowerCase().match(/\\.(mp3|wav|m4a|flac|aac|ogg|webm|amr|3gp)$/i));
                if (!ok) return alert("请选择支持的音频格式文件");
                if (f.size > 10 * 1024 * 1024) return alert("音频文件不能超过 10MB");
                selectedAudioFile = f;
                document.getElementById("audioFileName").textContent = f.name;
                document.getElementById("audioFileSize").textContent = formatFileSize(f.size);
                document.getElementById("audioFileInfo").style.display = "flex";
                audioDropZone.style.display = "none";
            };
            audioDropZone.addEventListener("click", () => audioInput.click());
            audioInput.addEventListener("change", e => e.target.files?.[0] && handleAudio(e.target.files[0]));
            audioDropZone.addEventListener("dragover", e => { e.preventDefault(); audioDropZone.classList.add("dragover"); });
            audioDropZone.addEventListener("dragleave", () => audioDropZone.classList.remove("dragover"));
            audioDropZone.addEventListener("drop", e => { e.preventDefault(); audioDropZone.classList.remove("dragover"); e.dataTransfer?.files?.[0] && handleAudio(e.dataTransfer.files[0]); });
            document.getElementById("audioFileRemoveBtn").addEventListener("click", () => { selectedAudioFile = null; audioInput.value = ""; document.getElementById("audioFileInfo").style.display = "none"; audioDropZone.style.display = "block"; });

            document.querySelectorAll('input[name="tokenOption"]').forEach(r => r.addEventListener("change", () => {
                const custom = document.querySelector('input[name="tokenOption"]:checked').value === "custom";
                const ti = document.getElementById("tokenInput");
                ti.style.display = custom ? "block" : "none";
                ti.required = custom;
                if (!custom) ti.value = "";
            }));

            const modal = document.getElementById("pauseModal");
            const closeModal = () => {
                if (document.getElementById("pauseModalDontShow").checked) localStorage.setItem("voicecraft-hide-directives-modal", "1");
                modal.style.display = "none";
            };
            document.getElementById("pauseHelpBtn").addEventListener("click", () => { modal.style.display = "flex"; });
            document.getElementById("pauseModalBackdrop").addEventListener("click", closeModal);
            document.getElementById("pauseModalClose").addEventListener("click", closeModal);
            document.getElementById("pauseModalOk").addEventListener("click", closeModal);
            if (!localStorage.getItem("voicecraft-hide-directives-modal")) setTimeout(() => { modal.style.display = "flex"; }, 400);

            document.getElementById("ttsForm").addEventListener("submit", async e => {
                e.preventDefault();
                const voice = document.getElementById("voice").value, speed = speedInput.value, pitch = pitchInput.value, style = document.getElementById("style").value;
                const btn = document.getElementById("generateBtn"), resBox = document.getElementById("result"), loading = document.getElementById("loading"), success = document.getElementById("success"), errBox = document.getElementById("error");
                if (currentInputMethod === "text" && !document.getElementById("text").value.trim()) return alert("请输入文本");
                if (currentInputMethod === "file" && !selectedFile) return alert("请选择 txt 文件");
                if (currentInputMethod === "ssml" && !document.getElementById("ssmlText").value.trim()) return alert("请输入 SSML 内容");

                resBox.style.display = "block"; loading.style.display = "block"; success.style.display = "none"; errBox.style.display = "none"; btn.disabled = true;
                try {
                    let response;
                    if (currentInputMethod === "text") {
                        const text = document.getElementById("text").value;
                        document.getElementById("progressInfo").textContent = \`字符数: \${text.length}\`;
                        response = await fetch("/v1/audio/speech", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ inputMode: "text", input: text, voice, speed: parseFloat(speed), pitch, style }) });
                    } else if (currentInputMethod === "ssml") {
                        const ssml = document.getElementById("ssmlText").value;
                        document.getElementById("progressInfo").textContent = \`SSML 长度: \${ssml.length} 字符\`;
                        response = await fetch("/v1/audio/speech", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ inputMode: "ssml", ssml, voice }) });
                    } else {
                        document.getElementById("progressInfo").textContent = \`\${selectedFile.name} (\${formatFileSize(selectedFile.size)})\`;
                        const fd = new FormData(); fd.append("file", selectedFile); fd.append("voice", voice); fd.append("speed", speed); fd.append("pitch", pitch); fd.append("style", style);
                        response = await fetch("/v1/audio/speech", { method: "POST", body: fd });
                    }
                    if (!response.ok) { const j = await response.json().catch(() => ({})); throw new Error(j.error?.message || "生成失败"); }
                    const url = URL.createObjectURL(await response.blob());
                    document.getElementById("audioPlayer").src = url;
                    document.getElementById("downloadBtn").href = url;
                    loading.style.display = "none"; success.style.display = "block";
                    document.getElementById("wechatPromotion").style.display = "block";
                } catch (err) {
                    loading.style.display = "none"; errBox.style.display = "block"; errBox.textContent = \`错误: \${err.message}\`;
                } finally { btn.disabled = false; }
            });

            document.getElementById("transcriptionForm").addEventListener("submit", async e => {
                e.preventDefault();
                if (!selectedAudioFile) return alert("请选择音频文件");
                const opt = document.querySelector('input[name="tokenOption"]:checked').value;
                const customToken = document.getElementById("tokenInput").value.trim();
                if (opt === "custom" && !customToken) return alert("请输入自定义 Token");
                const btn = document.getElementById("transcribeBtn"), resBox = document.getElementById("transcriptionResult"), loading = document.getElementById("transcriptionLoading"), success = document.getElementById("transcriptionSuccess"), errBox = document.getElementById("transcriptionError");
                resBox.style.display = "block"; loading.style.display = "block"; success.style.display = "none"; errBox.style.display = "none"; btn.disabled = true;
                try {
                    const fd = new FormData(); fd.append("file", selectedAudioFile); if (opt === "custom") fd.append("token", customToken);
                    const response = await fetch("/v1/audio/transcriptions", { method: "POST", body: fd });
                    if (!response.ok) { const j = await response.json().catch(() => ({})); throw new Error(j.error?.message || "转录失败"); }
                    const data = await response.json();
                    document.getElementById("transcriptionText").value = data.text || "";
                    loading.style.display = "none"; success.style.display = "block";
                    document.getElementById("wechatPromotion").style.display = "block";
                } catch (err) {
                    loading.style.display = "none"; errBox.style.display = "block"; errBox.textContent = \`错误: \${err.message}\`;
                } finally { btn.disabled = false; }
            });

            document.getElementById("copyTranscriptionBtn").addEventListener("click", async () => {
                const t = document.getElementById("transcriptionText").value;
                if (!t) return;
                try { await navigator.clipboard.writeText(t); } catch (_) { document.getElementById("transcriptionText").select(); document.execCommand("copy"); }
            });
            document.getElementById("editTranscriptionBtn").addEventListener("click", () => {
                const el = document.getElementById("transcriptionText");
                el.readOnly = !el.readOnly;
                if (!el.readOnly) el.focus();
            });
            document.getElementById("useForTtsBtn").addEventListener("click", () => {
                const t = document.getElementById("transcriptionText").value;
                if (!t.trim()) return alert("转录结果为空");
                switchMode("tts");
                document.getElementById("textInputTab").click();
                document.getElementById("text").value = t;
            });
        });
    })();
    </script>
</body>
</html>`;

export default {
    async fetch(request, env, ctx) {
        return handleRequest(request, env);
    }
};

async function handleRequest(request, env) {
    if (request.method === "OPTIONS") return handleOptions(request);

    const { pathname } = new URL(request.url);
    if (pathname === "/" || pathname === "/index.html") {
        return new Response(HTML_PAGE, {
            headers: { "Content-Type": "text/html; charset=utf-8", ...makeCORSHeaders() }
        });
    }

    if (pathname === "/v1/audio/transcriptions") {
        try {
            return await handleAudioTranscription(request, env);
        } catch (error) {
            return jsonError(error.message || "语音转录处理失败", 500, "transcription_error");
        }
    }

    if (pathname === "/v1/audio/speech") {
        try {
            const contentType = request.headers.get("content-type") || "";
            if (contentType.includes("multipart/form-data")) return await handleFileUpload(request);

            const { input = "", ssml = "", inputMode = "text", voice = "zh-CN-XiaoxiaoNeural", speed = "1.0", volume = "0", pitch = "0", style = "general" } = await request.json();
            if (inputMode === "ssml" || (ssml && ssml.trim())) {
                return await synthesizeRawSsml((ssml || input || "").trim(), voice);
            }

            const { rate, numPitch, numVolume } = normalizeProsodyParams(speed, pitch, volume);
            return await getVoice(input, voice, formatRate(rate), formatPitch(numPitch), formatVolume(numVolume), style, "audio-24khz-48kbitrate-mono-mp3");
        } catch (error) {
            return jsonError(error.message || "语音合成失败", 500, "edge_tts_error");
        }
    }

    return new Response("Not Found", { status: 404, headers: makeCORSHeaders() });
}

function normalizeProsodyParams(speed, pitch, volume) {
    const s = Number.isFinite(parseFloat(speed)) ? parseFloat(speed) : 1.0;
    const p = Number.isFinite(parseFloat(pitch)) ? parseFloat(pitch) : 0;
    const v = Number.isFinite(parseFloat(volume)) ? parseFloat(volume) : 0;
    return { rate: Math.round((s - 1.0) * 100), numPitch: Math.round(p), numVolume: Math.round(v * 100) };
}
const formatRate = r => (r >= 0 ? \`+\${r}%\` : \`\${r}%\`);
const formatPitch = p => (p >= 0 ? \`+\${p}Hz\` : \`\${p}Hz\`);
const formatVolume = v => (v >= 0 ? \`+\${v}%\` : \`\${v}%\`);

function jsonError(message, status = 400, code = "api_error", param = null) {
    return new Response(JSON.stringify({ error: { message, type: status >= 500 ? "api_error" : "invalid_request_error", param, code } }), {
        status, headers: { "Content-Type": "application/json", ...makeCORSHeaders() }
    });
}

function handleOptions(request) {
    return new Response(null, {
        status: 204,
        headers: {
            ...makeCORSHeaders(),
            "Access-Control-Allow-Methods": "GET,HEAD,POST,OPTIONS",
            "Access-Control-Allow-Headers": request.headers.get("Access-Control-Request-Headers") || "Content-Type, Authorization, x-api-key"
        }
    });
}

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

function optimizedTextSplit(text, maxChunkSize = 1500) {
    const chunks = [], parts = text.split(/([。！？!?；;\n]+)/);
    let cur = "";
    for (let i = 0; i < parts.length; i += 2) {
        const unit = \`\${(parts[i] || "").trim()}\${(parts[i + 1] || "").trim()}\`.trim();
        if (!unit) continue;
        if (unit.length > maxChunkSize) {
            if (cur) { chunks.push(cur.trim()); cur = ""; }
            for (let j = 0; j < unit.length; j += maxChunkSize) chunks.push(unit.slice(j, j + maxChunkSize));
        } else if ((cur + unit).length > maxChunkSize) {
            if (cur) chunks.push(cur.trim());
            cur = unit;
        } else {
            cur += unit;
        }
    }
    if (cur.trim()) chunks.push(cur.trim());
    return chunks.filter(Boolean);
}

async function processBatchedAudioChunks(chunks, voiceName, rate, pitch, volume, style, outputFormat, batchSize = 3, delayMs = 800) {
    const out = [];
    for (let i = 0; i < chunks.length; i += batchSize) {
        const batch = chunks.slice(i, i + batchSize);
        const results = await Promise.all(batch.map(async (chunk, idx) => {
            if (idx > 0) await delay(idx * 200);
            return getAudioChunk(chunk, voiceName, rate, pitch, volume, style, outputFormat);
        }));
        out.push(...results);
        if (i + batchSize < chunks.length) await delay(delayMs);
    }
    return out;
}

async function getVoice(text, voiceName = "zh-CN-XiaoxiaoNeural", rate = "+0%", pitch = "+0Hz", volume = "+0%", style = "general", outputFormat = "audio-24khz-48kbitrate-mono-mp3") {
    const cleanText = String(text || "").trim();
    if (!cleanText) throw new Error("文本内容为空");
    if (cleanText.length <= 1500) {
        const blob = await getAudioChunk(cleanText, voiceName, rate, pitch, volume, style, outputFormat);
        return new Response(blob, { headers: { "Content-Type": "audio/mpeg", ...makeCORSHeaders() } });
    }
    const chunks = optimizedTextSplit(cleanText, 1500);
    if (chunks.length > 40) throw new Error(\`文本过长，分块数量(\${chunks.length})超过限制。\`);
    const audioChunks = await processBatchedAudioChunks(chunks, voiceName, rate, pitch, volume, style, outputFormat, 3, 800);
    return new Response(new Blob(audioChunks, { type: "audio/mpeg" }), { headers: { "Content-Type": "audio/mpeg", ...makeCORSHeaders() } });
}

async function synthesizeRawSsml(rawSsml, fallbackVoice = "zh-CN-XiaoxiaoNeural", outputFormat = "audio-24khz-48kbitrate-mono-mp3") {
    if (!rawSsml) throw new Error("SSML 内容不能为空");
    if (new TextEncoder().encode(rawSsml).length > MAX_SSML_BYTES) throw new Error("SSML 大小超过限制（最大 8KB）");
    if (!rawSsml.includes("<speak") || !rawSsml.includes("</speak>")) throw new Error("无效的 SSML 格式：缺少 <speak> 标签");

    let ssml = rawSsml;
    if (!/<voice\b/i.test(ssml)) {
        ssml = ssml.replace(/<speak([^>]*)>/i, \`<speak$1><voice name="\${escapeXmlAttr(fallbackVoice)}">\`).replace(/<\/speak>/i, "</voice></speak>");
    }

    const endpoint = await getEndpoint();
    const res = await fetch(\`https://\${endpoint.r}.tts.speech.microsoft.com/cognitiveservices/v1\`, {
        method: "POST",
        headers: {
            "Authorization": endpoint.t,
            "Content-Type": "application/ssml+xml",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36 Edg/127.0.0.0",
            "X-Microsoft-OutputFormat": outputFormat
        },
        body: ssml
    });
    if (!res.ok) throw new Error(\`SSML 合成失败 (\${res.status}): \${await res.text()}\`);
    return new Response(await res.blob(), { headers: { "Content-Type": "audio/mpeg", ...makeCORSHeaders() } });
}

async function getAudioChunk(text, voiceName, rate, pitch, volume, style, outputFormat = "audio-24khz-48kbitrate-mono-mp3", maxRetries = 3) {
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            const endpoint = await getEndpoint();
            let working = text, trailingMs = 0;
            const m = working.match(/\\[(\\d+)\\]\\s*$/);
            if (m) { trailingMs = Math.min(parseInt(m[1], 10), MAX_SINGLE_PAUSE_MS); working = working.replace(m[0], ""); }
            if (!working.trim() && trailingMs === 0) throw new Error("文本块为空");
            if (working.length > 2000) throw new Error(\`文本块过长: \${working.length} 字符，最大支持2000字符\`);

            const res = await fetch(\`https://\${endpoint.r}.tts.speech.microsoft.com/cognitiveservices/v1\`, {
                method: "POST",
                headers: {
                    "Authorization": endpoint.t,
                    "Content-Type": "application/ssml+xml",
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36 Edg/127.0.0.0",
                    "X-Microsoft-OutputFormat": outputFormat
                },
                body: buildSsmlFromDirectives(working, voiceName, rate, pitch, volume, style, trailingMs)
            });

            if (!res.ok) {
                const errTxt = await res.text();
                if ((res.status === 429 || res.status >= 500) && attempt < maxRetries) { await delay(500 * (attempt + 1)); continue; }
                throw new Error(\`Edge TTS API错误: \${res.status} \${errTxt}\`);
            }
            return await res.blob();
        } catch (err) {
            if (attempt === maxRetries) throw new Error(\`音频生成失败（已重试\${maxRetries}次）: \${err.message}\`);
            if (err.message.includes("fetch") || err.message.includes("network")) { await delay(500 * (attempt + 1)); continue; }
            throw err;
        }
    }
}

const escapeXmlText = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const escapeXmlAttr = escapeXmlText;

function parseInlineDirectivesToSsml(input) {
    let directiveCount = 0, totalPauseMs = 0;
    const addPause = ms => {
        const clamped = Math.min(Math.max(0, ms), MAX_SINGLE_PAUSE_MS);
        const allowed = Math.max(0, Math.min(clamped, MAX_TOTAL_PAUSE_MS - totalPauseMs));
        totalPauseMs += allowed;
        return allowed;
    };
    const parsePause = raw => {
        if (!raw) return '<break strength="medium" />';
        const v = raw.trim().toLowerCase();
        if (/^\\d+(\\.\\d+)?ms$/.test(v)) return \`<break time="\${Math.round(addPause(parseFloat(v)))}ms" />\`;
        if (/^\\d+(\\.\\d+)?s$/.test(v)) return \`<break time="\${Math.round(addPause(parseFloat(v) * 1000))}ms" />\`;
        if (/^\\d+$/.test(v)) return \`<break time="\${Math.round(addPause(parseInt(v, 10)))}ms" />\`;
        if (["x-weak","weak","medium","strong","x-strong","none"].includes(v)) return \`<break strength="\${v}" />\`;
        return null;
    };

    const transform = seg => {
        let out = "", i = 0;
        while (i < seg.length) {
            const open = seg.indexOf("[", i);
            if (open === -1) { out += escapeXmlText(seg.slice(i)); break; }
            if (open > i) out += escapeXmlText(seg.slice(i, open));
            const close = seg.indexOf("]", open + 1);
            if (close === -1) { out += escapeXmlText(seg.slice(open)); break; }
            const inner = seg.slice(open + 1, close);

            const pauseM = inner.match(/^pause(?::(.+))?$/i);
            if (pauseM) {
                const b = parsePause(pauseM[1]);
                if (b && directiveCount < MAX_DIRECTIVES) { directiveCount++; out += b; }
                else out += escapeXmlText(seg.slice(open, close + 1));
                i = close + 1;
                continue;
            }

            const pairM = inner.match(/^(emphasis|rate|pitch|volume|style|say-as|sub):(.+)$/i);
            if (pairM && directiveCount < MAX_DIRECTIVES) {
                const name = pairM[1].toLowerCase(), arg = pairM[2].trim(), closeToken = \`[\/\${name}]\`;
                let depth = 1, pos = close + 1, matchEnd = -1;
                while (pos < seg.length) {
                    const no = seg.indexOf(\`[\${name}\`, pos), nc = seg.indexOf(closeToken, pos);
                    if (nc === -1) break;
                    if (no !== -1 && no < nc && (seg[no + name.length + 1] === ":" || seg[no + name.length + 1] === "]")) { depth++; pos = no + name.length + 1; }
                    else { depth--; if (depth === 0) { matchEnd = nc; break; } pos = nc + closeToken.length; }
                }
                if (matchEnd !== -1) {
                    const rendered = renderPair(name, arg, transform(seg.slice(close + 1, matchEnd)));
                    if (rendered !== null) { directiveCount++; out += rendered; i = matchEnd + closeToken.length; continue; }
                }
            }

            out += escapeXmlText(seg.slice(open, close + 1));
            i = close + 1;
        }
        return out;
    };

    const renderPair = (name, arg, innerXml) => {
        if (name === "emphasis") return ["reduced","moderate","strong","x-strong","none"].includes(arg.toLowerCase()) ? \`<emphasis level="\${escapeXmlAttr(arg.toLowerCase())}">\${innerXml}</emphasis>\` : null;
        if (name === "rate") return /^(x-slow|slow|medium|fast|x-fast|[+-]?\\d+(\\.\\d+)?%)$/i.test(arg) ? \`<prosody rate="\${escapeXmlAttr(arg)}">\${innerXml}</prosody>\` : null;
        if (name === "pitch") return /^(x-low|low|medium|high|x-high|[+-]?\\d+(\\.\\d+)?(Hz|%|st))$/i.test(arg) ? \`<prosody pitch="\${escapeXmlAttr(arg)}">\${innerXml}</prosody>\` : null;
        if (name === "volume") return /^(silent|x-soft|soft|medium|loud|x-loud|[+-]?\\d+(\\.\\d+)?dB)$/i.test(arg) ? \`<prosody volume="\${escapeXmlAttr(arg)}">\${innerXml}</prosody>\` : null;
        if (name === "style") {
            const [st, degRaw] = arg.split(":");
            if (!st?.trim()) return null;
            let degAttr = "";
            if (degRaw !== undefined) { const deg = parseFloat(degRaw); if (!Number.isFinite(deg) || deg < 0.01 || deg > 2.0) return null; degAttr = \` styledegree="\${deg}"\`; }
            return \`<mstts:express-as style="\${escapeXmlAttr(st.trim())}"\${degAttr}>\${innerXml}</mstts:express-as>\`;
        }
        if (name === "say-as") return ["digits","telephone","date","time","characters","spell-out","cardinal","ordinal"].includes(arg.toLowerCase()) ? \`<say-as interpret-as="\${escapeXmlAttr(arg.toLowerCase())}">\${innerXml}</say-as>\` : null;
        if (name === "sub") return arg ? \`<sub alias="\${escapeXmlAttr(arg)}">\${innerXml}</sub>\` : null;
        return null;
    };

    return transform(input);
}

function buildSsmlFromDirectives(text, voiceName, rate, pitch, volume, style, trailingPauseMs = 0) {
    const inner = parseInlineDirectivesToSsml(text);
    const tail = trailingPauseMs > 0 ? \`<break time="\${trailingPauseMs}ms" />\` : "";
    return \`<speak xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="http://www.w3.org/2001/mstts" version="1.0" xml:lang="zh-CN"><voice name="\${escapeXmlAttr(voiceName)}"><mstts:express-as style="\${escapeXmlAttr(style)}" styledegree="2.0" role="default"><prosody rate="\${escapeXmlAttr(rate)}" pitch="\${escapeXmlAttr(pitch)}" volume="\${escapeXmlAttr(volume)}">\${inner}</prosody></mstts:express-as>\${tail}</voice></speak>\`;
}

async function getEndpoint() {
    const now = Date.now() / 1000;
    if (tokenInfo.token && tokenInfo.expiredAt && now < tokenInfo.expiredAt - TOKEN_REFRESH_BEFORE_EXPIRY) return tokenInfo.endpoint;
    const endpointUrl = "https://dev.microsofttranslator.com/apps/endpoint?api-version=1.0";
    const clientId = crypto.randomUUID().replace(/-/g, "");
    try {
        const res = await fetch(endpointUrl, {
            method: "POST",
            headers: {
                "Accept-Language": "zh-Hans", "X-ClientVersion": "4.0.530a 5fe1dc6c", "X-UserId": "0f04d16a175c411e",
                "X-HomeGeographicRegion": "zh-Hans-CN", "X-ClientTraceId": clientId, "X-MT-Signature": await sign(endpointUrl),
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36 Edg/127.0.0.0",
                "Content-Type": "application/json; charset=utf-8", "Content-Length": "0", "Accept-Encoding": "gzip"
            }
        });
        if (!res.ok) throw new Error(\`获取endpoint失败: \${res.status}\`);
        const data = await res.json();
        const decodedJwt = JSON.parse(atob(data.t.split(".")[1]));
        tokenInfo = { endpoint: data, token: data.t, expiredAt: decodedJwt.exp };
        return data;
    } catch (err) {
        if (tokenInfo.token) return tokenInfo.endpoint;
        throw err;
    }
}

const makeCORSHeaders = () => ({
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,HEAD,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, x-api-key",
    "Access-Control-Max-Age": "86400"
});

async function hmacSha256(key, data) {
    const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: { name: "SHA-256" } }, false, ["sign"]);
    return new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(data)));
}
async function base64ToBytes(b64) {
    const bin = atob(b64), out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
}
const bytesToBase64 = bytes => btoa(String.fromCharCode.apply(null, bytes));
const uuid = () => crypto.randomUUID().replace(/-/g, "");
const dateFormat = () => (new Date()).toUTCString().replace(/GMT/, "").trim().toLowerCase() + " gmt";

async function sign(urlStr) {
    const encodedUrl = encodeURIComponent(urlStr.split("://")[1]);
    const u = uuid(), dt = dateFormat();
    const bytes = \`MSTranslatorAndroidApp\${encodedUrl}\${dt}\${u}\`.toLowerCase();
    const key = await base64ToBytes("oik6PdDdMnOXemTbwvMn9de/h9lFnfBaCWbGMMZqqoSaQaqUOqjVGm5NqsmjcBI1x+sS9ugjB55HEJWRiFXYFw==");
    const sig = await bytesToBase64(await hmacSha256(key, bytes));
    return \`MSTranslatorAndroidApp::\${sig}::\${dt}::\${u}\`;
}

async function handleFileUpload(request) {
    const fd = await request.formData();
    const file = fd.get("file");
    if (!file) return jsonError("未找到上传的文件", 400, "missing_file", "file");
    if (!file.type.includes("text/") && !file.name.toLowerCase().endsWith(".txt")) return jsonError("请上传 txt 文件", 400, "invalid_file_type", "file");
    if (file.size > 500 * 1024) return jsonError("文件大小超过限制（最大500KB）", 400, "file_too_large", "file");
    const text = await file.text();
    if (!text.trim()) return jsonError("文件内容为空", 400, "empty_file", "file");
    if (text.length > 10000) return jsonError("文本内容过长（最大10000字符）", 400, "text_too_long", "file");

    const { rate, numPitch, numVolume } = normalizeProsodyParams(fd.get("speed") || "1.0", fd.get("pitch") || "0", fd.get("volume") || "0");
    return getVoice(text, fd.get("voice") || "zh-CN-XiaoxiaoNeural", formatRate(rate), formatPitch(numPitch), formatVolume(numVolume), fd.get("style") || "general", "audio-24khz-48kbitrate-mono-mp3");
}

async function handleAudioTranscription(request, env) {
    if (request.method !== "POST") return jsonError("只支持POST方法", 405, "method_not_allowed", "method");
    if (!(request.headers.get("content-type") || "").includes("multipart/form-data")) return jsonError("请求必须使用 multipart/form-data 格式", 400, "invalid_content_type", "content-type");

    const fd = await request.formData();
    const audioFile = fd.get("file");
    if (!audioFile) return jsonError("未找到音频文件", 400, "missing_file", "file");
    if (audioFile.size > 10 * 1024 * 1024) return jsonError("音频文件大小不能超过10MB", 400, "file_too_large", "file");

    const ok = ["audio/mpeg","audio/mp3","audio/wav","audio/m4a","audio/flac","audio/aac","audio/ogg","audio/webm","audio/amr","audio/3gpp"].some(t => audioFile.type.includes(t) || audioFile.name.toLowerCase().match(/\\.(mp3|wav|m4a|flac|aac|ogg|webm|amr|3gp)$/i));
    if (!ok) return jsonError("不支持的音频格式", 400, "invalid_file_type", "file");

    const customToken = fd.get("token");
    const token = (customToken && String(customToken).trim()) || (env && env.SILICONFLOW_DEFAULT_TOKEN) || "sk-wtldsvuprmwltxpbspbmawtolbacghzawnjhtlzlnujjkfhh";

    const apiFd = new FormData();
    apiFd.append("file", audioFile);
    apiFd.append("model", "FunAudioLLM/SenseVoiceSmall");

    const apiRes = await fetch("https://api.siliconflow.cn/v1/audio/transcriptions", {
        method: "POST",
        headers: { "Authorization": \`Bearer \${token}\` },
        body: apiFd
    });
    if (!apiRes.ok) {
        const msg = apiRes.status === 401 ? "API Token无效" : apiRes.status === 429 ? "请求过于频繁" : apiRes.status === 413 ? "音频文件太大" : "语音转录服务暂时不可用";
        return jsonError(msg, apiRes.status, "transcription_api_error");
    }
    return new Response(JSON.stringify(await apiRes.json()), { headers: { "Content-Type": "application/json", ...makeCORSHeaders() } });
}
