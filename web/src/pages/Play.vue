<template>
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
</template>

<script setup>
import { onMounted, ref } from 'vue';

import { loadScript } from '../utils/loadScript';

const className = ref('');
const studentName = ref('');

onMounted(async () => {
  document.title = '打字比赛';
  try {
    const response = await fetch('/api/session');
    if (!response.ok) {
      window.location.href = '/';
      return;
    }
    const data = await response.json();
    className.value = data.class_name || '';
    studentName.value = data.student_name || '';
    window.CLASS_NAME = className.value;
    window.STUDENT_NAME = studentName.value;
  } catch (error) {
    window.location.href = '/';
    return;
  }

  await loadScript('/js/game.js');
});
</script>
