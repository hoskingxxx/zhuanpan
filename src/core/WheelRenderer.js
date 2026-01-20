// 转盘渲染器 - 负责绘制转盘
export class WheelRenderer {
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

  // 计算扇区角度
  calculateSectors() {
    const options = this.config.options;
    const totalWeight = options.reduce((sum, opt) => sum + opt.weight, 0);
    let currentAngle = -Math.PI / 2; // 从顶部开始 (12点钟方向)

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

  // 绘制转盘
  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 绘制背景
    this.ctx.fillStyle = this.theme.backgroundColor;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // 保存上下文状态
    this.ctx.save();

    // 移动到中心点
    this.ctx.translate(this.centerX, this.centerY);

    // 应用当前旋转
    this.ctx.rotate(this.currentRotation);

    // 绘制扇区
    this.sectors.forEach((sector) => {
      this.drawSector(sector);
    });

    // 恢复上下文状态
    this.ctx.restore();

    // 绘制指针 (在转盘上方,不旋转)
    this.drawPointer();

    // 绘制中心圆
    this.drawCenterCircle();
  }

  // 绘制单个扇区
  drawSector(sector) {
    // 绘制扇区背景
    this.ctx.beginPath();
    this.ctx.moveTo(0, 0);
    this.ctx.arc(0, 0, this.radius, sector.startAngle, sector.endAngle);
    this.ctx.closePath();
    this.ctx.fillStyle = sector.color;
    this.ctx.fill();

    // 绘制扇区边框
    this.ctx.strokeStyle = this.theme.borderColor;
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    // 绘制文本
    this.drawSectorText(sector);
  }

  // 绘制扇区文本
  drawSectorText(sector) {
    this.ctx.save();

    // 旋转到扇区中心
    this.ctx.rotate(sector.centerAngle);

    // 设置文本样式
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
    // 转换 hex 到 RGB
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16) / 255;
    const g = parseInt(hex.substr(2, 2), 16) / 255;
    const b = parseInt(hex.substr(4, 2), 16) / 255;

    // 应用 sRGB 转换
    const rsRGB = r <= 0.03928 ? r / 12.92 : Math.pow((r + 0.055) / 1.055, 2.4);
    const gsRGB = g <= 0.03928 ? g / 12.92 : Math.pow((g + 0.055) / 1.055, 2.4);
    const bsRGB = b <= 0.03928 ? b / 12.92 : Math.pow((b + 0.055) / 1.055, 2.4);

    // 计算相对亮度
    return 0.2126 * rsRGB + 0.7152 * gsRGB + 0.0722 * bsRGB;
  }

  // 绘制指针 (指向转盘中心)
  drawPointer() {
    this.ctx.save();
    this.ctx.translate(this.centerX, this.centerY);

    // 绘制三角形指针 - 箭头向下指向转盘
    this.ctx.beginPath();
    this.ctx.moveTo(0, -this.radius - 5); // 底边中点
    this.ctx.lineTo(-20, -this.radius - 35); // 左上
    this.ctx.lineTo(20, -this.radius - 35); // 右上
    this.ctx.closePath();

    this.ctx.fillStyle = this.theme.pointerColor;
    this.ctx.fill();

    // 添加边框
    this.ctx.strokeStyle = '#FFFFFF';
    this.ctx.lineWidth = 3;
    this.ctx.stroke();

    this.ctx.restore();
  }

  // 绘制中心圆
  drawCenterCircle() {
    this.ctx.save();
    this.ctx.translate(this.centerX, this.centerY);

    // 外圆 - 缩小尺寸
    this.ctx.beginPath();
    this.ctx.arc(0, 0, 25, 0, 2 * Math.PI);
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.fill();
    this.ctx.strokeStyle = this.theme.pointerColor;
    this.ctx.lineWidth = 3;
    this.ctx.stroke();

    // 内圆 - 缩小尺寸
    this.ctx.beginPath();
    this.ctx.arc(0, 0, 18, 0, 2 * Math.PI);
    this.ctx.fillStyle = this.theme.pointerColor;
    this.ctx.fill();

    this.ctx.restore();
  }

  // 更新旋转角度并重绘
  rotate(angle) {
    this.currentRotation = angle;
    this.draw();
  }

  // 更新配置
  updateConfig(config, theme) {
    this.config = config;
    this.theme = theme;
    this.calculateSectors();
    this.draw();
  }

  // 获取当前指针指向的扇区
  getCurrentSector() {
    // 指针在顶部,需要考虑当前旋转
    // 归一化角度到 0-2π
    let normalizedAngle = (this.currentRotation % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);

    // 指针指向顶部(-π/2),需要调整
    let pointerAngle = (-Math.PI / 2 - normalizedAngle) % (2 * Math.PI);
    if (pointerAngle < 0) pointerAngle += 2 * Math.PI;

    // 调整为从-π/2开始
    pointerAngle = (pointerAngle + Math.PI / 2) % (2 * Math.PI);
    if (pointerAngle < 0) pointerAngle += 2 * Math.PI;

    // 找到对应的扇区
    for (let i = 0; i < this.sectors.length; i++) {
      let start = (this.sectors[i].startAngle + Math.PI / 2) % (2 * Math.PI);
      let end = (this.sectors[i].endAngle + Math.PI / 2) % (2 * Math.PI);

      if (start < 0) start += 2 * Math.PI;
      if (end < 0) end += 2 * Math.PI;

      if (end < start) {
        // 跨越0度的情况
        if (pointerAngle >= start || pointerAngle < end) {
          return this.sectors[i];
        }
      } else {
        if (pointerAngle >= start && pointerAngle < end) {
          return this.sectors[i];
        }
      }
    }

    return this.sectors[0];
  }
}
