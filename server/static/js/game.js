/**
 * 三年级打字比赛系统 - 游戏逻辑
 * 保留完整键盘布局设计
 */

// 完整键盘布局定义（与原始 demo 一致）
const keyboardLayout = [
  [
    { key: '`', shift: '~' }, { key: '1', shift: '!' }, { key: '2', shift: '@' },
    { key: '3', shift: '#' }, { key: '4', shift: '$' }, { key: '5', shift: '%' },
    { key: '6', shift: '^' }, { key: '7', shift: '&' }, { key: '8', shift: '*' },
    { key: '9', shift: '(' }, { key: '0', shift: ')' }, { key: '-', shift: '_' },
    { key: '=', shift: '+' }, { key: 'Backspace', label: 'backspace', class: 'backspace' }
  ],
  [
    { key: 'Tab', label: 'tab', class: 'tab' },
    { key: 'q' }, { key: 'w' }, { key: 'e' }, { key: 'r' }, { key: 't' },
    { key: 'y' }, { key: 'u' }, { key: 'i' }, { key: 'o' }, { key: 'p' },
    { key: '[', shift: '{' }, { key: ']', shift: '}' }, { key: '\\', shift: '|' }
  ],
  [
    { key: 'CapsLock', label: 'caps', class: 'caps' },
    { key: 'a' }, { key: 's' }, { key: 'd' }, { key: 'f' }, { key: 'g' },
    { key: 'h' }, { key: 'j' }, { key: 'k' }, { key: 'l' },
    { key: ';', shift: ':' }, { key: "'", shift: '"' },
    { key: 'Enter', label: 'enter', class: 'enter' }
  ],
  [
    { key: 'Shift', label: 'shift', class: 'shift-left' },
    { key: 'z' }, { key: 'x' }, { key: 'c' }, { key: 'v' }, { key: 'b' },
    { key: 'n' }, { key: 'm' },
    { key: ',', shift: '<' }, { key: '.', shift: '>' }, { key: '/', shift: '?' },
    { key: 'Shift', label: 'shift', class: 'shift-right' }
  ],
  [
    { key: ' ', label: '', class: 'space' }
  ]
];

// 游戏状态
let gameState = {
  chars: '',           // 题目字符
  currentIndex: 0,     // 当前位置
  correctCount: 0,     // 正确次数
  wrongCount: 0,       // 错误次数
  startTime: null,     // 开始时间
  endTime: null,       // 结束时间
  timerInterval: null, // 计时器
  isRunning: false,    // 是否进行中
  isFinished: false,   // 是否完成
  lastSubmit: null,    // 最近一次提交数据
  retryCount: 0,       // 重试次数
  roundId: 0           // 当前局标识（用于避免异步覆盖）
};

// 排行榜刷新间隔（毫秒）
const LEADERBOARD_REFRESH_INTERVAL = 10000;
let leaderboardInterval = null;

// 计时器显示状态
let timerVisible = false;

// 当前局唯一标识，用于避免异步回调覆盖新一局的 UI
let roundIdSeed = 0;

const BEST_ENCOURAGEMENTS = [
  '太棒了！新纪录到手！',
  '实力拉满！继续保持！',
  '今天状态爆棚！再接再厉！'
];
const TRY_AGAIN_ENCOURAGEMENTS = [
  '已经很接近啦，再冲一次！',
  '发挥不错，继续加油！',
  '稳稳进步中，再试一局！'
];

// DOM 元素
const elements = {
  keyboard: document.getElementById('keyboard'),
  practiceText: document.getElementById('practiceText'),
  hintKey: document.getElementById('hintKey'),
  timer: document.getElementById('timer'),
  timerToggle: document.getElementById('timerToggle'),
  timerValue: document.getElementById('timerValue'),
  timerHidden: document.getElementById('timerHidden'),
  eyeIcon: document.getElementById('eyeIcon'),
  correctCount: document.getElementById('correctCount'),
  wrongCount: document.getElementById('wrongCount'),
  accuracy: document.getElementById('accuracy'),
  progressBar: document.getElementById('progressBar'),
  progressText: document.getElementById('progressText'),
  resultModal: document.getElementById('resultModal'),
  resultTitle: document.getElementById('resultTitle'),
  resultTime: document.getElementById('resultTime'),
  resultInfo: document.getElementById('resultInfo'),
  btnPlayAgain: document.getElementById('btnPlayAgain'),
  btnRetrySubmit: document.getElementById('btnRetrySubmit'),
  leaderboardContent: document.getElementById('leaderboardContent'),
  totalPlayers: document.getElementById('totalPlayers'),
  refreshHint: document.getElementById('refreshHint')
};

