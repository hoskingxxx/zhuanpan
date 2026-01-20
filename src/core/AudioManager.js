// 音频管理器 - 负责播放音效
export class AudioManager {
  constructor(sounds) {
    this.sounds = sounds; // { tick: dataURI, win: dataURI }

    // 为 tick 音效创建池,以支持快速连续播放
    this.tickPool = [];
    this.tickIndex = 0;
    this.poolSize = 5;

    // 创建音频元素
    this.winAudio = new Audio(sounds.win);

    // 初始化 tick 音频池
    for (let i = 0; i < this.poolSize; i++) {
      this.tickPool.push(new Audio(sounds.tick));
    }
  }

  // 播放 tick 音效
  playTick() {
    try {
      const audio = this.tickPool[this.tickIndex];
      audio.currentTime = 0;
      audio.play().catch(err => console.warn('Tick play failed:', err));

      // 循环使用池中的音频元素
      this.tickIndex = (this.tickIndex + 1) % this.poolSize;
    } catch (err) {
      console.warn('Tick play error:', err);
    }
  }

  // 播放 win 音效
  playWin() {
    try {
      this.winAudio.currentTime = 0;
      this.winAudio.play().catch(err => console.warn('Win play failed:', err));
    } catch (err) {
      console.warn('Win play error:', err);
    }
  }

  // 停止所有音效
  stopAll() {
    this.tickPool.forEach(audio => {
      audio.pause();
      audio.currentTime = 0;
    });

    this.winAudio.pause();
    this.winAudio.currentTime = 0;
  }
}
