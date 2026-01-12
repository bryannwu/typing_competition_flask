<template>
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
          <select id="classSelect">
            <option v-for="cls in classes" :key="cls" :value="cls" :selected="cls === className">
              {{ cls }}
            </option>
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
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { fetchClasses } from '../utils/api';
import { loadScript } from '../utils/loadScript';

const route = useRoute();
const classes = ref([]);
const className = ref('');

onMounted(async () => {
  document.title = '排行榜';
  classes.value = await fetchClasses();

  const rawName = route.params.className || '';
  const decoded = decodeURIComponent(String(rawName));
  const fallback = classes.value[0] || '';
  const validName = classes.value.includes(decoded) ? decoded : fallback;

  if (!validName) {
    return;
  }

  if (decoded !== validName) {
    window.location.href = `/rank/${encodeURIComponent(validName)}`;
    return;
  }

  className.value = validName;
  window.CURRENT_CLASS = validName;
  await loadScript('/js/rank.js');
});
</script>
