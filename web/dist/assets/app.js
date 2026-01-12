(() => {
  if (!window.Vue || !window.VueRouter) {
    console.error('Vue or VueRouter not loaded');
    return;
  }

  const { createApp } = window.Vue;
  const { createRouter, createWebHistory } = window.VueRouter;

  const DEFAULT_CLASSES = ['三1班', '三2班', '三3班', '三4班', '三5班', '三6班'];

  const loadScript = (src) => new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-src="${src}"]`);
    if (existing) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.dataset.src = src;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.body.appendChild(script);
  });

  const fetchClasses = async () => {
    try {
      const response = await fetch('/api/classes');
      if (!response.ok) {
        return DEFAULT_CLASSES;
      }
      const data = await response.json();
      if (data.success && Array.isArray(data.classes)) {
        return data.classes;
      }
    } catch (error) {
      console.error('加载班级列表失败:', error);
    }
    return DEFAULT_CLASSES;
  };

  const Home = {
    template: `
      <div class="login-page">
        <img src="/images/school-logo.png" alt="学校Logo" class="corner-logo" />
        <div class="admin-btn-corner">
          <button type="button" class="btn btn-admin" id="adminButton">
            <span class="btn-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                <rect x="5" y="10" width="14" height="10" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>
            </span>
            管理后台
          </button>
        </div>

        <div class="login-card">
          <span class="logo-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <rect x="2.5" y="6" width="19" height="12" rx="2.5" />
              <path d="M6 10h.01M9 10h.01M12 10h.01M15 10h.01M18 10h.01" />
              <path d="M6 13h.01M9 13h.01M12 13h.01M15 13h.01M18 13h.01" />
              <path d="M7 16h10" />
            </svg>
          </span>
          <h1>打字比赛</h1>
          <p class="subtitle">滨海小学</p>

          <form action="/login" method="POST" id="loginForm">
            <div class="form-group">
              <label for="class_name">选择班级</label>
              <select name="class_name" id="class_name" required>
                <option value="">请选择班级...</option>
                <option v-for="cls in classes" :key="cls" :value="cls">{{ cls }}</option>
              </select>
            </div>

            <div class="form-group">
              <label for="student_name">输入姓名</label>
              <input
                type="text"
                name="student_name"
                id="student_name"
                placeholder="请输入你的姓名"
                required
                maxlength="20"
                autocomplete="off"
              />
            </div>

            <button type="submit" class="btn btn-primary btn-start">
              <span class="btn-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true" focusable="false">
                  <path d="M8 6.5v11l10-5.5-10-5.5z" />
                </svg>
              </span>
              开始比赛
            </button>
          </form>
        </div>

        <div class="modal-overlay" id="passwordModal">
          <div class="modal password-modal">
            <div class="modal-header">
              <h2>
                <span class="heading-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                    <rect x="5" y="10" width="14" height="10" rx="2" />
                    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                  </svg>
                </span>
                管理后台验证
              </h2>
            </div>
            <div class="modal-body">
              <p class="modal-hint">请输入管理员密码</p>
              <input
                type="password"
                id="adminPassword"
                class="password-input"
                placeholder="请输入密码"
                maxlength="10"
                autocomplete="off"
              />
              <p class="error-msg" id="passwordError"></p>
            </div>
            <div class="modal-footer">
              <button class="btn btn-secondary" id="passwordCancel">取消</button>
              <button class="btn btn-primary" id="passwordConfirm">确认</button>
            </div>
          </div>
        </div>
      </div>
    `,
    data() {
      return {
        classes: []
      };
    },
    async mounted() {
      document.title = '打字比赛 - 登录';
      this.classes = await fetchClasses();
      await loadScript('/js/login.js');
    }
  };

  const Play = {
    template: `
      <div class="play-page">
        <div class="header">
          <img src="/images/school-logo.png" alt="学校Logo" class="corner-logo" />
          <div class="header-content">
            <h1>
              <span class="heading-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                  <rect x="2.5" y="6" width="19" height="12" rx="2.5" />
                  <path d="M6 10h.01M9 10h.01M12 10h.01M15 10h.01M18 10h.01" />
                  <path d="M6 13h.01M9 13h.01M12 13h.01M15 13h.01M18 13h.01" />
                  <path d="M7 16h10" />
                </svg>
              </span>
              打字比赛
            </h1>
            <div class="header-user">
              <span class="badge">{{ className }}</span>
              <span class="name">{{ studentName }}</span>
              <a href="/logout" class="btn btn-secondary btn-sm">退出</a>
            </div>
          </div>
        </div>

        <div class="play-layout">
          <div class="game-area">
            <div class="container">
              <div class="hint-area">
                <div class="hint-centered">
                  请输入按键 <span class="hint-key" id="hintKey">-</span>
                </div>
              </div>

              <div class="progress-area">
                <div class="progress-bar-container">
                  <div class="progress-bar" id="progressBar"></div>
                  <div class="progress-text" id="progressText">0 / 50</div>
                </div>
              </div>

              <div class="practice-area">
                <div class="practice-text" id="practiceText"></div>
              </div>

              <div class="keyboard-area">
                <div class="keyboard" id="keyboard"></div>
              </div>

              <div class="stats-area">
                <div class="stat-item">
                  <div class="label">正确</div>
                  <div class="value success" id="correctCount">0</div>
                </div>
                <div class="stat-item">
                  <div class="label">错误</div>
                  <div class="value error" id="wrongCount">0</div>
                </div>
                <div class="stat-item">
                  <div class="label">准确率</div>
                  <div class="value" id="accuracy">100%</div>
                </div>
                <div class="stat-item stat-timer">
                  <div class="label">
                    用时
                    <button class="timer-toggle" id="timerToggle" title="显示/隐藏时间">
                      <span class="eye-icon is-hidden" id="eyeIcon" aria-hidden="true">
                        <svg class="eye-open" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                          <path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                        <svg class="eye-off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                          <path d="M3 3l18 18" />
                          <path d="M10.6 10.6a2.8 2.8 0 0 0 3.8 3.8" />
                          <path d="M6.2 6.2C3.9 7.6 2 10 2 12s4 6 10 6c2.1 0 4-.5 5.6-1.4" />
                          <path d="M9.1 4.4A10.8 10.8 0 0 1 12 4c6 0 10 6 10 8 0 1-1.1 3-3.2 4.7" />
                        </svg>
                      </span>
                    </button>
                  </div>
                  <div class="value timer-value hidden" id="timerValue">
                    <span id="timer">0.0</span><small>秒</small>
                  </div>
                  <div class="value timer-hidden" id="timerHidden">***</div>
                </div>
              </div>
            </div>
          </div>

          <div class="leaderboard-panel" id="leaderboardPanel">
            <div class="leaderboard-header">
              <h3>
                <span class="heading-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                    <path d="M7 4h10v3a5 5 0 0 1-10 0V4z" />
                    <path d="M5 5H3v2a4 4 0 0 0 4 4" />
                    <path d="M19 5h2v2a4 4 0 0 1-4 4" />
                    <path d="M8 20h8" />
                    <path d="M10 16h4v4h-4z" />
                  </svg>
                </span>
                {{ className }} 排行榜
              </h3>
              <span class="refresh-hint" id="refreshHint">实时更新</span>
            </div>
            <div class="leaderboard-content" id="leaderboardContent"></div>
            <div class="leaderboard-footer">
              <span id="totalPlayers">共 0 人参赛</span>
            </div>
          </div>
        </div>

        <div class="modal-overlay" id="resultModal">
          <div class="modal result-modal">
            <span class="result-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                <path d="M12 3l2.2 4.7 5.3.8-3.8 3.6.9 5.2-4.6-2.4-4.6 2.4.9-5.2-3.8-3.6 5.3-.8L12 3z" />
              </svg>
            </span>
            <h2 id="resultTitle">完成！</h2>
            <div class="result-time" id="resultTime">0.0<small>秒</small></div>
            <div class="result-info" id="resultInfo"></div>
            <div class="btn-group">
              <button class="btn btn-secondary btn-lg btn-retry" id="btnRetrySubmit" type="button">
                重新提交
              </button>
              <button class="btn btn-primary btn-lg" id="btnPlayAgain">
                <span class="btn-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                    <path d="M20 12a8 8 0 1 1-2.3-5.7" />
                    <path d="M20 4v6h-6" />
                  </svg>
                </span>
                再来一局
              </button>
            </div>
          </div>
        </div>
      </div>
    `,
    data() {
      return {
        className: '',
        studentName: ''
      };
    },
    async mounted() {
      document.title = '打字比赛';
      try {
        const response = await fetch('/api/session');
        if (!response.ok) {
          window.location.href = '/';
          return;
        }
        const data = await response.json();
        this.className = data.class_name || '';
        this.studentName = data.student_name || '';
        window.CLASS_NAME = this.className;
        window.STUDENT_NAME = this.studentName;
      } catch (error) {
        window.location.href = '/';
        return;
      }

      await loadScript('/js/game.js');
    }
  };

  const Rank = {
    template: `
      <div class="rank-page">
        <div class="header">
          <img src="/images/school-logo.png" alt="学校Logo" class="corner-logo" />
          <div class="header-content">
            <h1>
              <span class="heading-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                  <path d="M7 4h10v3a5 5 0 0 1-10 0V4z" />
                  <path d="M5 5H3v2a4 4 0 0 0 4 4" />
                  <path d="M19 5h2v2a4 4 0 0 1-4 4" />
                  <path d="M8 20h8" />
                  <path d="M10 16h4v4h-4z" />
                </svg>
              </span>
              排行榜
            </h1>
            <div class="class-selector">
              <label for="classSelect">选择班级：</label>
              <select id="classSelect" v-model="className">
                <option v-for="cls in classes" :key="cls" :value="cls">{{ cls }}</option>
              </select>
            </div>
            <div>
              <a href="/" class="btn btn-primary">
                <span class="btn-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true" focusable="false">
                    <path d="M8 6.5v11l10-5.5-10-5.5z" />
                  </svg>
                </span>
                开始比赛
              </a>
            </div>
          </div>
        </div>

        <div class="container">
          <div class="card">
            <h2 style="margin-bottom: 24px; color: #374151; font-family: 'Baloo 2', sans-serif; font-weight: 700;">
              {{ className }} - 前20名
            </h2>

            <table class="rank-table" id="rankTable">
              <thead>
                <tr>
                  <th>排名</th>
                  <th>姓名</th>
                  <th>最佳成绩</th>
                  <th>正确率</th>
                  <th>尝试次数</th>
                </tr>
              </thead>
              <tbody id="rankBody"></tbody>
            </table>

            <div class="empty-state" id="emptyState" style="display: none;">
              <div class="icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                  <path d="M4 19h16" />
                  <path d="M6 17V9" />
                  <path d="M12 17V5" />
                  <path d="M18 17v-7" />
                </svg>
              </div>
              <p>暂无成绩数据</p>
              <p style="margin-top: 8px; font-size: 14px; color: #9CA3AF;">快来成为第一个完成比赛的同学吧！</p>
            </div>
          </div>
        </div>
      </div>
    `,
    data() {
      return {
        classes: [],
        className: ''
      };
    },
    async mounted() {
      document.title = '排行榜';
      this.classes = await fetchClasses();

      const rawName = this.$route.params.className || '';
      const decoded = decodeURIComponent(String(rawName));
      const fallback = this.classes[0] || '';
      const validName = this.classes.includes(decoded) ? decoded : fallback;

      if (!validName) {
        return;
      }

      if (decoded !== validName) {
        window.location.href = `/rank/${encodeURIComponent(validName)}`;
        return;
      }

      this.className = validName;
      window.CURRENT_CLASS = validName;
      await loadScript('/js/rank.js');
    }
  };

  const RankRedirect = {
    template: '<div></div>',
    async mounted() {
      const classes = await fetchClasses();
      if (classes.length > 0) {
        window.location.href = `/rank/${encodeURIComponent(classes[0])}`;
        return;
      }
      window.location.href = '/';
    }
  };

  const Admin = {
    template: `
      <div class="admin-page">
        <div class="header">
          <img src="/images/school-logo.png" alt="学校Logo" class="corner-logo" />
          <div class="header-content">
            <h1>
              <span class="heading-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                  <rect x="5" y="10" width="14" height="10" rx="2" />
                  <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                </svg>
              </span>
              后台管理
            </h1>
          </div>
          <div>
            <a href="/" class="btn btn-secondary">
              <span class="btn-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                  <path d="M3 11.5 12 4l9 7.5" />
                  <path d="M5 10.5V20h14v-9.5" />
                </svg>
              </span>
              返回首页
            </a>
          </div>
        </div>

        <div class="container">
          <div class="stats-cards" id="statsCards"></div>

          <div class="card" style="margin-bottom: 24px;">
            <h2 style="margin-bottom: 20px; color: #374151; font-family: 'Baloo 2', sans-serif; font-weight: 700; display: inline-flex; align-items: center; gap: 8px;">
              <span class="heading-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                  <circle cx="12" cy="12" r="3.5" />
                  <path d="M19.4 15a1.8 1.8 0 0 0 .36 2l-1.4 2.4a1.8 1.8 0 0 0-2.2.8l-1.2-.7a1.8 1.8 0 0 0-2.2 0l-1.2.7a1.8 1.8 0 0 0-2.2-.8L4.2 17a1.8 1.8 0 0 0 .36-2l-.7-1.2a1.8 1.8 0 0 0 0-2.4l.7-1.2a1.8 1.8 0 0 0-.36-2l1.4-2.4a1.8 1.8 0 0 0 2.2-.8l1.2.7a1.8 1.8 0 0 0 2.2 0l1.2-.7a1.8 1.8 0 0 0 2.2.8l1.4 2.4a1.8 1.8 0 0 0-.36 2l.7 1.2a1.8 1.8 0 0 0 0 2.4z" />
                </svg>
              </span>
              系统设置
            </h2>
            <div style="display: flex; align-items: center; gap: 16px; flex-wrap: wrap;">
              <label style="font-family: 'Baloo 2', sans-serif; font-weight: 600; color: #4B5563;">每局字符数：</label>
              <input
                type="number"
                id="charCountInput"
                min="10"
                max="200"
                value="50"
                style="width: 90px; padding: 12px 16px; border: 3px solid #E5E7EB; border-radius: 12px; font-family: 'Baloo 2', sans-serif; font-size: 18px; font-weight: 600; background: #F9FAFB;"
              />
              <span style="color: #9CA3AF; font-size: 14px; font-family: 'Comic Neue', sans-serif;">（范围：10-200）</span>
              <button class="btn btn-primary btn-sm" id="settingsButton">
                <span class="btn-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                    <circle cx="12" cy="12" r="3.5" />
                    <path d="M19.4 15a1.8 1.8 0 0 0 .36 2l-1.4 2.4a1.8 1.8 0 0 0-2.2.8l-1.2-.7a1.8 1.8 0 0 0-2.2 0l-1.2.7a1.8 1.8 0 0 0-2.2-.8L4.2 17a1.8 1.8 0 0 0 .36-2l-.7-1.2a1.8 1.8 0 0 0 0-2.4l.7-1.2a1.8 1.8 0 0 0-.36-2l1.4-2.4a1.8 1.8 0 0 0 2.2-.8l1.2.7a1.8 1.8 0 0 0 2.2 0l1.2-.7a1.8 1.8 0 0 0 2.2.8l1.4 2.4a1.8 1.8 0 0 0-.36 2l.7 1.2a1.8 1.8 0 0 0 0 2.4z" />
                  </svg>
                </span>
                保存设置
              </button>
            </div>
          </div>

          <div class="card">
            <div class="class-selector" style="margin-bottom: 24px;">
              <label for="classSelect" style="font-family: 'Baloo 2', sans-serif; font-weight: 600; color: #4B5563;">选择班级：</label>
              <select id="classSelect">
                <option v-for="(cls, index) in classes" :key="cls" :value="cls" :selected="index === 0">{{ cls }}</option>
              </select>
              <button class="btn btn-primary btn-sm" id="refreshButton">
                <span class="btn-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                    <path d="M20 12a8 8 0 1 1-2.3-5.7" />
                    <path d="M20 4v6h-6" />
                  </svg>
                </span>
                刷新数据
              </button>
              <button
                class="btn btn-sm"
                id="clearButton"
                style="background: linear-gradient(135deg, #F87171 0%, #EF4444 100%); color: white; box-shadow: 0 4px 15px rgba(239, 68, 68, 0.3);"
              >
                <span class="btn-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                    <path d="M4 7h16" />
                    <path d="M9 7V5h6v2" />
                    <path d="M7 7l1 12h8l1-12" />
                    <path d="M10 11v6" />
                    <path d="M14 11v6" />
                  </svg>
                </span>
                清空班级数据
              </button>
              <button class="btn btn-success btn-sm" id="exportClassButton">
                <span class="btn-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                    <path d="M12 3v12" />
                    <path d="M8 11l4 4 4-4" />
                    <path d="M4 20h16" />
                  </svg>
                </span>
                导出当前班级
              </button>
              <button
                class="btn btn-sm"
                id="exportAllButton"
                style="background: linear-gradient(135deg, #6CC4FF 0%, #55D7C4 100%); color: white; box-shadow: 0 4px 15px rgba(85, 215, 196, 0.3);"
              >
                <span class="btn-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                    <path d="M12 3v12" />
                    <path d="M8 11l4 4 4-4" />
                    <path d="M4 20h16" />
                  </svg>
                </span>
                导出全部班级
              </button>
            </div>

            <h2 style="margin-bottom: 24px; color: #374151; font-family: 'Baloo 2', sans-serif; font-weight: 700;" id="tableTitle">
              {{ classes[0] || '' }} - 完整排行榜
            </h2>

            <table class="rank-table" id="rankTable">
              <thead>
                <tr>
                  <th>排名</th>
                  <th>姓名</th>
                  <th>最佳成绩</th>
                  <th>正确率</th>
                  <th>尝试次数</th>
                  <th>首次参赛</th>
                  <th>最佳成绩时间</th>
                </tr>
              </thead>
              <tbody id="rankBody"></tbody>
            </table>

            <div class="empty-state" id="emptyState" style="display: none;">
              <div class="icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                  <path d="M4 19h16" />
                  <path d="M6 17V9" />
                  <path d="M12 17V5" />
                  <path d="M18 17v-7" />
                </svg>
              </div>
              <p>该班级暂无成绩数据</p>
            </div>
          </div>
        </div>

        <div class="modal-overlay" id="clearModal">
          <div class="modal password-modal">
            <div class="modal-header">
              <h2>确认清空数据</h2>
            </div>
            <div class="modal-body">
              <p class="modal-hint">即将清空 <strong id="clearClassName" style="color: #FF6B6B;"></strong> 的所有成绩数据</p>
              <p style="color: #F87171; margin-bottom: 20px; font-weight: 600;">此操作不可撤销！</p>
              <input
                type="password"
                id="clearPassword"
                class="password-input"
                placeholder="请输入管理员密码"
                maxlength="10"
                autocomplete="off"
              />
              <p class="error-msg" id="clearError"></p>
            </div>
            <div class="modal-footer">
              <button class="btn btn-secondary" id="clearCancel">取消</button>
              <button
                class="btn"
                id="clearConfirm"
                style="background: linear-gradient(135deg, #F87171 0%, #EF4444 100%); color: white;"
              >
                确认清空
              </button>
            </div>
          </div>
        </div>

        <div class="modal-overlay" id="settingsModal">
          <div class="modal password-modal">
            <div class="modal-header">
              <h2>保存设置</h2>
            </div>
            <div class="modal-body">
              <p class="modal-hint">确认修改系统设置</p>
              <input
                type="password"
                id="settingsPassword"
                class="password-input"
                placeholder="请输入管理员密码"
                maxlength="10"
                autocomplete="off"
              />
              <p class="error-msg" id="settingsError"></p>
            </div>
            <div class="modal-footer">
              <button class="btn btn-secondary" id="settingsCancel">取消</button>
              <button class="btn btn-primary" id="settingsConfirm">确认保存</button>
            </div>
          </div>
        </div>
      </div>
    `,
    data() {
      return {
        classes: []
      };
    },
    async mounted() {
      document.title = '后台管理 - 打字比赛系统';
      this.classes = await fetchClasses();
      window.APP_CLASSES = this.classes;
      await loadScript('/js/admin.js');
    }
  };

  const AdminLogin = {
    template: `
      <div class="login-page">
        <img src="/images/school-logo.png" alt="学校Logo" class="corner-logo" />
        <div class="login-container">
          <div class="login-box">
            <div class="login-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                <rect x="5" y="10" width="14" height="10" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>
            </div>
            <h1>管理员登录</h1>
            <p class="login-hint">请输入管理员密码以访问后台</p>

            <form id="adminLoginForm">
              <input
                type="password"
                id="adminPassword"
                class="input-field"
                placeholder="请输入管理员密码"
                maxlength="10"
                autocomplete="off"
                required
              />
              <p class="error-msg" id="loginError"></p>
              <button type="submit" class="btn btn-primary btn-lg">
                <span class="btn-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                    <rect x="5" y="10" width="14" height="10" rx="2" />
                    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                  </svg>
                </span>
                登录
              </button>
            </form>

            <a href="/" class="btn btn-secondary" style="margin-top: 16px;">
              <span class="btn-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                  <path d="M3 11.5 12 4l9 7.5" />
                  <path d="M5 10.5V20h14v-9.5" />
                </svg>
              </span>
              返回首页
            </a>
          </div>
        </div>
      </div>
    `,
    async mounted() {
      document.title = '管理员登录 - 打字比赛系统';
      await loadScript('/js/admin-login.js');
    }
  };

  const routes = [
    { path: '/', component: Home },
    { path: '/play', component: Play },
    { path: '/rank', component: RankRedirect },
    { path: '/rank/:className', component: Rank },
    { path: '/admin', component: Admin },
    { path: '/admin/login', component: AdminLogin }
  ];

  const router = createRouter({
    history: createWebHistory(),
    routes
  });

  const App = { template: '<router-view />' };

  createApp(App).use(router).mount('#app');
})();
