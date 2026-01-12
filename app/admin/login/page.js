import Script from 'next/script';
import { IconLock, IconHome } from '../../../lib/icons.js';

export const metadata = {
  title: '管理员登录 - 打字比赛系统'
};

export default function AdminLoginPage() {
  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-box">
          <div className="login-icon" aria-hidden="true">
            <IconLock />
          </div>
          <h1>管理员登录</h1>
          <p className="login-hint">请输入管理员密码以访问后台</p>

          <form id="adminLoginForm">
            <input
              type="password"
              id="adminPassword"
              className="input-field"
              placeholder="请输入管理员密码"
              maxLength={10}
              autoComplete="off"
              required
            />
            <p className="error-msg" id="loginError"></p>
            <button type="submit" className="btn btn-primary btn-lg">
              <span className="btn-icon" aria-hidden="true">
                <IconLock />
              </span>
              登录
            </button>
          </form>

          <a href="/" className="btn btn-secondary" style={{ marginTop: 16 }}>
            <span className="btn-icon" aria-hidden="true">
              <IconHome />
            </span>
            返回首页
          </a>
        </div>
      </div>

      <Script src="/js/admin-login.js" strategy="afterInteractive" />
    </div>
  );
}
