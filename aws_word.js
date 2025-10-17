// AWS SAA 単語帳 - アプリケーション処理

let servicesData = [];
const hiddenRows = new Set();

// DOM要素
const wordTable = document.getElementById('wordTable')?.querySelector('tbody');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const editBtn = document.getElementById('editBtn');
const reviewScreen = document.getElementById('reviewScreen');
const mainScreen = document.getElementById('mainScreen');
const reviewTableBody = document.querySelector('#reviewTable tbody');
const backBtn = document.getElementById('backBtn');
const restoreAllBtn = document.getElementById('restoreAllBtn');

// JSONデータを読み込む
async function loadServices() {
  try {
    const response = await fetch('aws-services.json');
    const data = await response.json();
    servicesData = data.services;
    renderTable();
    populateCategories();
  } catch (error) {
    console.error('データの読み込みに失敗しました:', error);
  }
}

// テーブルをレンダリング
function renderTable() {
  if (!wordTable) return;
  wordTable.innerHTML = '';

  servicesData.forEach((service, index) => {
    const tr = document.createElement('tr');
    tr.setAttribute('data-category', service.category);
    tr.setAttribute('data-service-id', index);
    tr.innerHTML = `
      <td><input type="checkbox" class="learned"></td>
      <td><a class="service-link" href="${service.url}" target="_blank">${escapeHtml(service.name)}</a></td>
      <td>${escapeHtml(service.description)}</td>
      <td>${escapeHtml(service.category)}</td>
    `;
    wordTable.appendChild(tr);
  });

  // イベントリスナーを再度設定
  attachEventListeners();
}

// カテゴリオプションを生成
function populateCategories() {
  const categories = [...new Set(servicesData.map(s => s.category))].sort();
  const optionContainer = categoryFilter;
  
  // デフォルトの「全て」は既に存在
  categories.forEach(cat => {
    const option = document.createElement('option');
    option.value = cat;
    option.textContent = cat;
    optionContainer.appendChild(option);
  });
}

// イベントリスナーを設定
function attachEventListeners() {
  if (!wordTable) return;

  // チェックボックス変更時
  wordTable.addEventListener('change', (e) => {
    if (e.target && e.target.classList.contains('learned')) {
      const cb = e.target;
      const row = cb.closest('tr');
      if (cb.checked) {
        row.classList.add('checked-row');
        row.classList.add('row-hidden');
        hiddenRows.add(row);
      } else {
        row.classList.remove('checked-row');
        row.classList.remove('row-hidden');
        hiddenRows.delete(row);
      }
    }
  });
}

// 検索とフィルタリングを適用
function applySearchAndFilter() {
  const q = (searchInput?.value || '').trim().toLowerCase();
  const cat = (categoryFilter?.value || '').trim();

  if (!wordTable) return;
  Array.from(wordTable.querySelectorAll('tr')).forEach(row => {
    const cb = row.querySelector('.learned');
    if (!cb) return;

    // チェック済みはいつも非表示
    if (cb.checked) {
      row.classList.add('row-hidden');
      return;
    }

    // カテゴリフィルタ
    const rowCat = row.getAttribute('data-category') || '';
    if (cat && rowCat !== cat) {
      row.style.display = 'none';
      return;
    }

    // 検索フィルタ
    const name = (row.cells[1].textContent || '').toLowerCase();
    const desc = (row.cells[2].textContent || '').toLowerCase();
    if (q === '' || name.includes(q) || desc.includes(q)) {
      row.style.display = '';
    } else {
      row.style.display = 'none';
    }
  });
}

// 暗記済み単語を編集
function openReviewScreen() {
  reviewTableBody.innerHTML = '';
  if (hiddenRows.size === 0) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td colspan="4" style="color:var(--muted)">暗記済みの単語はありません</td>`;
    reviewTableBody.appendChild(tr);
  } else {
    hiddenRows.forEach(row => {
      const service = row.cells[1].textContent;
      const desc = row.cells[2].textContent;
      const cat = row.cells[3].textContent;
      const newRow = document.createElement('tr');
      newRow.innerHTML = `
        <td style="font-weight:600">${escapeHtml(service)}</td>
        <td>${escapeHtml(desc)}</td>
        <td class="small-muted">${escapeHtml(cat)}</td>
        <td><button class="restore-btn">再表示</button></td>
      `;
      reviewTableBody.appendChild(newRow);

      newRow.querySelector('.restore-btn').addEventListener('click', () => {
        row.classList.remove('checked-row');
        row.classList.remove('row-hidden');
        const cb = row.querySelector('.learned');
        if (cb) { cb.checked = false; }
        hiddenRows.delete(row);
        newRow.remove();
      });
    });
  }

  mainScreen.style.display = 'none';
  reviewScreen.style.display = 'block';
  reviewScreen.setAttribute('aria-hidden', 'false');
}

// 単語帳に戻る
function closeReviewScreen() {
  reviewScreen.style.display = 'none';
  mainScreen.style.display = '';
  reviewScreen.setAttribute('aria-hidden', 'true');
}

// すべて再表示
function restoreAll() {
  Array.from(hiddenRows).forEach(row => {
    const cb = row.querySelector('.learned');
    if (cb) { cb.checked = false; }
    row.classList.remove('checked-row');
    row.classList.remove('row-hidden');
    hiddenRows.delete(row);
  });
  reviewTableBody.innerHTML = `<tr><td colspan="4" style="color:var(--muted)">暗記済みの単語はありません</td></tr>`;
}

// HTML特殊文字をエスケープ
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

// イベントリスナーを登録
if (searchInput) searchInput.addEventListener('input', applySearchAndFilter);
if (categoryFilter) categoryFilter.addEventListener('change', applySearchAndFilter);
if (editBtn) editBtn.addEventListener('click', openReviewScreen);
if (backBtn) backBtn.addEventListener('click', closeReviewScreen);
if (restoreAllBtn) restoreAllBtn.addEventListener('click', restoreAll);

// 初期化
window.addEventListener('DOMContentLoaded', () => {
  loadServices();
});