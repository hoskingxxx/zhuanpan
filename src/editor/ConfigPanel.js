// 配置面板控制器
export class ConfigPanel {
  constructor(state) {
    this.state = state;
    this.titleInput = document.getElementById('titleInput');
    this.optionsList = document.getElementById('optionsList');
    this.addOptionBtn = document.getElementById('addOptionBtn');
    this.themeSelect = document.getElementById('themeSelect');

    this.init();
  }

  init() {
    // 初始化表单值
    this.titleInput.value = this.state.config.title;
    this.themeSelect.value = this.state.config.theme;

    // 渲染选项列表
    this.renderOptions();

    // 绑定事件
    this.titleInput.addEventListener('input', () => {
      this.state.updateConfig({ title: this.titleInput.value });
    });

    this.themeSelect.addEventListener('change', () => {
      this.state.updateConfig({ theme: this.themeSelect.value });
    });

    this.addOptionBtn.addEventListener('click', () => {
      this.addOption();
    });

    // 订阅状态变化以更新按钮状态
    this.state.subscribe((config) => {
      this.updateAddButtonState(config);
    });

    // 初始化按钮状态
    this.updateAddButtonState(this.state.config);
  }

  // 更新"添加选项"按钮状态
  updateAddButtonState(config) {
    const maxOptions = 12;
    const hasDuplicate = this.hasAnyDuplicate(config.options);

    if (config.options.length >= maxOptions) {
      this.addOptionBtn.disabled = true;
      this.addOptionBtn.title = `最多只能添加${maxOptions}个选项`;
    } else if (hasDuplicate) {
      this.addOptionBtn.disabled = true;
      this.addOptionBtn.title = '存在重复的选项名称，请先修改';
    } else {
      this.addOptionBtn.disabled = false;
      this.addOptionBtn.title = '添加新选项';
    }
  }

  // 检查是否有任何重复
  hasAnyDuplicate(options) {
    const textMap = new Map();
    for (const opt of options) {
      if (!opt.text || opt.text.trim() === '') continue;
      const normalized = opt.text.trim().toLowerCase();
      if (textMap.has(normalized)) {
        return true;
      }
      textMap.set(normalized, true);
    }
    return false;
  }

  // 渲染选项列表
  renderOptions() {
    this.optionsList.innerHTML = '';

    this.state.config.options.forEach((option, index) => {
      const optionItem = this.createOptionElement(option, index);
      this.optionsList.appendChild(optionItem);
    });
  }

  // 检查重复
  checkDuplicate(currentId, text) {
    if (!text || text === '') return false;

    return this.state.config.options.some(opt =>
      opt.id !== currentId && opt.text.trim().toLowerCase() === text.toLowerCase()
    );
  }

  // 创建选项元素
  createOptionElement(option, index) {
    const div = document.createElement('div');
    div.className = 'option-item';
    div.dataset.optionId = option.id; // 保存ID用于追踪

    // 创建输入容器（用于包含输入框和警告提示）
    const inputContainer = document.createElement('div');
    inputContainer.style.flex = '2';
    inputContainer.style.position = 'relative';

    // 文本输入
    const textInput = document.createElement('input');
    textInput.type = 'text';
    textInput.value = option.text;
    // 如果文本为空，显示"选项X"作为placeholder
    textInput.placeholder = option.text === '' ? `选项${index + 1}` : '请输入选项名称';

    // 创建警告提示元素
    const warningHint = document.createElement('div');
    warningHint.className = 'duplicate-warning';
    warningHint.textContent = '⚠️ 选项名称重复';
    warningHint.style.display = 'none';

    textInput.addEventListener('input', () => {
      const newValue = textInput.value.trim();

      // 检测重复
      const isDuplicate = this.checkDuplicate(option.id, newValue);

      if (isDuplicate && newValue !== '') {
        // 显示警告
        textInput.classList.add('input-duplicate');
        warningHint.style.display = 'block';
      } else {
        // 移除警告
        textInput.classList.remove('input-duplicate');
        warningHint.style.display = 'none';
      }

      // 直接更新，允许空值（会在测试/导出时验证）
      this.updateOptionById(option.id, { text: newValue });
    });

    // 检查初始状态是否重复
    if (option.text && this.checkDuplicate(option.id, option.text)) {
      textInput.classList.add('input-duplicate');
      warningHint.style.display = 'block';
    }

    inputContainer.appendChild(textInput);
    inputContainer.appendChild(warningHint);
    div.appendChild(inputContainer);

    // 权重输入
    const weightInput = document.createElement('input');
    weightInput.type = 'number';
    weightInput.value = option.weight;
    weightInput.min = '1';
    weightInput.placeholder = '权重';
    weightInput.addEventListener('input', () => {
      const weight = parseInt(weightInput.value) || 1;
      this.updateOptionById(option.id, { weight: Math.max(1, weight) });
    });

    // 删除按钮
    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = '删除';
    deleteBtn.addEventListener('click', () => {
      this.removeOptionById(option.id);
    });

    div.appendChild(weightInput);
    div.appendChild(deleteBtn);

    return div;
  }

  // 添加选项
  addOption() {
    const maxOptions = 12;
    if (this.state.config.options.length >= maxOptions) {
      alert(`最多只能添加${maxOptions}个选项`);
      return;
    }

    // 检查是否有重复
    if (this.hasAnyDuplicate(this.state.config.options)) {
      alert('存在重复的选项名称，请先修改后再添加新选项');
      return;
    }

    const newOption = {
      id: Date.now().toString(),
      text: '', // 空文本，使用placeholder显示
      weight: 1
    };

    const newOptions = [...this.state.config.options, newOption];
    this.state.updateConfig({ options: newOptions });
    this.renderOptions();

    // 滚动到列表底部
    setTimeout(() => {
      this.optionsList.scrollTop = this.optionsList.scrollHeight;
    }, 0);
  }

  // 通过ID更新选项
  updateOptionById(id, updates) {
    const newOptions = this.state.config.options.map(opt =>
      opt.id === id ? { ...opt, ...updates } : opt
    );
    this.state.updateConfig({ options: newOptions });
  }

  // 通过ID删除选项
  removeOptionById(id) {
    if (this.state.config.options.length <= 2) {
      alert('至少需要保留2个选项');
      return;
    }

    const newOptions = this.state.config.options.filter(opt => opt.id !== id);
    this.state.updateConfig({ options: newOptions });
    this.renderOptions();
  }
}