/**
 * 初始化完整键盘（与原始 demo 一致）
 */
function initKeyboard() {
  elements.keyboard.innerHTML = '';

  keyboardLayout.forEach(row => {
    const rowDiv = document.createElement('div');
    rowDiv.className = 'row';

    row.forEach(keyData => {
      const keyDiv = document.createElement('div');
      keyDiv.className = 'key';

      if (keyData.class) {
        keyDiv.classList.add(keyData.class);
      }

      // 数据属性用于查找
      keyDiv.dataset.key = keyData.key.toLowerCase();

      // 显示内容
      if (keyData.shift) {
        keyDiv.innerHTML = `<span class="top">${keyData.shift}</span>${keyData.key}`;
      } else if (keyData.label !== undefined) {
        keyDiv.textContent = keyData.label;
      } else {
        keyDiv.textContent = keyData.key.toUpperCase();
      }

      rowDiv.appendChild(keyDiv);
    });

    elements.keyboard.appendChild(rowDiv);
  });
}

/**
 * 渲染练习文本
 */
function renderPracticeText() {
  elements.practiceText.innerHTML = '';

  gameState.chars.split('').forEach((char, index) => {
    const span = document.createElement('span');
    span.className = 'char';
    if (char === ' ') {
      span.textContent = '空';
      span.classList.add('space');
    } else {
      span.textContent = char;
    }

    if (index < gameState.currentIndex) {
      span.classList.add('done');
    } else if (index === gameState.currentIndex) {
      span.classList.add('current');
    } else {
      span.classList.add('pending');
    }

    elements.practiceText.appendChild(span);
  });
}

/**
 * 更新键盘高亮
 */
function updateKeyboardHighlight(targetKey) {
  // 移除所有高亮
  document.querySelectorAll('.key.highlight').forEach(el => {
    el.classList.remove('highlight');
  });

  // 添加新高亮
  const keyEl = document.querySelector(`.key[data-key="${targetKey.toLowerCase()}"]`);
  if (keyEl) {
    keyEl.classList.add('highlight');
  }

  // 更新提示
  elements.hintKey.textContent = targetKey === ' ' ? '空格' : targetKey.toUpperCase();
  if (elements.hintKey) {
    elements.hintKey.classList.toggle('is-wide', targetKey === ' ');
  }
}

/**
 * 显示按键反馈
 */
function showKeyFeedback(key, isCorrect) {
  const keyEl = document.querySelector(`.key[data-key="${key.toLowerCase()}"]`);
  if (!keyEl) return;

  const className = isCorrect ? 'pressed' : 'error';
  keyEl.classList.add(className);

  setTimeout(() => {
    keyEl.classList.remove(className);
  }, 150);
}

/**
 * 显示字符错误反馈
 */
function showCharError() {
  const charEl = elements.practiceText.children[gameState.currentIndex];
  if (charEl) {
    charEl.classList.add('error');
    setTimeout(() => {
      charEl.classList.remove('error');
    }, 300);
  }

  // 添加输入区域抖动效果
  const practiceArea = document.querySelector('.practice-area');
  if (practiceArea) {
    practiceArea.classList.add('shake');
    setTimeout(() => {
      practiceArea.classList.remove('shake');
    }, 500);
  }
}

/**
 * 更新进度条
 */
function updateProgress() {
  const total = gameState.chars.length;
  const current = gameState.currentIndex;
  const percent = (current / total) * 100;

  elements.progressBar.style.width = percent + '%';
  elements.progressText.textContent = `${current} / ${total}`;
}

/**
 * 更新统计显示
 */
function updateStats() {
  elements.correctCount.textContent = gameState.correctCount;
  elements.wrongCount.textContent = gameState.wrongCount;

  const total = gameState.correctCount + gameState.wrongCount;
  const accuracy = total > 0 ? Math.round((gameState.correctCount / total) * 100) : 100;
  elements.accuracy.textContent = accuracy + '%';

  // 更新进度条
  updateProgress();
}

/**
 * 开始计时
 */
function startTimer() {
  gameState.startTime = Date.now();
  gameState.timerInterval = setInterval(() => {
    const elapsed = (Date.now() - gameState.startTime) / 1000;
    elements.timer.textContent = elapsed.toFixed(1);
  }, 100);
}

/**
 * 停止计时
 */
function stopTimer() {
  if (gameState.timerInterval) {
    clearInterval(gameState.timerInterval);
    gameState.timerInterval = null;
  }
  gameState.endTime = Date.now();
}

