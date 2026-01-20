(() => {
  const root = document.getElementById('adminLoginApp');
  if (!root || !window.Vue) {
    return;
  }

  const { createApp } = Vue;

  const app = createApp({
    data() {
      return {
        password: '',
        errorMessage: '',
        isSubmitting: false
      };
    },
    mounted() {
      const input = document.getElementById('adminPassword');
      if (input) {
        input.focus();
      }
    },
    methods: {
      notify(type, message) {
        if (window.ElementPlus && ElementPlus.ElMessage) {
          ElementPlus.ElMessage({
            type,
            message,
            duration: 2000
          });
        }
      },
      async submitLogin() {
        if (this.isSubmitting) {
          return;
        }

        const password = this.password.trim();
        if (!password) {
          this.errorMessage = '请输入管理员密码';
          this.notify('warning', this.errorMessage);
          return;
        }

        this.isSubmitting = true;
        try {
          const response = await fetch('/api/admin-login', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ password })
          });

          const data = await response.json();

          if (data.success) {
            // 延迟跳转，确保cookie已经设置
            setTimeout(() => {
              window.location.href = '/admin';
            }, 100);
            return;
          }

          this.errorMessage = data.message || '密码错误，请重试';
          this.notify('error', this.errorMessage);
          this.password = '';
        } catch (error) {
          this.errorMessage = '登录失败，请重试';
          this.notify('error', this.errorMessage);
        } finally {
          this.isSubmitting = false;
        }
      }
    }
  });

  if (window.ElementPlus) {
    app.use(ElementPlus);
  }

  app.mount('#adminLoginApp');
})();
