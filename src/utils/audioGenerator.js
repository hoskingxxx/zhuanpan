// 使用 Web Audio API 生成音效
// 将 AudioBuffer 编码为 WAV 格式
function encodeWAV(audioBuffer) {
  const numChannels = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  const format = 1; // PCM
  const bitDepth = 16;

  const bytesPerSample = bitDepth / 8;
  const blockAlign = numChannels * bytesPerSample;

  const data = audioBuffer.getChannelData(0);
  const dataLength = data.length * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataLength);
  const view = new DataView(buffer);

  // WAV 文件头
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, format, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);
  writeString(view, 36, 'data');
  view.setUint32(40, dataLength, true);

  // 写入 PCM 数据
  floatTo16BitPCM(view, 44, data);

  return buffer;
}

function writeString(view, offset, string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

function floatTo16BitPCM(view, offset, input) {
  for (let i = 0; i < input.length; i++, offset += 2) {
    const s = Math.max(-1, Math.min(1, input[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
  }
}

// 将 AudioBuffer 转换为 WAV Data URI
async function audioBufferToWav(buffer) {
  const wav = encodeWAV(buffer);
  const blob = new Blob([wav], { type: 'audio/wav' });
  return new Promise(resolve => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.readAsDataURL(blob);
  });
}

// 生成 tick 音效 (短促的哔声)
export async function generateTickSound() {
  const sampleRate = 44100;
  const duration = 0.05; // 50ms - 非常短促

  const audioContext = new OfflineAudioContext(1, sampleRate * duration, sampleRate);
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.frequency.value = 1000; // 1000Hz
  oscillator.type = 'sine';

  // 快速衰减包络
  gainNode.gain.setValueAtTime(0.3, 0);
  gainNode.gain.exponentialRampToValueAtTime(0.01, duration);

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  oscillator.start(0);
  oscillator.stop(duration);

  const audioBuffer = await audioContext.startRendering();
  return audioBufferToWav(audioBuffer);
}

// 生成 win 音效 (庆祝声音 - 上升音阶)
export async function generateWinSound() {
  const sampleRate = 44100;
  const duration = 1.2;

  const audioContext = new OfflineAudioContext(1, sampleRate * duration, sampleRate);

  // 创建上升音阶序列 (C, E, G, C - 大三和弦)
  const frequencies = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
  const noteDuration = 0.25;

  frequencies.forEach((freq, i) => {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();

    osc.frequency.value = freq;
    osc.type = 'sine';

    const startTime = i * noteDuration;
    const endTime = startTime + noteDuration + 0.1; // 轻微重叠

    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(0.15, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.01, endTime);

    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.start(startTime);
    osc.stop(endTime);
  });

  const audioBuffer = await audioContext.startRendering();
  return audioBufferToWav(audioBuffer);
}

// 生成所有音效
export async function generateAllSounds() {
  const [tickSound, winSound] = await Promise.all([
    generateTickSound(),
    generateWinSound()
  ]);

  return {
    tick: tickSound,
    win: winSound
  };
}
