// 旋转物理引擎 - 负责动画和获胜者选择
export class SpinPhysics {
  constructor() {
    this.currentAngle = 0;
    this.angularVelocity = 0;
    this.phase = 'idle'; // idle, accelerating, constant, decelerating
    this.targetAngle = 0;
    this.rafId = null;
    this.winner = null;

    // 物理参数
    this.ACCELERATION = 0.002; // 加速度
    this.MAX_VELOCITY = 0.3; // 最大角速度
    this.DAMPING_FACTOR = 0.98; // 阻尼系数
    this.DECEL_START_DISTANCE = Math.PI * 4; // 开始减速的距离
    this.STOP_THRESHOLD = 0.001; // 停止阈值

    // 回调函数
    this.onFrame = null; // 每帧回调
    this.onTick = null; // 扇区边界回调
    this.onComplete = null; // 完成回调

    this.lastSectorIndex = -1;
    this.sectors = [];
  }

  // 加权随机选择获胜者
  selectWinner(sectors) {
    const random = Math.random(); // 0-1
    let cumulative = 0;

    for (const sector of sectors) {
      cumulative += sector.probability;
      if (random <= cumulative) {
        return sector;
      }
    }
    return sectors[sectors.length - 1]; // 后备
  }

  // 开始旋转
  startSpin(sectors) {
    // 允许在旋转过程中重新开始 - 先停止当前旋转
    if (this.phase !== 'idle') {
      this.stop();
    }

    this.sectors = sectors;

    // 1. 选择获胜者
    this.winner = this.selectWinner(sectors);
    console.log('Selected winner:', this.winner.text);

    // 2. 计算目标角度
    // 让指针停在扇区中心，而不是随机位置
    const sectorCenterOffset = (this.winner.endAngle - this.winner.startAngle) / 2;

    // 基础旋转圈数 (5-8圈)
    const baseRotations = 5 + Math.random() * 3;

    // 目标角度 = 基础旋转 + 获胜扇区中心角度
    // 注意:因为转盘旋转而指针固定,需要用负角度
    this.targetAngle = this.currentAngle +
      baseRotations * 2 * Math.PI +
      (2 * Math.PI - (this.winner.startAngle + sectorCenterOffset + Math.PI / 2));

    // 3. 开始动画
    this.phase = 'accelerating';
    this.angularVelocity = 0;
    this.lastSectorIndex = -1;
    this.animate();
  }

  // 动画循环
  animate() {
    if (this.phase === 'accelerating') {
      // 加速阶段
      this.angularVelocity += this.ACCELERATION;
      if (this.angularVelocity >= this.MAX_VELOCITY) {
        this.phase = 'constant';
      }
    } else if (this.phase === 'constant') {
      // 匀速阶段
      const remainingAngle = this.targetAngle - this.currentAngle;
      if (remainingAngle <= this.DECEL_START_DISTANCE) {
        this.phase = 'decelerating';
      }
    } else if (this.phase === 'decelerating') {
      // 减速阶段 - 使用阻尼
      this.angularVelocity *= this.DAMPING_FACTOR;

      const remainingAngle = this.targetAngle - this.currentAngle;

      // 检查是否应该停止
      if (Math.abs(remainingAngle) < this.STOP_THRESHOLD &&
          Math.abs(this.angularVelocity) < this.STOP_THRESHOLD) {
        this.currentAngle = this.targetAngle;
        this.angularVelocity = 0;
        this.phase = 'idle';

        // 触发完成回调
        if (this.onFrame) {
          this.onFrame(this.currentAngle);
        }

        if (this.onComplete) {
          this.onComplete(this.winner);
        }
        return;
      }
    }

    // 更新角度
    this.currentAngle += this.angularVelocity;

    // 检测扇区切换 (触发 tick 音效)
    this.checkSectorCrossing();

    // 触发帧回调
    if (this.onFrame) {
      this.onFrame(this.currentAngle);
    }

    // 继续动画
    this.rafId = requestAnimationFrame(() => this.animate());
  }

  // 检测扇区边界穿越
  checkSectorCrossing() {
    if (!this.sectors || this.sectors.length === 0) return;

    // 归一化当前角度
    let normalizedAngle = (this.currentAngle % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);

    // 计算指针相对位置 (顶部 = -π/2)
    let pointerAngle = (-Math.PI / 2 - normalizedAngle) % (2 * Math.PI);
    if (pointerAngle < 0) pointerAngle += 2 * Math.PI;

    // 调整为从-π/2开始
    pointerAngle = (pointerAngle + Math.PI / 2) % (2 * Math.PI);
    if (pointerAngle < 0) pointerAngle += 2 * Math.PI;

    // 找到当前扇区
    let currentSectorIndex = -1;
    for (let i = 0; i < this.sectors.length; i++) {
      let start = (this.sectors[i].startAngle + Math.PI / 2) % (2 * Math.PI);
      let end = (this.sectors[i].endAngle + Math.PI / 2) % (2 * Math.PI);

      if (start < 0) start += 2 * Math.PI;
      if (end < 0) end += 2 * Math.PI;

      if (end < start) {
        // 跨越0度的情况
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

    // 检测扇区变化
    if (currentSectorIndex !== -1 &&
        currentSectorIndex !== this.lastSectorIndex &&
        this.lastSectorIndex !== -1) {
      // 扇区切换,触发 tick 音效
      if (this.onTick) {
        this.onTick();
      }
    }

    this.lastSectorIndex = currentSectorIndex;
  }

  // 停止动画
  stop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.phase = 'idle';
    this.angularVelocity = 0;
  }

  // 重置
  reset() {
    this.stop();
    this.currentAngle = 0;
    this.winner = null;
    this.lastSectorIndex = -1;
  }
}
