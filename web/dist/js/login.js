(() => {
  const adminButton = document.getElementById('adminButton');
  const passwordModal = document.getElementById('passwordModal');
  const adminPassword = document.getElementById('adminPassword');
  const passwordError = document.getElementById('passwordError');
  const passwordCancel = document.getElementById('passwordCancel');
  const passwordConfirm = document.getElementById('passwordConfirm');
  const classSelect = document.getElementById('class_name');
  const studentInput = document.getElementById('student_name');

  function showPasswordModal() {
    if (!passwordModal) return;
    passwordModal.classList.add('show');
    if (adminPassword) {
      adminPassword.value = '';
      adminPassword.focus();
    }
    if (passwordError) {
      passwordError.textContent = '';
    }
  }

  function hidePasswordModal() {
    if (!passwordModal) return;
    passwordModal.classList.remove('show');
  }

  async function verifyPassword() {
    if (!adminPassword) return;
    const password = adminPassword.value;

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
      } else {
        if (passwordError) {
          passwordError.textContent = data.message || '密码错误，请重试';
        }
        adminPassword.value = '';
        adminPassword.focus();
      }
    } catch (error) {
      if (passwordError) {
        passwordError.textContent = '验证失败，请重试';
      }
      adminPassword.value = '';
      adminPassword.focus();
    }
  }

  if (adminButton) {
    adminButton.addEventListener('click', showPasswordModal);
  }

  if (passwordCancel) {
    passwordCancel.addEventListener('click', hidePasswordModal);
  }

  if (passwordConfirm) {
    passwordConfirm.addEventListener('click', verifyPassword);
  }

  if (adminPassword) {
    adminPassword.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        verifyPassword();
      }
    });
  }

  if (passwordModal) {
    passwordModal.addEventListener('click', (event) => {
      if (event.target === passwordModal) {
        hidePasswordModal();
      }
    });
  }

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
