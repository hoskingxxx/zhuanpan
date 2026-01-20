// 导出器 - 生成可下载的HTML文件
import { createPlayTemplate } from '../templates/playTemplate.js';

export async function exportWheel(config, theme, sounds) {
  try {
    // 验证所有选项是否有名称
    const hasEmptyOption = config.options.some(opt => !opt.text || opt.text.trim() === '');
    if (hasEmptyOption) {
      alert('请先为所有选项填写名称后再导出！');
      throw new Error('存在空选项名称');
    }

    // 生成完整的HTML字符串
    const htmlContent = createPlayTemplate(config, theme, sounds);

    // 创建 Blob
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });

    // 创建下载链接
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;

    // 使用配置的标题作为文件名,清理特殊字符
    const filename = sanitizeFilename(config.title) + '.html';
    link.download = filename;

    // 触发下载
    document.body.appendChild(link);
    link.click();

    // 清理
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    console.log('文件已生成:', filename);
  } catch (err) {
    console.error('导出失败:', err);
    throw new Error('导出失败: ' + err.message);
  }
}

// 清理文件名中的特殊字符
function sanitizeFilename(filename) {
  // 移除或替换不允许的字符
  return filename
    .replace(/[<>:"/\\|?*]/g, '_')
    .replace(/\s+/g, '_')
    .substring(0, 200) || '转盘';
}
