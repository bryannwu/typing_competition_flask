import Script from 'next/script';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { CLASSES } from '../../lib/constants.js';
import { IconLock, IconHome, IconSettings, IconRefresh, IconTrash, IconDownload, IconChart } from '../../lib/icons.js';

export const metadata = {
  title: '后台管理 - 打字比赛系统'
};

export default function AdminPage() {
  // Check admin authentication
  const cookieStore = cookies();
  const adminVerified = cookieStore.get('admin_verified')?.value;

  if (adminVerified !== 'true') {
    redirect('/admin/login');
  }

  return (
    <div className="admin-page">
      <div className="header">
        <div className="header-content">
          <h1>
            <span className="heading-icon" aria-hidden="true">
              <IconLock />
            </span>
            后台管理
          </h1>
        </div>
        <div>
          <a href="/" className="btn btn-secondary">
            <span className="btn-icon" aria-hidden="true">
              <IconHome />
            </span>
            返回首页
          </a>
        </div>
      </div>
    </div>

      <div className="container">
        <div className="stats-cards" id="statsCards"></div>

        <div className="card" style={{ marginBottom: 24 }}>
          <h2 style={{ marginBottom: 20, color: '#374151', fontFamily: "'Baloo 2', sans-serif", fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <span className="heading-icon" aria-hidden="true">
              <IconSettings />
            </span>
            系统设置
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <label style={{ fontFamily: "'Baloo 2', sans-serif", fontWeight: 600, color: '#4B5563' }}>每局字符数：</label>
            <input
              type="number"
              id="charCountInput"
              min={10}
              max={200}
              defaultValue={50}
              style={{
                width: 90,
                padding: '12px 16px',
                border: '3px solid #E5E7EB',
                borderRadius: 12,
                fontFamily: "'Baloo 2', sans-serif",
                fontSize: 18,
                fontWeight: 600,
                background: '#F9FAFB'
              }}
            />
            <span style={{ color: '#9CA3AF', fontSize: 14, fontFamily: "'Comic Neue', sans-serif" }}>（范围：10-200）</span>
            <button className="btn btn-primary btn-sm" id="settingsButton">
              <span className="btn-icon" aria-hidden="true">
                <IconSettings />
              </span>
              保存设置
            </button>
          </div>
        </div>

        <div className="card">
          <div className="class-selector" style={{ marginBottom: 24 }}>
            <label htmlFor="classSelect" style={{ fontFamily: "'Baloo 2', sans-serif", fontWeight: 600, color: '#4B5563' }}>选择班级：</label>
            <select id="classSelect" defaultValue={CLASSES[0]}>
              {CLASSES.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
            <button className="btn btn-primary btn-sm" id="refreshButton">
              <span className="btn-icon" aria-hidden="true">
                <IconRefresh />
              </span>
              刷新数据
            </button>
            <button
              className="btn btn-sm"
              id="clearButton"
              style={{
                background: 'linear-gradient(135deg, #F87171 0%, #EF4444 100%)',
                color: 'white',
                boxShadow: '0 4px 15px rgba(239, 68, 68, 0.3)'
              }}
            >
              <span className="btn-icon" aria-hidden="true">
                <IconTrash />
              </span>
              清空班级数据
            </button>
            <button className="btn btn-success btn-sm" id="exportClassButton">
              <span className="btn-icon" aria-hidden="true">
                <IconDownload />
              </span>
              导出当前班级
            </button>
            <button
              className="btn btn-sm"
              id="exportAllButton"
              style={{
                background: 'linear-gradient(135deg, #6CC4FF 0%, #55D7C4 100%)',
                color: 'white',
                boxShadow: '0 4px 15px rgba(85, 215, 196, 0.3)'
              }}
            >
              <span className="btn-icon" aria-hidden="true">
                <IconDownload />
              </span>
              导出全部班级
            </button>
          </div>

          <h2 style={{ marginBottom: 24, color: '#374151', fontFamily: "'Baloo 2', sans-serif", fontWeight: 700 }} id="tableTitle">
            {CLASSES[0]} - 完整排行榜
          </h2>

          <table className="rank-table" id="rankTable">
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

          <div className="empty-state" id="emptyState" style={{ display: 'none' }}>
            <div className="icon" aria-hidden="true">
              <IconChart />
            </div>
            <p>该班级暂无成绩数据</p>
          </div>
        </div>
      </div>

      <div className="modal-overlay" id="clearModal">
        <div className="modal password-modal">
          <div className="modal-header">
            <h2>确认清空数据</h2>
          </div>
          <div className="modal-body">
            <p className="modal-hint">即将清空 <strong id="clearClassName" style={{ color: '#FF6B6B' }}></strong> 的所有成绩数据</p>
            <p style={{ color: '#F87171', marginBottom: 20, fontWeight: 600 }}>此操作不可撤销！</p>
            <input
              type="password"
              id="clearPassword"
              className="password-input"
              placeholder="请输入管理员密码"
              maxLength={10}
              autoComplete="off"
            />
            <p className="error-msg" id="clearError"></p>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" id="clearCancel">取消</button>
            <button
              className="btn"
              id="clearConfirm"
              style={{ background: 'linear-gradient(135deg, #F87171 0%, #EF4444 100%)', color: 'white' }}
            >
              确认清空
            </button>
          </div>
        </div>
      </div>

      <div className="modal-overlay" id="settingsModal">
        <div className="modal password-modal">
          <div className="modal-header">
            <h2>保存设置</h2>
          </div>
          <div className="modal-body">
            <p className="modal-hint">确认修改系统设置</p>
            <input
              type="password"
              id="settingsPassword"
              className="password-input"
              placeholder="请输入管理员密码"
              maxLength={10}
              autoComplete="off"
            />
            <p className="error-msg" id="settingsError"></p>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" id="settingsCancel">取消</button>
            <button className="btn btn-primary" id="settingsConfirm">确认保存</button>
          </div>
        </div>
      </div>

      <Script id="admin-classes" strategy="beforeInteractive">{`
        window.APP_CLASSES = ${JSON.stringify(CLASSES)};
      `}</Script>
      <Script src="/js/admin.js" strategy="afterInteractive" />
    </div>
  );
}