/**
 * 获取题目
 */
async function fetchQuestion() {
  try {
    const response = await fetch('/api/question');
    const data = await response.json();
    return data.chars;
  } catch (error) {
    console.error('获取题目失败:', error);
    // 本地生成备用
    const practiceKeys = 'ASDFGHJKL ';
    const otherKeys = 'QWERTYUIOPZXCVBNM';
    let chars = '';
    for (let i = 0; i < 50; i += 1) {
      const pool = Math.random() < 0.9 ? practiceKeys : otherKeys;
      chars += pool[Math.floor(Math.random() * pool.length)];
    }
    return chars;
  }
}

/**
 * 提交成绩
 */
async function submitScore(time, accuracy) {
  try {
    const response = await fetch('/api/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ time, accuracy })
    });
    return await response.json();
  } catch (error) {
    console.error('提交成绩失败:', error);
    return { success: false, message: '提交失败，请重试' };
  }
}

/**
 * 加载排行榜
 */
async function loadLeaderboard() {
  try {
    const className = window.CLASS_NAME || '三1班';
    const response = await fetch('/api/rank/' + encodeURIComponent(className) + '?limit=20');
    const data = await response.json();

    if (!data.success) {
      elements.leaderboardContent.innerHTML = '<div class="empty-hint">暂无数据</div>';
      return;
    }

    if (data.students.length === 0) {
      elements.leaderboardContent.innerHTML = '<div class="empty-hint">暂无成绩，快来争做第一名！</div>';
      elements.totalPlayers.textContent = '共 0 人参赛';
      return;
    }

    const currentStudent = window.STUDENT_NAME || '';

    let html = '<ul class="rank-list">';
    data.students.forEach((student, index) => {
      const rank = index + 1;
      let rankIcon = `<span class="rank-badge">${rank}</span>`;
      if (rank === 1) rankIcon = '<span class="medal medal-gold" aria-label="第1名"></span>';
      else if (rank === 2) rankIcon = '<span class="medal medal-silver" aria-label="第2名"></span>';
      else if (rank === 3) rankIcon = '<span class="medal medal-bronze" aria-label="第3名"></span>';

      const isMe = student.name === currentStudent;
      const meClass = isMe ? 'is-me' : '';
      const rankClass = rank <= 3 ? `rank-${rank}` : '';
      const accuracy = student.best_accuracy !== null ? student.best_accuracy : 100;

      html += `
        <li class="rank-item ${meClass} ${rankClass}">
          <span class="rank-pos">${rankIcon}</span>
          <span class="rank-name">${escapeHtml(student.name)}${isMe ? ' (我)' : ''}</span>
          <span class="rank-stats">
            <span class="rank-time">${student.best_time.toFixed(1)}s</span>
            <span class="rank-accuracy">${accuracy}%</span>
          </span>
        </li>
      `;
    });
    html += '</ul>';

    elements.leaderboardContent.innerHTML = html;
    elements.totalPlayers.textContent = `共 ${data.total} 人参赛`;

  } catch (error) {
    console.error('加载排行榜失败:', error);
    elements.leaderboardContent.innerHTML = '<div class="empty-hint">加载失败</div>';
  }
}

/**
 * HTML 转义
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * 显示结果弹窗
 */
function showResult(time, submitResult) {
  renderResult(time, submitResult);
  elements.resultModal.classList.add('show');
}

/**
 * 渲染结果弹窗内容（不强制显示/隐藏）
 */
