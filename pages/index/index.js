Page({
  data: {
    // 设置面板状态
    isCollapsed: false,

    // 参数设置值
    rangeValue: 20,
    maxRange: 100,
    countValue: 10,
    maxCount: 50,
    blankPosition: 'random',
    problemTypeIndex: 2, // 默认选择"混合加减"
    problemTypes: ['纯加法', '纯减法', '混合加减'],
    columnsValue: 3, // 每行显示的题目数量，默认为3
    maxColumns: 5, // 最多每行显示5个题目

    // 生成的题目
    problems: []
  },

  onLoad() {
    // 页面加载时，尝试从缓存读取设置状态
    try {
      const settingsState = wx.getStorageSync('settingsState');
      if (settingsState) {
        this.setData({
          isCollapsed: settingsState.isCollapsed || false,
          columnsValue: settingsState.columnsValue || 3
        });
      }
    } catch (e) {
      console.error('读取设置状态失败', e);
    }
  },

  // 切换设置面板展开/收起状态
  toggleSettings() {
    const newState = !this.data.isCollapsed;
    this.setData({
      isCollapsed: newState
    });

    // 保存状态到缓存
    try {
      wx.setStorageSync('settingsState', {
        isCollapsed: newState,
        columnsValue: this.data.columnsValue
      });
    } catch (e) {
      console.error('保存设置状态失败', e);
    }
  },

  // 数值范围改变
  onRangeChange(e) {
    this.setData({
      rangeValue: e.detail.value
    });
  },

  // 题目数量改变
  onCountChange(e) {
    this.setData({
      countValue: e.detail.value
    });
  },

  // 空白位置改变
  onBlankPositionChange(e) {
    this.setData({
      blankPosition: e.detail.value
    });
  },

  // 题目类型改变
  onProblemTypeChange(e) {
    this.setData({
      problemTypeIndex: parseInt(e.detail.value)
    });
  },

  // 每行题目数量改变
  onColumnsChange(e) {
    this.setData({
      columnsValue: e.detail.value
    });
    
    // 保存状态到缓存
    try {
      wx.setStorageSync('settingsState', {
        isCollapsed: this.data.isCollapsed,
        columnsValue: e.detail.value
      });
    } catch (e) {
      console.error('保存设置状态失败', e);
    }
  },

  // 生成题目
  generateProblems() {
    const { rangeValue, countValue, blankPosition, problemTypeIndex } = this.data;

    // 参数校验
    if (rangeValue < 1 || rangeValue > this.data.maxRange) {
      wx.showToast({
        title: `数值范围需在1-${this.data.maxRange}之间`,
        icon: 'none',
        duration: 2000
      });
      return;
    }

    if (countValue < 1 || countValue > this.data.maxCount) {
      wx.showToast({
        title: `题目数量需在1-${this.data.maxCount}之间`,
        icon: 'none',
        duration: 2000
      });
      return;
    }

    // 生成题目
    const problems = [];
    for (let i = 0; i < countValue; i++) {
      problems.push(this.generateProblem(rangeValue, blankPosition, problemTypeIndex));
    }

    this.setData({
      problems
    });

    // 生成成功提示
    wx.showToast({
      title: `已生成${countValue}道题目`,
      icon: 'success',
      duration: 1500
    });
  },

  // 生成单道题目
  generateProblem(maxValue, blankPosition, problemTypeIndex) {
    // 随机生成两个数字
    let num1 = Math.floor(Math.random() * maxValue) + 1;
    let num2 = Math.floor(Math.random() * maxValue) + 1;

    // 根据题目类型确定运算符
    let operator, result;
    if (problemTypeIndex === 0) { // 纯加法
      operator = '+';
      result = num1 + num2;
    } else if (problemTypeIndex === 1) { // 纯减法
      operator = '-';
      // 确保结果不为负数
      if (num1 < num2) {
        [num1, num2] = [num2, num1];
      }
      result = num1 - num2;
    } else { // 混合加减
      if (Math.random() > 0.5) {
        operator = '+';
        result = num1 + num2;
      } else {
        operator = '-';
        if (num1 < num2) {
          [num1, num2] = [num2, num1];
        }
        result = num1 - num2;
      }
    }

    // 确定空白位置
    let blankPos = blankPosition;
    if (blankPosition === 'random') {
      const positions = ['first', 'second', 'result'];
      blankPos = positions[Math.floor(Math.random() * positions.length)];
    }

    // 生成显示文本，使用正方形空白方格代替括号
    let displayText;
    if (blankPos === 'first') {
      displayText = `▢ ${operator} ${num2} = ${result}`;
    } else if (blankPos === 'second') {
      displayText = `${num1} ${operator} ▢ = ${result}`;
    } else { // result
      displayText = `${num1} ${operator} ${num2} = ▢`;
    }

    return {
      num1,
      num2,
      operator,
      result,
      blankPosition: blankPos,
      displayText
    };
  }
})