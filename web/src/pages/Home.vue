<template>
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
</template>

<script setup>
import { onMounted, ref } from 'vue';

import { fetchClasses } from '../utils/api';
import { loadScript } from '../utils/loadScript';

const classes = ref([]);

onMounted(async () => {
  document.title = '打字比赛 - 登录';
  classes.value = await fetchClasses();
  await loadScript('/js/login.js');
});
</script>
