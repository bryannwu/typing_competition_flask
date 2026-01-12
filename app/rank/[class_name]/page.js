import Script from 'next/script';
import { redirect } from 'next/navigation';
import { CLASSES } from '../../../lib/constants.js';
import { IconTrophy, IconPlay, IconChart } from '../../../lib/icons.js';

export const metadata = {
  title: '排行榜'
};

export default function RankPage({ params }) {
  const decodedClassName = decodeURIComponent(params.class_name || '');
  const className = CLASSES.includes(decodedClassName) ? decodedClassName : CLASSES[0];

  if (decodedClassName !== className) {
    redirect(`/rank/${encodeURIComponent(className)}`);
  }

  return (
    <div className="rank-page">
      <div className="header">
        <div className="header-content">
          <h1>
            <span className="heading-icon" aria-hidden="true">
              <IconTrophy />
            </span>
            排行榜
          </h1>
          <div className="class-selector">
            <label htmlFor="classSelect">选择班级：</label>
            <select id="classSelect" defaultValue={className}>
              {CLASSES.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>
          <div>
            <a href="/" className="btn btn-primary">
              <span className="btn-icon" aria-hidden="true">
                <IconPlay />
              </span>
              开始比赛
            </a>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="card">
          <h2 style={{ marginBottom: 24, color: '#374151', fontFamily: "'Baloo 2', sans-serif", fontWeight: 700 }}>
            {className} - 前20名
          </h2>

          <table className="rank-table" id="rankTable">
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

          <div className="empty-state" id="emptyState" style={{ display: 'none' }}>
            <div className="icon" aria-hidden="true">
              <IconChart />
            </div>
            <p>暂无成绩数据</p>
            <p style={{ marginTop: 8, fontSize: 14, color: '#9CA3AF' }}>快来成为第一个完成比赛的同学吧！</p>
          </div>
        </div>
      </div>

      <Script id="rank-config" strategy="beforeInteractive">{`
        window.CURRENT_CLASS = ${JSON.stringify(className)};
      `}</Script>
      <Script src="/js/rank.js" strategy="afterInteractive" />
    </div>
  );
}