function renderResult(time, submitResult) {
  const timeText = time.toFixed(1);
  elements.resultTime.innerHTML = `${timeText}<small>秒</small>`;

  // 获取结果弹窗内容元素
  const modalContent = elements.resultModal.querySelector('.result-modal');

  // 提交中：先展示用时，避免网络/数据库繁忙导致弹窗迟迟不出现
  if (submitResult == null) {
    elements.resultInfo.innerHTML = '<p>成绩保存中，请稍候…</p>';

    if (modalContent) {
      modalContent.classList.remove('new-record');
      modalContent.classList.remove('show-retry');
    }

    if (elements.btnRetrySubmit) {
      elements.btnRetrySubmit.disabled = true;
      elements.btnRetrySubmit.textContent = '提交中...';
    }

    return;
  }

  if (submitResult.success) {
    let info = '';
    if (submitResult.is_best) {
      const encourage = BEST_ENCOURAGEMENTS[Math.floor(Math.random() * BEST_ENCOURAGEMENTS.length)];
      info += `<p class="best">恭喜！刷新个人最佳记录！</p>`;
      info += `<p class="encourage">${encourage}</p>`;
      // 添加新纪录样式
      if (modalContent) {
        modalContent.classList.add('new-record');
      }
      // 触发彩带效果
      triggerConfetti();
    } else {
      const encourage = TRY_AGAIN_ENCOURAGEMENTS[Math.floor(Math.random() * TRY_AGAIN_ENCOURAGEMENTS.length)];
      info += `<p>个人最佳: ${submitResult.best_time.toFixed(1)}秒</p>`;
      info += `<p class="encourage encourage-soft">${encourage}</p>`;
      if (modalContent) {
        modalContent.classList.remove('new-record');
      }
    }
    info += `<p>班级排名: <span class="rank">第 ${submitResult.rank} 名</span> / 共 ${submitResult.total} 人</p>`;
    elements.resultInfo.innerHTML = info;
    // 重置重试计数
    gameState.retryCount = 0;
  } else {
    // 提交失败，显示友好的错误提示
    let errorInfo = '<p class="error-title">😢 成绩提交失败</p>';
    errorInfo += `<p class="error-message">${submitResult.message || '网络连接出现问题'}</p>`;

    if (gameState.retryCount > 0) {
      errorInfo += `<p class="retry-hint">已重试 ${gameState.retryCount} 次</p>`;
    }

    errorInfo += '<p class="retry-instruction">💡 请点击"重新提交"按钮保存成绩，<br>或点击"再来一局"重新挑战</p>';

    elements.resultInfo.innerHTML = errorInfo;
    if (modalContent) {
      modalContent.classList.remove('new-record');
    }
  }

  if (modalContent) {
    modalContent.classList.toggle('show-retry', !submitResult.success);
  }

  if (elements.btnRetrySubmit) {
    elements.btnRetrySubmit.disabled = false;
    elements.btnRetrySubmit.textContent = '重新提交';
  }
}

/**
 * 触发彩带特效
 */
function triggerConfetti() {
  // 创建彩带容器
  let container = document.querySelector('.confetti-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'confetti-container';
    document.body.appendChild(container);
  }

  container.innerHTML = '';

  // 彩带颜色
  const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'];

  // 创建彩带
  for (let i = 0; i < 50; i++) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti';
    confetti.style.left = Math.random() * 100 + '%';
    confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.animationDelay = Math.random() * 2 + 's';
    confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';

    // 随机形状
    if (Math.random() > 0.5) {
      confetti.style.borderRadius = '50%';
    }

    container.appendChild(confetti);
  }

  // 4秒后清理
  setTimeout(() => {
    container.innerHTML = '';
  }, 4000);
}

/**
 * 隐藏结果弹窗
 */
function hideResult() {
  elements.resultModal.classList.remove('show');
}

/**
 * 游戏完成
 */
async function gameFinished() {
  stopTimer();
  gameState.isRunning = false;
  gameState.isFinished = true;

  const finishedRoundId = gameState.roundId;

  const time = (gameState.endTime - gameState.startTime) / 1000;

  // 计算正确率
  const total = gameState.correctCount + gameState.wrongCount;
  const accuracy = total > 0 ? Math.round((gameState.correctCount / total) * 100) : 100;

  // 提交成绩（包含正确率）
  gameState.lastSubmit = { time, accuracy };

  // 立即显示用时弹窗（先显示“保存中”），避免接口等待导致无弹窗
  showResult(time, null);

  const result = await submitScore(time, accuracy);

  // 如果用户已经开始新一局，则不再更新旧局弹窗
  if (gameState.roundId !== finishedRoundId) {
    loadLeaderboard();
    return;
  }

  // 更新弹窗内容（不强制重新打开，避免用户关闭后又弹出）
  renderResult(time, result);

  // 刷新排行榜（不阻塞弹窗展示）
  loadLeaderboard();
}

/**
 * 重新提交成绩
 */
async function retrySubmit() {
  if (!gameState.lastSubmit) return;

  if (elements.btnRetrySubmit) {
    elements.btnRetrySubmit.disabled = true;
    elements.btnRetrySubmit.textContent = '提交中...';
  }

  // 增加重试计数
  gameState.retryCount++;

  const { time, accuracy } = gameState.lastSubmit;
  const result = await submitScore(time, accuracy);

  if (result.success) {
    await loadLeaderboard();
  }

  showResult(time, result);
}

/**
 * 处理按键
 */
