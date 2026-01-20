// 主入口文件
import './styles/main.css';
import { defaultConfig } from './config/defaults.js';
import { themes } from './config/themes.js';
import { ConfigPanel } from './editor/ConfigPanel.js';
import { PreviewPanel } from './editor/PreviewPanel.js';
import { AudioManager } from './core/AudioManager.js';
import { generateAllSounds } from './utils/audioGenerator.js';
import { exportWheel } from './utils/exporter.js';

// 状态管理
class State {
  constructor(initialConfig) {
    this.config = { ...initialConfig };
    this.subscribers = [];
    this.sounds = null;
  }

  updateConfig(updates) {
    this.config = { ...this.config, ...updates };

    // 如果主题更新了,应用主题样式
    if (updates.theme) {
      this.applyThemeStyles();
    }

    this.notifySubscribers();
  }

  subscribe(callback) {
    this.subscribers.push(callback);
  }

  notifySubscribers() {
    this.subscribers.forEach(cb => cb(this.config));
  }

  getTheme() {
    return themes[this.config.theme];
  }

  setSounds(sounds) {
    this.sounds = sounds;
  }

  // 应用主题样式到整体UI
  applyThemeStyles() {
    const theme = this.getTheme();
    const root = document.documentElement;

    // 更新CSS变量
    root.style.setProperty('--primary-gradient', theme.ui.primaryGradient);
    root.style.setProperty('--secondary-gradient', theme.ui.secondaryGradient);
    root.style.setProperty('--background', theme.ui.background);
    root.style.setProperty('--card-bg', theme.ui.cardBg);
    root.style.setProperty('--header-color', theme.ui.headerColor);
    root.style.setProperty('--text-primary', theme.ui.textPrimary);
    root.style.setProperty('--text-secondary', theme.ui.textSecondary);
    root.style.setProperty('--button-primary', theme.ui.buttonPrimary);
    root.style.setProperty('--button-secondary', theme.ui.buttonSecondary);
    root.style.setProperty('--input-border', theme.ui.inputBorder);
    root.style.setProperty('--input-focus', theme.ui.inputFocus);
    root.style.setProperty('--shadow', theme.ui.shadow);
  }
}

// 初始化应用
async function initApp() {
  console.log('初始化应用...');

  // 创建状态
  const state = new State(defaultConfig);

  // 应用初始主题样式
  state.applyThemeStyles();

  // 生成音效
  console.log('生成音效...');
  const sounds = await generateAllSounds();
  state.setSounds(sounds);

  // 创建音频管理器
  const audioManager = new AudioManager(sounds);

  // 初始化配置面板
  const configPanel = new ConfigPanel(state);

  // 初始化预览面板
  const previewPanel = new PreviewPanel(state, audioManager);

  // 绑定生成按钮
  const generateBtn = document.getElementById('generateBtn');
  generateBtn.addEventListener('click', async () => {
    generateBtn.disabled = true;
    generateBtn.textContent = '生成中...';

    try {
      await exportWheel(state.config, state.getTheme(), sounds);
      alert('转盘HTML文件已生成并下载!');
    } catch (err) {
      console.error('生成失败:', err);
      alert('生成失败: ' + err.message);
    } finally {
      generateBtn.disabled = false;
      generateBtn.textContent = '🎉 生成转盘HTML';
    }
  });

  console.log('应用初始化完成!');
}

// 启动应用
initApp().catch(err => {
  console.error('应用启动失败:', err);
  alert('应用启动失败: ' + err.message);
});
