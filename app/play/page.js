import Script from 'next/script';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { CLASSES } from '../../lib/constants.js';
import { IconKeyboard, IconTrophy, IconRefresh, IconSparkle, IconEye, IconEyeOff } from '../../lib/icons.js';

export const metadata = {
  title: '打字比赛'
};

export default function PlayPage() {
  const cookieStore = cookies();
  const className = cookieStore.get('class_name')?.value;
  const studentName = cookieStore.get('student_name')?.value;

  if (!className || !studentName || !CLASSES.includes(className)) {
    redirect('/');
  }

  return (
    <div className="play-page">
      <div className="header">
        <div className="header-content">
          <h1>
            <span className="heading-icon" aria-hidden="true">
              <IconKeyboard />
            </span>
            打字比赛
          </h1>
          <div className="header-user">
            <span className="badge">{className}</span>
            <span className="name">{studentName}</span>
            <a href="/logout" className="btn btn-secondary btn-sm">退出</a>
          </div>
        </div>
      </div>

      <div className="play-layout">
        <div className="game-area">
          <div className="container">
            <div className="hint-area">
              <div className="hint-centered">
                请输入按键 <span className="hint-key" id="hintKey">-</span>
              </div>
            </div>

            <div className="progress-area">
              <div className="progress-bar-container">
                <div className="progress-bar" id="progressBar"></div>
                <div className="progress-text" id="progressText">0 / 50</div>
              </div>
            </div>

            <div className="practice-area">
              <div className="practice-text" id="practiceText"></div>
            </div>

            <div className="keyboard-area">
              <div className="keyboard" id="keyboard"></div>
            </div>

            <div className="stats-area">
              <div className="stat-item">
                <div className="label">正确</div>
                <div className="value success" id="correctCount">0</div>
              </div>
              <div className="stat-item">
                <div className="label">错误</div>
                <div className="value error" id="wrongCount">0</div>
              </div>
              <div className="stat-item">
                <div className="label">准确率</div>
                <div className="value" id="accuracy">100%</div>
              </div>
              <div className="stat-item stat-timer">
                <div className="label">
                  用时
                  <button className="timer-toggle" id="timerToggle" title="显示/隐藏时间">
                    <span className="eye-icon is-hidden" id="eyeIcon" aria-hidden="true">
                      <IconEye className="eye-open" />
                      <IconEyeOff className="eye-off" />
                    </span>
                  </button>
                </div>
                <div className="value timer-value hidden" id="timerValue">
                  <span id="timer">0.0</span><small>秒</small>
                </div>
                <div className="value timer-hidden" id="timerHidden">***</div>
              </div>
            </div>
          </div>
        </div>

        <div className="leaderboard-panel" id="leaderboardPanel">
          <div className="leaderboard-header">
            <h3>
              <span className="heading-icon" aria-hidden="true">
                <IconTrophy />
              </span>
              {className} 排行榜
            </h3>
            <span className="refresh-hint" id="refreshHint">实时更新</span>
          </div>
          <div className="leaderboard-content" id="leaderboardContent"></div>
          <div className="leaderboard-footer">
            <span id="totalPlayers">共 0 人参赛</span>
          </div>
        </div>
      </div>

      <div className="modal-overlay" id="resultModal">
        <div className="modal result-modal">
          <span className="result-icon" aria-hidden="true">
            <IconSparkle />
          </span>
          <h2 id="resultTitle">完成！</h2>
          <div className="result-time" id="resultTime">0.0<small>秒</small></div>
          <div className="result-info" id="resultInfo"></div>
          <div className="btn-group">
            <button className="btn btn-secondary btn-lg btn-retry" id="btnRetrySubmit" type="button">
              重新提交
            </button>
            <button className="btn btn-primary btn-lg" id="btnPlayAgain">
              <span className="btn-icon" aria-hidden="true">
                <IconRefresh />
              </span>
              再来一局
            </button>
          </div>
        </div>
      </div>

      <Script id="play-config" strategy="beforeInteractive">{`
        window.CLASS_NAME = ${JSON.stringify(className)};
        window.STUDENT_NAME = ${JSON.stringify(studentName)};
      `}</Script>
      <Script src="/js/game.js" strategy="afterInteractive" />
    </div>
  );
}