function handleKeyPress(e) {
  // 忽略功能键组合
  if (e.ctrlKey || e.metaKey || e.altKey) return;

  // 已完成则忽略
  if (gameState.isFinished) return;

  const key = (e.key === 'Spacebar' || e.key === 'Space') ? ' ' : e.key;
  const isSpace = key === ' ';
  const isLetter = key.length === 1 && /[a-zA-Z]/.test(key);

  // 处理字母键和空格键
  if (isLetter || isSpace) {
    e.preventDefault();

    const pressedKey = isSpace ? ' ' : key.toUpperCase();
    const expectedKey = gameState.chars[gameState.currentIndex];

    // 第一次按键开始计时
    if (!gameState.isRunning) {
      gameState.isRunning = true;
      startTimer();
    }

    if (pressedKey === expectedKey) {
      // 正确
      gameState.correctCount++;
      showKeyFeedback(key, true);

      gameState.currentIndex++;
      renderPracticeText();
      updateStats();

      if (gameState.currentIndex < gameState.chars.length) {
        // 继续下一个
        updateKeyboardHighlight(gameState.chars[gameState.currentIndex]);
      } else {
        // 完成
        gameFinished().catch((error) => {
          console.error('游戏完成处理失败:', error);
        });
      }
    } else {
      // 错误
      gameState.wrongCount++;
      showKeyFeedback(key, false);
      showCharError();
      updateStats();
    }
  }

  // 处理退格键 - 允许删除重新输入
  if (key === 'Backspace' && gameState.currentIndex > 0 && gameState.isRunning) {
    e.preventDefault();
    gameState.currentIndex--;
    renderPracticeText();
    updateKeyboardHighlight(gameState.chars[gameState.currentIndex]);
    updateStats();
  }
}

/**
 * 开始新游戏
 */
async function startNewGame() {
  roundIdSeed += 1;
  // 重置状态
  gameState = {
    chars: '',
    currentIndex: 0,
    correctCount: 0,
    wrongCount: 0,
    startTime: null,
    endTime: null,
    timerInterval: null,
    isRunning: false,
    isFinished: false,
    lastSubmit: null,
    retryCount: 0,
    roundId: roundIdSeed
  };

  // 重置显示
  elements.timer.textContent = '0.0';
  elements.progressBar.style.width = '0%';
  hideResult();

  // 获取新题目
  gameState.chars = await fetchQuestion();

  // 渲染界面
  renderPracticeText();
  updateKeyboardHighlight(gameState.chars[0]);
  updateStats();
}

/**
 * 开始排行榜自动刷新
 */
function startLeaderboardRefresh() {
  // 首次加载
  loadLeaderboard();

  // 定时刷新
  leaderboardInterval = setInterval(() => {
    loadLeaderboard();
    // 闪烁刷新提示
    if (elements.refreshHint) {
      elements.refreshHint.classList.add('flash');
      setTimeout(() => {
        elements.refreshHint.classList.remove('flash');
      }, 500);
    }
  }, LEADERBOARD_REFRESH_INTERVAL);
}

/**
 * 停止排行榜刷新
 */
function stopLeaderboardRefresh() {
  if (leaderboardInterval) {
    clearInterval(leaderboardInterval);
    leaderboardInterval = null;
  }
}

/**
 * 切换计时器显示/隐藏
 */
function toggleTimerVisibility() {
  timerVisible = !timerVisible;

  if (timerVisible) {
    // 显示计时器
    elements.timerValue.classList.remove('hidden');
    elements.timerHidden.classList.add('hidden');
  } else {
    // 隐藏计时器
    elements.timerValue.classList.add('hidden');
    elements.timerHidden.classList.remove('hidden');
  }

  if (elements.eyeIcon) {
    elements.eyeIcon.classList.toggle('is-hidden', !timerVisible);
  }
}

/**
 * 初始化
 */
async function init() {
  // 初始化完整键盘
  initKeyboard();

  // 开始新游戏
  await startNewGame();

  // 绑定事件
  document.addEventListener('keydown', handleKeyPress);

  // 再来一局按钮
  elements.btnPlayAgain.addEventListener('click', startNewGame);

  // 重新提交按钮
  if (elements.btnRetrySubmit) {
    elements.btnRetrySubmit.addEventListener('click', retrySubmit);
  }

  // 点击弹窗外部关闭
  elements.resultModal.addEventListener('click', (e) => {
    if (e.target === elements.resultModal) {
      hideResult();
    }
  });

  // 计时器显示切换
  if (elements.timerToggle) {
    elements.timerToggle.addEventListener('click', toggleTimerVisibility);
  }

  // 开始排行榜刷新
  startLeaderboardRefresh();
}

// 启动
init();
