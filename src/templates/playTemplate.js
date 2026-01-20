// 生成可玩的HTML模板
export function createPlayTemplate(config, theme, sounds) {
  // 读取核心模块代码 (需要内联)
  const wheelRendererCode = getWheelRendererCode();
  const spinPhysicsCode = getSpinPhysicsCode();
  const audioManagerCode = getAudioManagerCode();

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${config.title}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    .wheel-title {
      font-size: 3rem;
      color: white;
      margin-bottom: 40px;
      text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
      text-align: center;
    }

    .wheel-canvas-wrapper {
      background: white;
      border-radius: 20px;
      padding: 30px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      margin-bottom: 30px;
    }

    #wheelCanvas {
      display: block;
    }

    .spin-button {
      padding: 20px 60px;
      font-size: 1.5rem;
      font-weight: bold;
      background: linear-gradient(135deg, #FF6B9D 0%, #EA2027 100%);
      color: white;
      border: none;
      border-radius: 50px;
      cursor: pointer;
      transition: all 0.3s;
      box-shadow: 0 10px 30px rgba(234, 32, 39, 0.3);
    }

    .spin-button:hover:not(:disabled) {
      transform: translateY(-3px);
      box-shadow: 0 15px 40px rgba(234, 32, 39, 0.4);
    }

    .spin-button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .modal {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.7);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
    }

    .modal.hidden {
      display: none;
    }

    .modal-content {
      background: white;
      padding: 40px;
      border-radius: 20px;
      text-align: center;
      min-width: 400px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      animation: modalFadeIn 0.3s ease-out;
    }

    @keyframes modalFadeIn {
      from {
        opacity: 0;
        transform: scale(0.9);
      }
      to {
        opacity: 1;
        transform: scale(1);
      }
    }

    .modal-content h2 {
      margin-bottom: 20px;
      color: #333;
      font-size: 2rem;
    }

    .result-text {
      font-size: 2.5rem;
      font-weight: bold;
      color: #667eea;
      margin: 30px 0;
      padding: 20px;
      background: #f8f9fa;
      border-radius: 10px;
    }
  </style>
</head>
<body>
  <h1 class="wheel-title">${config.title}</h1>

  <div class="wheel-canvas-wrapper">
    <canvas id="wheelCanvas" width="500" height="500"></canvas>
  </div>

  <button id="spinBtn" class="spin-button">🎲 开始抽奖</button>

  <div id="resultModal" class="modal hidden">
    <div class="modal-content">
      <h2>🎉 结果</h2>
      <p id="resultText" class="result-text"></p>
      <button id="spinAgainBtn" class="spin-button">再来一次</button>
    </div>
  </div>

  <script>
    // 保存的配置
    const SAVED_CONFIG = ${JSON.stringify(config, null, 2)};
    const SAVED_THEME = ${JSON.stringify(theme, null, 2)};
    const SAVED_SOUNDS = ${JSON.stringify(sounds, null, 2)};

    // ========== WheelRenderer ==========
    ${wheelRendererCode}

    // ========== SpinPhysics ==========
    ${spinPhysicsCode}

    // ========== AudioManager ==========
    ${audioManagerCode}

    // ========== 初始化 ==========
    (function() {
      const renderer = new WheelRenderer('wheelCanvas', SAVED_CONFIG, SAVED_THEME);
      const physics = new SpinPhysics();
      const audioManager = new AudioManager(SAVED_SOUNDS);

      renderer.draw();

      const spinBtn = document.getElementById('spinBtn');
      const resultModal = document.getElementById('resultModal');
      const resultText = document.getElementById('resultText');
      const spinAgainBtn = document.getElementById('spinAgainBtn');

      // 设置物理引擎回调
      physics.onFrame = (angle) => {
        renderer.rotate(angle);
      };

      physics.onTick = () => {
        audioManager.playTick();
      };

      physics.onComplete = (winner) => {
        audioManager.playWin();
        resultText.textContent = winner.text;
        resultModal.classList.remove('hidden');
        spinBtn.disabled = false;
      };

      // 开始旋转
      spinBtn.addEventListener('click', () => {
        if (physics.phase !== 'idle') return;
        spinBtn.disabled = true;
        physics.startSpin(renderer.sectors);
      });

      // 再来一次
      spinAgainBtn.addEventListener('click', () => {
        resultModal.classList.add('hidden');
        if (physics.phase !== 'idle') return;
        spinBtn.disabled = true;
        physics.startSpin(renderer.sectors);
      });
    })();
  </script>
