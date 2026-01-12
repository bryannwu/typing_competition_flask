(() => {
  const classes = window.APP_CLASSES || [];
  let currentClass = classes[0] || '';

  const statsCards = document.getElementById('statsCards');
  const classSelect = document.getElementById('classSelect');
  const refreshButton = document.getElementById('refreshButton');
  const clearButton = document.getElementById('clearButton');
  const exportClassButton = document.getElementById('exportClassButton');
  const exportAllButton = document.getElementById('exportAllButton');
  const settingsButton = document.getElementById('settingsButton');

  const clearModal = document.getElementById('clearModal');
  const clearClassName = document.getElementById('clearClassName');
  const clearPassword = document.getElementById('clearPassword');
  const clearError = document.getElementById('clearError');
  const clearCancel = document.getElementById('clearCancel');
  const clearConfirm = document.getElementById('clearConfirm');

  const settingsModal = document.getElementById('settingsModal');
  const settingsPassword = document.getElementById('settingsPassword');
  const settingsError = document.getElementById('settingsError');
  const settingsCancel = document.getElementById('settingsCancel');
  const settingsConfirm = document.getElementById('settingsConfirm');
  const charCountInput = document.getElementById('charCountInput');

  const tableTitle = document.getElementById('tableTitle');
  const rankBody = document.getElementById('rankBody');
  const rankTable = document.getElementById('rankTable');
  const emptyState = document.getElementById('emptyState');

  async function loadStats() {
    if (!statsCards) return;
    let totalStudents = 0;
    const classStats = [];

    for (const cls of classes) {
      try {
        const response = await fetch('/api/rank/' + encodeURIComponent(cls) + '?limit=0');
        const data = await response.json();

        if (data.success) {
          totalStudents += data.total;
          classStats.push({ name: cls, count: data.total });
        }
      } catch (error) {
        console.error('加载统计失败:', error);
      }
    }

    let html = `
      <div class="stats-card">
        <div class="number">${totalStudents}</div>
        <div class="label">参赛总人数</div>
      </div>
      <div class="stats-card">
        <div class="number">${classes.length}</div>
        <div class="label">班级数量</div>
      </div>
    `;

    classStats.forEach((stat) => {
      html += `
        <div class="stats-card">
          <div class="number">${stat.count}</div>
          <div class="label">${stat.name}</div>
        </div>
      `;
    });

    statsCards.innerHTML = html;
  }

  async function loadClassData(className) {
    currentClass = className;
    if (tableTitle) {
      tableTitle.textContent = className + ' - 完整排行榜';
    }

    try {
      const response = await fetch('/api/rank/' + encodeURIComponent(className) + '?limit=0');
      const data = await response.json();

      if (!data.success || data.students.length === 0) {
        if (rankBody) rankBody.innerHTML = '';
        if (rankTable) rankTable.style.display = 'none';
        if (emptyState) emptyState.style.display = 'block';
        return;
      }

      if (rankTable) rankTable.style.display = 'table';
      if (emptyState) emptyState.style.display = 'none';

      if (rankBody) {
        rankBody.innerHTML = data.students.map((student, index) => {
          const rank = index + 1;
          let rankClass = '';
          let rankText = `<span class="rank-number">${rank}</span>`;

          if (rank === 1) {
            rankClass = 'top1';
            rankText = '<span class="medal medal-gold" aria-label="第1名"></span>';
          } else if (rank === 2) {
            rankClass = 'top2';
            rankText = '<span class="medal medal-silver" aria-label="第2名"></span>';
          } else if (rank === 3) {
            rankClass = 'top3';
            rankText = '<span class="medal medal-bronze" aria-label="第3名"></span>';
          }

          const accuracy = student.best_accuracy !== null ? student.best_accuracy : 100;

          return `
            <tr>
              <td class="rank-num ${rankClass}">${rankText}</td>
              <td class="name">${escapeHtml(student.name)}</td>
              <td class="time">${student.best_time.toFixed(1)} 秒</td>
              <td class="accuracy">${accuracy}%</td>
              <td class="attempts">${student.attempts} 次</td>
              <td>${formatDate(student.created_at)}</td>
              <td>${formatDate(student.updated_at)}</td>
            </tr>
          `;
        }).join('');
      }
    } catch (error) {
      console.error('加载班级数据失败:', error);
    }
  }

  function refreshData() {
    loadStats();
    if (currentClass) {
      loadClassData(currentClass);
    }
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function formatDate(dateStr) {
    if (!dateStr) return '-';
    return dateStr.replace('T', ' ').substring(0, 16);
  }

  function exportClass() {
    if (!currentClass) return;
    window.location.href = '/api/export/' + encodeURIComponent(currentClass);
  }

  function exportAll() {
    window.location.href = '/api/export/all';
  }

  function showClearModal() {
    if (!clearModal) return;
    if (clearClassName) {
      clearClassName.textContent = currentClass;
    }
    if (clearPassword) {
      clearPassword.value = '';
      clearPassword.focus();
    }
    if (clearError) {
      clearError.textContent = '';
    }
    clearModal.classList.add('show');
  }

  function hideClearModal() {
    if (!clearModal) return;
    clearModal.classList.remove('show');
  }

  async function confirmClear() {
    if (!clearPassword || !clearError) return;
    const password = clearPassword.value;

    if (!password) {
      clearError.textContent = '请输入管理员密码';
      return;
    }

    try {
      const response = await fetch('/api/clear-class', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          class_name: currentClass,
          password
        })
      });

      const data = await response.json();

      if (data.success) {
        hideClearModal();
        alert(data.message);
        refreshData();
      } else {
        clearError.textContent = data.message || '清空失败，请重试';
        clearPassword.value = '';
        clearPassword.focus();
      }
    } catch (error) {
      clearError.textContent = '操作失败，请重试';
    }
  }

  async function loadSettings() {
    if (!charCountInput) return;
    try {
      const response = await fetch('/api/settings');
      const data = await response.json();
      if (data.success) {
        charCountInput.value = data.char_count;
      }
    } catch (error) {
      console.error('加载设置失败:', error);
    }
  }

  function showSettingsModal() {
    if (!settingsModal) return;
    if (settingsPassword) {
      settingsPassword.value = '';
      settingsPassword.focus();
    }
    if (settingsError) {
      settingsError.textContent = '';
    }
    settingsModal.classList.add('show');
  }

  function hideSettingsModal() {
    if (!settingsModal) return;
    settingsModal.classList.remove('show');
  }

  async function confirmSettings() {
    if (!settingsPassword || !settingsError || !charCountInput) return;
    const password = settingsPassword.value;
    const charCount = charCountInput.value;

    if (!password) {
      settingsError.textContent = '请输入管理员密码';
      return;
    }

    try {
      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          password,
          char_count: charCount
        })
      });

      const data = await response.json();

      if (data.success) {
        hideSettingsModal();
        alert(data.message);
      } else {
        settingsError.textContent = data.message || '保存失败，请重试';
        settingsPassword.value = '';
        settingsPassword.focus();
      }
    } catch (error) {
      settingsError.textContent = '操作失败，请重试';
    }
  }

  if (classSelect) {
    classSelect.addEventListener('change', (event) => {
      const value = event.target.value;
      loadClassData(value);
    });
  }

  if (refreshButton) {
    refreshButton.addEventListener('click', refreshData);
  }

  if (clearButton) {
    clearButton.addEventListener('click', showClearModal);
  }

  if (exportClassButton) {
    exportClassButton.addEventListener('click', exportClass);
  }

  if (exportAllButton) {
    exportAllButton.addEventListener('click', exportAll);
  }

  if (settingsButton) {
    settingsButton.addEventListener('click', showSettingsModal);
  }

  if (clearCancel) {
    clearCancel.addEventListener('click', hideClearModal);
  }

  if (clearConfirm) {
    clearConfirm.addEventListener('click', confirmClear);
  }

  if (clearPassword) {
    clearPassword.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        confirmClear();
      }
    });
  }

  if (clearModal) {
    clearModal.addEventListener('click', (event) => {
      if (event.target === clearModal) {
        hideClearModal();
      }
    });
  }

  if (settingsCancel) {
    settingsCancel.addEventListener('click', hideSettingsModal);
  }

  if (settingsConfirm) {
    settingsConfirm.addEventListener('click', confirmSettings);
  }

  if (settingsPassword) {
    settingsPassword.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        confirmSettings();
      }
    });
  }

  if (settingsModal) {
    settingsModal.addEventListener('click', (event) => {
      if (event.target === settingsModal) {
        hideSettingsModal();
      }
    });
  }

  loadStats();
  if (currentClass) {
    loadClassData(currentClass);
  }
  loadSettings();
})();
