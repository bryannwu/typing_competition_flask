<template>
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
</template>

<script setup>
import { onMounted } from 'vue';

import { loadScript } from '../utils/loadScript';

onMounted(async () => {
  document.title = '管理员登录 - 打字比赛系统';
  await loadScript('/js/admin-login.js');
});
</script>