</body>
</html>`;
}

// 获取 WheelRenderer 代码 (移除 export)
function getWheelRendererCode() {
  return `class WheelRenderer {
  constructor(canvasId, config, theme) {
    this.canvas = typeof canvasId === 'string' ? document.getElementById(canvasId) : canvasId;
    this.ctx = this.canvas.getContext('2d');
    this.config = config;
    this.theme = theme;
    this.sectors = [];
    this.currentRotation = 0;
    this.centerX = this.canvas.width / 2;
    this.centerY = this.canvas.height / 2;
    this.radius = Math.min(this.centerX, this.centerY) - 20;
    this.calculateSectors();
  }

  calculateSectors() {
    const options = this.config.options;
    const totalWeight = options.reduce((sum, opt) => sum + opt.weight, 0);
    let currentAngle = -Math.PI / 2;
    this.sectors = options.map((opt, index) => {
      const sliceAngle = (opt.weight / totalWeight) * 2 * Math.PI;
      const sector = {
        startAngle: currentAngle,
        endAngle: currentAngle + sliceAngle,
        centerAngle: currentAngle + sliceAngle / 2,
        color: this.theme.colors[index % this.theme.colors.length],
        text: opt.text,
        weight: opt.weight,
        probability: opt.weight / totalWeight
      };
      currentAngle += sliceAngle;
      return sector;
    });
  }

  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.fillStyle = this.theme.backgroundColor;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.save();
    this.ctx.translate(this.centerX, this.centerY);
    this.ctx.rotate(this.currentRotation);
    this.sectors.forEach((sector) => this.drawSector(sector));
    this.ctx.restore();
    this.drawPointer();
    this.drawCenterCircle();
  }

  drawSector(sector) {
    this.ctx.beginPath();
    this.ctx.moveTo(0, 0);
    this.ctx.arc(0, 0, this.radius, sector.startAngle, sector.endAngle);
    this.ctx.closePath();
    this.ctx.fillStyle = sector.color;
    this.ctx.fill();
    this.ctx.strokeStyle = this.theme.borderColor;
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
    this.drawSectorText(sector);
  }

  drawSectorText(sector) {
    this.ctx.save();
    this.ctx.rotate(sector.centerAngle);
    this.ctx.font = 'bold 18px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';

    const textX = this.radius * 0.65;
    const textY = 0;

    // 计算背景亮度以决定对比度增强策略
    const luminance = this.calculateLuminance(sector.color);

    // 糖果色主题：白色文字需要深色描边和阴影
    // 复古黑白主题：黑色文字需要白色描边和阴影
    if (this.theme.textColor === '#FFFFFF') {
      // 白色文字 - 添加深色描边
      this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
      this.ctx.lineWidth = 3;
      this.ctx.lineJoin = 'round';
      this.ctx.miterLimit = 2;
      this.ctx.strokeText(sector.text, textX, textY);

      // 深色阴影
      this.ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
      this.ctx.shadowBlur = 4;
      this.ctx.shadowOffsetX = 0;
      this.ctx.shadowOffsetY = 0;
    } else if (luminance < 0.5) {
      // 深色背景 + 黑色文字 - 添加白色描边
      this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      this.ctx.lineWidth = 4;
      this.ctx.lineJoin = 'round';
      this.ctx.miterLimit = 2;
      this.ctx.strokeText(sector.text, textX, textY);

      // 白色阴影
      this.ctx.shadowColor = 'rgba(255, 255, 255, 0.6)';
      this.ctx.shadowBlur = 6;
      this.ctx.shadowOffsetX = 0;
      this.ctx.shadowOffsetY = 0;
    } else {
      // 浅色背景 + 黑色文字 - 添加深色阴影
      this.ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
      this.ctx.shadowBlur = 6;
      this.ctx.shadowOffsetX = 0;
      this.ctx.shadowOffsetY = 0;
    }

    // 绘制文本主体
    this.ctx.fillStyle = this.theme.textColor;
    this.ctx.fillText(sector.text, textX, textY);

    this.ctx.restore();
  }

  // 计算颜色的相对亮度（WCAG标准）
  calculateLuminance(hexColor) {
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16) / 255;
    const g = parseInt(hex.substr(2, 2), 16) / 255;
    const b = parseInt(hex.substr(4, 2), 16) / 255;

    const rsRGB = r <= 0.03928 ? r / 12.92 : Math.pow((r + 0.055) / 1.055, 2.4);
    const gsRGB = g <= 0.03928 ? g / 12.92 : Math.pow((g + 0.055) / 1.055, 2.4);
    const bsRGB = b <= 0.03928 ? b / 12.92 : Math.pow((b + 0.055) / 1.055, 2.4);

    return 0.2126 * rsRGB + 0.7152 * gsRGB + 0.0722 * bsRGB;
  }

  drawPointer() {
    this.ctx.save();
    this.ctx.translate(this.centerX, this.centerY);
    this.ctx.beginPath();
    this.ctx.moveTo(0, -this.radius - 5);
    this.ctx.lineTo(-20, -this.radius - 35);
    this.ctx.lineTo(20, -this.radius - 35);
    this.ctx.closePath();
    this.ctx.fillStyle = this.theme.pointerColor;
    this.ctx.fill();
    this.ctx.strokeStyle = '#FFFFFF';
    this.ctx.lineWidth = 3;
    this.ctx.stroke();
    this.ctx.restore();
  }

  drawCenterCircle() {
    this.ctx.save();
    this.ctx.translate(this.centerX, this.centerY);
    this.ctx.beginPath();
    this.ctx.arc(0, 0, 25, 0, 2 * Math.PI);
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.fill();
    this.ctx.strokeStyle = this.theme.pointerColor;
    this.ctx.lineWidth = 3;
    this.ctx.stroke();
    this.ctx.beginPath();
    this.ctx.arc(0, 0, 18, 0, 2 * Math.PI);
    this.ctx.fillStyle = this.theme.pointerColor;
    this.ctx.fill();
    this.ctx.restore();
  }

  rotate(angle) {
    this.currentRotation = angle;
    this.draw();
  }

  updateConfig(config, theme) {
    this.config = config;
    this.theme = theme;
    this.calculateSectors();
    this.draw();
  }
}`;
}

// 获取 SpinPhysics 代码
function getSpinPhysicsCode() {
  return `class SpinPhysics {
  constructor() {
    this.currentAngle = 0;
    this.angularVelocity = 0;
    this.phase = 'idle';
    this.targetAngle = 0;
    this.rafId = null;
    this.winner = null;
    this.ACCELERATION = 0.002;
    this.MAX_VELOCITY = 0.3;
    this.DAMPING_FACTOR = 0.98;
    this.DECEL_START_DISTANCE = Math.PI * 4;
    this.STOP_THRESHOLD = 0.001;
    this.onFrame = null;
    this.onTick = null;
    this.onComplete = null;
    this.lastSectorIndex = -1;
    this.sectors = [];
  }

  selectWinner(sectors) {
    const random = Math.random();
    let cumulative = 0;
    for (const sector of sectors) {
      cumulative += sector.probability;
      if (random <= cumulative) return sector;
    }
    return sectors[sectors.length - 1];
  }

  startSpin(sectors) {
    if (this.phase !== 'idle') {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.phase = 'idle';
      this.angularVelocity = 0;
    }
    this.sectors = sectors;
    this.winner = this.selectWinner(sectors);
    const sectorCenterOffset = (this.winner.endAngle - this.winner.startAngle) / 2;
    const baseRotations = 5 + Math.random() * 3;
    this.targetAngle = this.currentAngle + baseRotations * 2 * Math.PI +
      (2 * Math.PI - (this.winner.startAngle + sectorCenterOffset + Math.PI / 2));
    this.phase = 'accelerating';
    this.angularVelocity = 0;
    this.lastSectorIndex = -1;
    this.animate();
  }

  animate() {
    if (this.phase === 'accelerating') {
      this.angularVelocity += this.ACCELERATION;
      if (this.angularVelocity >= this.MAX_VELOCITY) this.phase = 'constant';
    } else if (this.phase === 'constant') {
      const remainingAngle = this.targetAngle - this.currentAngle;
      if (remainingAngle <= this.DECEL_START_DISTANCE) this.phase = 'decelerating';
    } else if (this.phase === 'decelerating') {
      this.angularVelocity *= this.DAMPING_FACTOR;
      const remainingAngle = this.targetAngle - this.currentAngle;
      if (Math.abs(remainingAngle) < this.STOP_THRESHOLD && Math.abs(this.angularVelocity) < this.STOP_THRESHOLD) {
        this.currentAngle = this.targetAngle;
        this.angularVelocity = 0;
        this.phase = 'idle';
        if (this.onFrame) this.onFrame(this.currentAngle);
        if (this.onComplete) this.onComplete(this.winner);
        return;
      }
    }
    this.currentAngle += this.angularVelocity;
    this.checkSectorCrossing();
    if (this.onFrame) this.onFrame(this.currentAngle);
    this.rafId = requestAnimationFrame(() => this.animate());
  }

  checkSectorCrossing() {
    if (!this.sectors || this.sectors.length === 0) return;
    let normalizedAngle = (this.currentAngle % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
    let pointerAngle = (-Math.PI / 2 - normalizedAngle) % (2 * Math.PI);
    if (pointerAngle < 0) pointerAngle += 2 * Math.PI;
    pointerAngle = (pointerAngle + Math.PI / 2) % (2 * Math.PI);
    if (pointerAngle < 0) pointerAngle += 2 * Math.PI;
    let currentSectorIndex = -1;
    for (let i = 0; i < this.sectors.length; i++) {
      let start = (this.sectors[i].startAngle + Math.PI / 2) % (2 * Math.PI);
      let end = (this.sectors[i].endAngle + Math.PI / 2) % (2 * Math.PI);
      if (start < 0) start += 2 * Math.PI;
      if (end < 0) end += 2 * Math.PI;
      if (end < start) {
        if (pointerAngle >= start || pointerAngle < end) {
          currentSectorIndex = i;
          break;
        }
      } else {
        if (pointerAngle >= start && pointerAngle < end) {
          currentSectorIndex = i;
          break;
        }
      }
    }
    if (currentSectorIndex !== -1 && currentSectorIndex !== this.lastSectorIndex && this.lastSectorIndex !== -1) {
      if (this.onTick) this.onTick();
    }
    this.lastSectorIndex = currentSectorIndex;
  }
}`;
}

// 获取 AudioManager 代码
function getAudioManagerCode() {
  return `class AudioManager {
  constructor(sounds) {
    this.sounds = sounds;
    this.tickPool = [];
    this.tickIndex = 0;
    this.poolSize = 5;
    this.winAudio = new Audio(sounds.win);
    for (let i = 0; i < this.poolSize; i++) {
      this.tickPool.push(new Audio(sounds.tick));
    }
  }

  playTick() {
    try {
      const audio = this.tickPool[this.tickIndex];
      audio.currentTime = 0;
      audio.play().catch(err => console.warn('Tick play failed:', err));
      this.tickIndex = (this.tickIndex + 1) % this.poolSize;
    } catch (err) {
      console.warn('Tick play error:', err);
    }
  }

  playWin() {
    try {
      this.winAudio.currentTime = 0;
      this.winAudio.play().catch(err => console.warn('Win play failed:', err));
    } catch (err) {
      console.warn('Win play error:', err);
    }
  }
}`;
}
