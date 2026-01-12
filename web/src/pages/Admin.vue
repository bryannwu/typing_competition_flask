<template>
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
            <option v-for="cls in classes" :key="cls" :value="cls" :selected="cls === classes[0]">{{ cls }}</option>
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
</template>

<script setup>
import { onMounted, ref } from 'vue';

import { fetchClasses } from '../utils/api';
import { loadScript } from '../utils/loadScript';

const classes = ref([]);

onMounted(async () => {
  document.title = '后台管理 - 打字比赛系统';
  classes.value = await fetchClasses();
  window.APP_CLASSES = classes.value;
  await loadScript('/js/admin.js');
});
</script>
