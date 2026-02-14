// ── Themes ───────────────────────────────────────
const themes = ['midnight', 'navy'];
let currentTheme = localStorage.getItem('theme') || 'midnight';
document.documentElement.setAttribute('data-theme', currentTheme);

const themeBtn = document.getElementById('theme-btn');
themeBtn.addEventListener('click', () => {
  currentTheme = currentTheme === 'midnight' ? 'navy' : 'midnight';
  document.documentElement.setAttribute('data-theme', currentTheme);
  localStorage.setItem('theme', currentTheme);
});

// ── State ────────────────────────────────────────
// Each todo: { text: string, description: string|null, date: string|null, urgency: 'high'|'medium'|'low' }
let todos = JSON.parse(localStorage.getItem('todos') || '[]')
  .map((t) => (typeof t === 'string' ? { text: t, description: null, date: null, urgency: 'medium' } : { description: null, ...t }))
  .filter((t) => t && t.text);

// ── DOM refs ─────────────────────────────────────
const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const descInput = document.getElementById('todo-desc');
const dateInput = document.getElementById('todo-date');
const urgencySelect = document.getElementById('todo-urgency');
const list = document.getElementById('todo-list');
const emptyState = document.getElementById('empty-state');
const toggleBtn = document.getElementById('toggle-form-btn');

// ── Toggle form visibility ──────────────────────
toggleBtn.addEventListener('click', () => {
  toggleBtn.classList.add('hidden');
  form.classList.remove('form-hidden');
  input.focus();
});

function collapseForm() {
  form.classList.add('form-hidden');
  toggleBtn.classList.remove('hidden');
}

// ── Urgency order for sorting ────────────────────
const urgencyOrder = { high: 0, medium: 1, low: 2 };

// ── Render ───────────────────────────────────────
function render() {
  list.innerHTML = '';

  // Sort: high → medium → low
  const sorted = [...todos]
    .map((t, i) => ({ ...t, originalIndex: i }))
    .sort((a, b) => urgencyOrder[a.urgency] - urgencyOrder[b.urgency]);

  sorted.forEach((todo) => {
    const li = document.createElement('li');
    li.className = 'todo-item';

    const metaParts = [];
    if (todo.date) {
      metaParts.push(`<span class="todo-date">${formatDate(todo.date)}</span>`);
    }

    li.innerHTML = `
      <label class="todo-check">
        <input type="checkbox" data-index="${todo.originalIndex}" />
        <span class="checkmark"></span>
      </label>
      <div class="todo-content">
        <span class="todo-text">${escapeHTML(todo.text)}</span>
        ${metaParts.length ? `<div class="todo-meta">${metaParts.join('')}</div>` : ''}
      </div>
      <span class="urgency-badge ${todo.urgency}">${todo.urgency}</span>
      ${todo.description ? `<div class="todo-description">${escapeHTML(todo.description)}</div>` : ''}
    `;

    list.appendChild(li);
  });

  emptyState.classList.toggle('hidden', todos.length > 0);
}

// ── Add ──────────────────────────────────────────
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  todos.push({
    text,
    description: descInput.value.trim() || null,
    date: dateInput.value || null,
    urgency: urgencySelect.value,
  });

  save();
  render();
  input.value = '';
  descInput.value = '';
  dateInput.value = '';
  urgencySelect.value = 'medium';
  collapseForm();
});

// ── Toggle description on click ─────────────────
list.addEventListener('click', (e) => {
  // Don't toggle when clicking the checkbox
  if (e.target.type === 'checkbox') return;
  const item = e.target.closest('.todo-item');
  if (item && item.querySelector('.todo-description')) {
    item.classList.toggle('expanded');
  }
});

// ── Complete (erase) ─────────────────────────────
list.addEventListener('change', (e) => {
  if (e.target.type !== 'checkbox') return;

  const index = parseInt(e.target.dataset.index, 10);
  const item = e.target.closest('.todo-item');

  item.classList.add('removing');
  setTimeout(() => {
    todos.splice(index, 1);
    save();
    render();
  }, 250);
});

// ── Helpers ──────────────────────────────────────
function save() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function formatDate(dateStr) {
  const [year, month, day] = dateStr.split('-');
  return `${month}/${day}/${year}`;
}

// ── Init ─────────────────────────────────────────
render();
