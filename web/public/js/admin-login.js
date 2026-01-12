(() => {
  const form = document.getElementById('adminLoginForm');
  const passwordInput = document.getElementById('adminPassword');
  const errorMsg = document.getElementById('loginError');

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const password = passwordInput.value.trim();
    if (!password) {
      showError('请输入密码');
      return;
    }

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
        // Redirect to admin page
        window.location.href = '/admin';
      } else {
        showError(data.message || '登录失败');
        passwordInput.value = '';
        passwordInput.focus();
      }
    } catch (error) {
      showError('网络错误，请重试');
      console.error('Login error:', error);
    }
  });

  function showError(message) {
    errorMsg.textContent = message;
    errorMsg.style.display = 'block';
  }

  // Clear error on input
  passwordInput.addEventListener('input', () => {
    errorMsg.style.display = 'none';
  });
})();
