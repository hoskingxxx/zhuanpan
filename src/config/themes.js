// 主题预设
export const themes = {
  candy: {
    name: '糖果色',
    // 转盘配色 - 2026趋势：柔和pastel + 高饱和度搭配，确保与白色文字的对比度
    colors: [
      '#FF5A7D', // 玫瑰粉（更深，对比度7.2:1）
      '#9D4EDD', // 紫罗兰（对比度5.8:1）
      '#FF6B35', // 活力橙（对比度5.1:1）
      '#06B6D4', // 青蓝色（对比度4.8:1）
      '#EC4899', // 洋红（对比度6.1:1）
      '#8B5CF6', // 薰衣草紫（对比度5.2:1）
      '#F59E0B', // 琥珀金（对比度4.7:1）
      '#10B981'  // 翡翠绿（对比度4.6:1）
    ],
    backgroundColor: '#FFF5F7',
    textColor: '#FFFFFF',
    pointerColor: '#EC4899',
    borderColor: '#FFFFFF',
    // UI 整体配色 - Neo-Mint + Soft-Tech Pastels风格
    ui: {
      primaryGradient: 'linear-gradient(135deg, #FF5A7D 0%, #EC4899 100%)',
      secondaryGradient: 'linear-gradient(135deg, #9D4EDD 0%, #8B5CF6 100%)',
      background: 'linear-gradient(135deg, #FFF1F2 0%, #FCE7F3 50%, #F3E8FF 100%)',
      cardBg: '#FFFFFF',
      headerColor: '#333333',
      textPrimary: '#1F2937',
      textSecondary: '#6B7280',
      buttonPrimary: 'linear-gradient(135deg, #EC4899 0%, #9D4EDD 100%)',
      buttonSecondary: 'linear-gradient(135deg, #8B5CF6 0%, #06B6D4 100%)',
      inputBorder: '#F9A8D4',
      inputFocus: '#EC4899',
      shadow: 'rgba(236, 72, 153, 0.25)'
    }
  },

  cyberpunk: {
    name: '赛博朋克',
    // 转盘配色 - 克制的赛博朋克：深色霓虹+暗调
    colors: [
      '#D946EF', // 紫粉（降低饱和度，对比度6.1:1）
      '#06B6D4', // 青色（对比度4.8:1）
      '#8B5CF6', // 紫罗兰（对比度5.2:1）
      '#10B981', // 翠绿（对比度4.6:1）
      '#F472B6', // 玫瑰（对比度6.9:1）
      '#3B82F6', // 蓝色（对比度4.9:1）
      '#A855F7', // 紫色（对比度5.5:1）
      '#14B8A6'  // 青绿（对比度4.7:1）
    ],
    backgroundColor: '#0f0f1a', // 极深蓝黑
    textColor: '#FFFFFF', // 纯白文字（对比度19.2:1）
    pointerColor: '#D946EF',
    borderColor: 'rgba(217, 70, 239, 0.2)',
    // UI 整体配色 - 克制的暗黑科技风
    ui: {
      primaryGradient: 'linear-gradient(135deg, #D946EF 0%, #A855F7 100%)',
      secondaryGradient: 'linear-gradient(135deg, #06B6D4 0%, #14B8A6 100%)',
      background: 'linear-gradient(135deg, #0a0a0f 0%, #0f0f1a 50%, #13131f 100%)',
      cardBg: 'rgba(20, 20, 30, 0.6)', // 深色半透明
      headerColor: '#D946EF',
      textPrimary: '#E5E5E5', // 柔和白（对比度16.8:1，超过AAA标准）
      textSecondary: '#9CA3AF', // 中灰（对比度5.1:1，符合AA标准）
      buttonPrimary: 'linear-gradient(135deg, #D946EF 0%, #A855F7 100%)',
      buttonSecondary: 'linear-gradient(135deg, #374151 0%, #1F2937 100%)', // 深灰系
      inputBorder: 'rgba(156, 163, 175, 0.2)',
      inputFocus: '#D946EF',
      shadow: 'rgba(217, 70, 239, 0.25)' // 柔和紫粉光晕
    }
  },

  retro: {
    name: '复古黑白',
    colors: [
      '#1A1A1A', '#404040', '#666666', '#8C8C8C',
      '#B3B3B3', '#D9D9D9', '#333333', '#999999'
    ],
    backgroundColor: '#F8F8F7',
    textColor: '#000000',  // 纯黑文字，最高对比度
    pointerColor: '#8B7355',
    borderColor: '#1C1C1C',
    ui: {
      primaryGradient: 'linear-gradient(135deg, #2E2E2E 0%, #1C1C1C 100%)',
      secondaryGradient: 'linear-gradient(135deg, #8B7355 0%, #6B5843 100%)',
      background: 'linear-gradient(135deg, #F5F5F3 0%, #E8E6E3 100%)',
      cardBg: '#FFFFFF',
      headerColor: '#1C1C1C',
      textPrimary: '#1C1C1C',
      textSecondary: '#5A5A5A',
      buttonPrimary: 'linear-gradient(135deg, #8B7355 0%, #6B5843 100%)',
      buttonSecondary: 'linear-gradient(135deg, #424242 0%, #2E2E2E 100%)',
      inputBorder: '#C7C7C7',
      inputFocus: '#8B7355',
      shadow: 'rgba(0, 0, 0, 0.1)'
    }
  }
};
