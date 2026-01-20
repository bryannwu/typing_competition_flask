(() => {
  const currentClass = window.CURRENT_CLASS || '';
  const classSelect = document.getElementById('classSelect');

  function changeClass(className) {
    window.location.href = '/rank/' + encodeURIComponent(className);
  }

  async function loadRankData() {
    try {
      const response = await fetch('/api/rank/' + encodeURIComponent(currentClass) + '?limit=20');
      const data = await response.json();

      const tbody = document.getElementById('rankBody');
      const emptyState = document.getElementById('emptyState');

      if (!data.success || data.students.length === 0) {
        if (tbody) tbody.innerHTML = '';
        if (emptyState) emptyState.style.display = 'block';
        return;
      }

      if (emptyState) emptyState.style.display = 'none';

      if (tbody) {
        tbody.innerHTML = data.students.map((student, index) => {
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
            </tr>
          `;
        }).join('');
      }
    } catch (error) {
      console.error('加载排行榜失败:', error);
    }
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  if (classSelect) {
    classSelect.addEventListener('change', (event) => {
      changeClass(event.target.value);
    });
  }

  loadRankData();
  setInterval(loadRankData, 30000);
})();
