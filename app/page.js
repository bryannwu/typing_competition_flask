import Script from 'next/script';
import { CLASSES } from '../lib/constants.js';
import { IconKeyboard, IconLock, IconPlay } from '../lib/icons.js';

export const metadata = {
  title: '打字比赛 - 登录'
};

export default function HomePage() {
  return (
    <div className="login-page">
      <div className="admin-btn-corner">
        <button type="button" className="btn btn-admin" id="adminButton">
          <span className="btn-icon" aria-hidden="true">
            <IconLock />
          </span>
          管理后台
        </button>
      </div>

      <div className="login-card">
        <span className="logo-icon" aria-hidden="true">
          <IconKeyboard />
        </span>
        <h1>打字比赛</h1>
        <p className="subtitle">滨海小学</p>

        <form action="/login" method="POST" id="loginForm">
          <div className="form-group">
            <label htmlFor="class_name">选择班级</label>
            <select name="class_name" id="class_name" required defaultValue="">
              <option value="">请选择班级...</option>
              {CLASSES.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="student_name">输入姓名</label>
            <input
              type="text"
              name="student_name"
              id="student_name"
              placeholder="请输入你的姓名"
              required
              maxLength={20}
              autoComplete="off"
            />
          </div>

          <button type="submit" className="btn btn-primary btn-start">
            <span className="btn-icon" aria-hidden="true">
              <IconPlay />
            </span>
            开始比赛
          </button>
        </form>
      </div>

      <div className="modal-overlay" id="passwordModal">
        <div className="modal password-modal">
          <div className="modal-header">
            <h2>
              <span className="heading-icon" aria-hidden="true">
                <IconLock />
              </span>
              管理后台验证
            </h2>
          </div>
          <div className="modal-body">
            <p className="modal-hint">请输入管理员密码</p>
            <input
              type="password"
              id="adminPassword"
              className="password-input"
              placeholder="请输入密码"
              maxLength={10}
              autoComplete="off"
            />
            <p className="error-msg" id="passwordError"></p>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" id="passwordCancel">取消</button>
            <button className="btn btn-primary" id="passwordConfirm">确认</button>
          </div>
        </div>
      </div>

      <Script src="/js/login.js" strategy="afterInteractive" />
    </div>
  );
}
