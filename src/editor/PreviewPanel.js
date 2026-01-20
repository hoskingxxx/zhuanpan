// 预览面板控制器
import { WheelRenderer } from '../core/WheelRenderer.js';
import { SpinPhysics } from '../core/SpinPhysics.js';
import { AudioManager } from '../core/AudioManager.js';

export class PreviewPanel {
  constructor(state, audioManager) {
    this.state = state;
    this.audioManager = audioManager;
    this.renderer = null;
    this.physics = new SpinPhysics();
    this.testSpinBtn = document.getElementById('testSpinBtn');
    this.resultModal = document.getElementById('resultModal');
    this.resultText = document.getElementById('resultText');
    this.spinAgainBtn = document.getElementById('spinAgainBtn');
    this.closeModalBtn = document.getElementById('closeModalBtn');
    this.autoCloseTimer = null; // 自动关闭定时器

    this.init();
  }

  init() {
    // 订阅状态变化
    this.state.subscribe((config) => {
      this.updateWheel(config);
    });

    // 初始化渲染器
    const theme = this.state.getTheme();
    this.renderer = new WheelRenderer('wheelCanvas', this.state.config, theme);
    this.renderer.draw();

    // 绑定测试旋转按钮
    this.testSpinBtn.addEventListener('click', () => {
      this.startSpin();
    });

    // 绑定再来一次按钮
    this.spinAgainBtn.addEventListener('click', () => {
      this.hideResult();
      this.startSpin();
    });

    // 绑定关闭按钮
    this.closeModalBtn.addEventListener('click', () => {
      this.hideResult();
    });

    // 点击弹窗背景关闭弹窗
    this.resultModal.addEventListener('click', (e) => {
      if (e.target === this.resultModal) {
        this.hideResult();
      }
    });

    // 设置物理引擎回调
    this.physics.onFrame = (angle) => {
      this.renderer.rotate(angle);
    };

    this.physics.onTick = () => {
      if (this.audioManager) {
        this.audioManager.playTick();
      }
    };

    this.physics.onComplete = (winner) => {
      if (this.audioManager) {
        this.audioManager.playWin();
      }
      this.showResult(winner);
      this.testSpinBtn.disabled = false;
    };
  }

  // 更新转盘
  updateWheel(config) {
    const theme = this.state.getTheme();
    if (this.renderer) {
      this.renderer.updateConfig(config, theme);
    }

    // 当配置更新时，自动关闭结果弹窗（如果有的话）
    if (!this.resultModal.classList.contains('hidden')) {
      this.hideResult();
    }

    // 始终确保按钮可用
    if (this.testSpinBtn) {
      this.testSpinBtn.disabled = false;
    }
  }

  // 开始旋转
  startSpin() {
    // 验证所有选项是否有名称
    const hasEmptyOption = this.state.config.options.some(opt => !opt.text || opt.text.trim() === '');
    if (hasEmptyOption) {
      alert('请先为所有选项填写名称！');
      this.testSpinBtn.disabled = false;
      return;
    }

    // 允许在旋转过程中重新点击 - 移除idle检查
    // SpinPhysics.startSpin 会处理重新开始的逻辑

    // 如果结果弹窗正在显示，先关闭它
    if (!this.resultModal.classList.contains('hidden')) {
      this.hideResult();
    }

    this.testSpinBtn.disabled = true;
    this.physics.startSpin(this.renderer.sectors);
  }

  // 显示结果
  showResult(winner) {
    this.resultText.textContent = winner.text;
    this.resultModal.classList.remove('hidden');

    // 在编辑器模式下，3秒后自动关闭弹窗
    this.autoCloseTimer = setTimeout(() => {
      this.hideResult();
    }, 3000);
  }

  // 隐藏结果
  hideResult() {
    // 清除自动关闭定时器
    if (this.autoCloseTimer) {
      clearTimeout(this.autoCloseTimer);
      this.autoCloseTimer = null;
    }
    this.resultModal.classList.add('hidden');
  }
}
