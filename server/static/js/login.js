(() => {
  const root = document.getElementById('loginApp');
  if (!root || !window.Vue) {
    return;
  }

  const { createApp } = Vue;

  const app = createApp({
    data() {
      return {
        showModal: false,
        adminPassword: '',
        errorMessage: '',
        isSubmitting: false
      };
    },
    methods: {
      openModal() {
        this.showModal = true;
        this.adminPassword = '';
        this.errorMessage = '';
        this.$nextTick(() => {
          const input = document.getElementById('adminPassword');
          if (input) {
            input.focus();
          }
        });
      },
      closeModal() {
        this.showModal = false;
        this.errorMessage = '';
      },
      notify(type, message) {
        if (window.ElementPlus && ElementPlus.ElMessage) {
          ElementPlus.ElMessage({
            type,
            message,
            duration: 2000
          });
        }
      },
      async verifyPassword() {
        if (this.isSubmitting) {
          return;
        }

        const password = this.adminPassword.trim();
        if (!password) {
          this.errorMessage = '请输入管理员密码';
          this.notify('warning', this.errorMessage);
          return;
        }

        this.isSubmitting = true;
        try {
          const response = await fetch('/api/verify-admin', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ password })
          });

          const data = await response.json();

          if (data.success) {
            window.location.href = '/admin';
            return;
          }

          this.errorMessage = data.message || '密码错误，请重试';
          this.notify('error', this.errorMessage);
          this.adminPassword = '';
          this.$nextTick(() => {
            const input = document.getElementById('adminPassword');
            if (input) {
              input.focus();
            }
          });
        } catch (error) {
          this.errorMessage = '验证失败，请重试';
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

  app.mount('#loginApp');

  const classSelect = document.getElementById('class_name');
  const studentInput = document.getElementById('student_name');

  if (classSelect) {
    classSelect.addEventListener('invalid', () => {
      classSelect.setCustomValidity('请选择班级');
    });
    classSelect.addEventListener('input', () => {
      classSelect.setCustomValidity('');
    });
  }

  if (studentInput) {
    studentInput.addEventListener('invalid', () => {
      studentInput.setCustomValidity('请输入你的姓名');
    });
    studentInput.addEventListener('input', () => {
      studentInput.setCustomValidity('');
    });
  }
})();
