// ── Greeting & Clock ──────────────────────────────────────────────────────────

function updateClock() {
  const now = new Date();
  const hour = now.getHours();

  const greeting =
    hour < 12 ? 'Good Morning' :
    hour < 17 ? 'Good Afternoon' :
    hour < 21 ? 'Good Evening' : 'Good Night';

  document.getElementById('greeting').textContent = greeting + '!';

  const dateStr = now.toLocaleDateString(undefined, {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
  const timeStr = now.toLocaleTimeString(undefined, {
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  });

  document.getElementById('current-date').textContent = dateStr;
  document.getElementById('current-time').textContent = timeStr;
}

updateClock();
setInterval(updateClock, 1000);


// ── Focus Timer ───────────────────────────────────────────────────────────────

const FOCUS_MINUTES = 25;
let timerSeconds = FOCUS_MINUTES * 60;
let timerInterval = null;
let timerRunning = false;

const timerDisplay = document.getElementById('timer-display');
const btnStart = document.getElementById('btn-start');
const btnStop  = document.getElementById('btn-stop');
const btnReset = document.getElementById('btn-reset');

function formatTime(s) {
  const m = Math.floor(s / 60).toString().padStart(2, '0');
  const sec = (s % 60).toString().padStart(2, '0');
  return `${m}:${sec}`;
}

function renderTimer() {
  timerDisplay.textContent = formatTime(timerSeconds);
}

btnStart.addEventListener('click', () => {
  if (timerRunning) return;
  timerRunning = true;
  timerInterval = setInterval(() => {
    if (timerSeconds <= 0) {
      clearInterval(timerInterval);
      timerRunning = false;
      timerDisplay.textContent = 'Done!';
      return;
    }
    timerSeconds--;
    renderTimer();
  }, 1000);
});

btnStop.addEventListener('click', () => {
  clearInterval(timerInterval);
  timerRunning = false;
});

btnReset.addEventListener('click', () => {
  clearInterval(timerInterval);
  timerRunning = false;
  timerSeconds = FOCUS_MINUTES * 60;
  renderTimer();
});


// ── To-Do List ────────────────────────────────────────────────────────────────

let todos = JSON.parse(localStorage.getItem('todos') || '[]');

function saveTodos() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

function renderTodos() {
  const list = document.getElementById('todo-list');
  list.innerHTML = '';
  todos.forEach((todo, i) => {
    const li = document.createElement('li');
    li.className = 'todo-item' + (todo.done ? ' done' : '');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.done;
    checkbox.setAttribute('aria-label', 'Mark task done');
    checkbox.addEventListener('change', () => {
      todos[i].done = checkbox.checked;
      saveTodos();
      renderTodos();
    });

    const span = document.createElement('span');
    span.className = 'task-text';
    span.textContent = todo.text;

    const actions = document.createElement('div');
    actions.className = 'item-actions';

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.setAttribute('aria-label', 'Edit task');
    editBtn.addEventListener('click', () => openEditModal(i));

    const delBtn = document.createElement('button');
    delBtn.textContent = 'Delete';
    delBtn.setAttribute('aria-label', 'Delete task');
    delBtn.addEventListener('click', () => {
      todos.splice(i, 1);
      saveTodos();
      renderTodos();
    });

    actions.append(editBtn, delBtn);
    li.append(checkbox, span, actions);
    list.appendChild(li);
  });
}

document.getElementById('btn-add-todo').addEventListener('click', addTodo);
document.getElementById('todo-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') addTodo();
});

function addTodo() {
  const input = document.getElementById('todo-input');
  const text = input.value.trim();
  if (!text) return;

  // Prevent duplicate tasks (case-insensitive)
  const isDuplicate = todos.some(t => t.text.toLowerCase() === text.toLowerCase());
  if (isDuplicate) {
    input.classList.add('input-error');
    input.placeholder = 'Task already exists!';
    setTimeout(() => {
      input.classList.remove('input-error');
      input.placeholder = 'Add a new task...';
    }, 2000);
    return;
  }

  todos.push({ text, done: false });
  saveTodos();
  renderTodos();
  input.value = '';
}

// Edit modal
let editIndex = null;

function openEditModal(i) {
  editIndex = i;
  document.getElementById('edit-input').value = todos[i].text;
  document.getElementById('edit-modal').classList.remove('hidden');
  document.getElementById('edit-input').focus();
}

document.getElementById('btn-save-edit').addEventListener('click', () => {
  const val = document.getElementById('edit-input').value.trim();
  if (val && editIndex !== null) {
    // Prevent renaming to an existing task (case-insensitive, skip self)
    const isDuplicate = todos.some((t, i) => i !== editIndex && t.text.toLowerCase() === val.toLowerCase());
    if (isDuplicate) {
      const editInput = document.getElementById('edit-input');
      editInput.classList.add('input-error');
      setTimeout(() => editInput.classList.remove('input-error'), 2000);
      return;
    }
    todos[editIndex].text = val;
    saveTodos();
    renderTodos();
  }
  closeModal();
});

document.getElementById('btn-cancel-edit').addEventListener('click', closeModal);

document.getElementById('edit-modal').addEventListener('click', e => {
  if (e.target === document.getElementById('edit-modal')) closeModal();
});

document.getElementById('edit-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') document.getElementById('btn-save-edit').click();
  if (e.key === 'Escape') closeModal();
});

function closeModal() {
  document.getElementById('edit-modal').classList.add('hidden');
  editIndex = null;
}

renderTodos();


// ── Quick Links ───────────────────────────────────────────────────────────────

let links = JSON.parse(localStorage.getItem('quicklinks') || '[]');

function saveLinks() {
  localStorage.setItem('quicklinks', JSON.stringify(links));
}

function renderLinks() {
  const list = document.getElementById('links-list');
  list.innerHTML = '';
  links.forEach((link, i) => {
    const li = document.createElement('li');
    li.className = 'link-item';

    // Favicon
    const favicon = document.createElement('img');
    favicon.src = `https://www.google.com/s2/favicons?sz=16&domain=${encodeURIComponent(link.url)}`;
    favicon.alt = '';
    favicon.width = 16;
    favicon.height = 16;
    favicon.className = 'link-favicon';

    // Clickable button that opens the URL
    const linkBtn = document.createElement('button');
    linkBtn.type = 'button';
    linkBtn.className = 'link-btn';
    linkBtn.textContent = link.name || link.url;
    linkBtn.setAttribute('aria-label', `Open ${link.name || link.url} in new tab`);
    linkBtn.addEventListener('click', () => {
      window.open(link.url, '_blank', 'noopener,noreferrer');
    });

    // Remove button
    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.textContent = '✕';
    delBtn.className = 'link-remove-btn';
    delBtn.setAttribute('aria-label', `Remove ${link.name || link.url}`);
    delBtn.addEventListener('click', () => {
      links.splice(i, 1);
      saveLinks();
      renderLinks();
    });

    li.append(favicon, linkBtn, delBtn);
    list.appendChild(li);
  });
}

document.getElementById('btn-add-link').addEventListener('click', addLink);
document.getElementById('link-url').addEventListener('keydown', e => {
  if (e.key === 'Enter') addLink();
});

function addLink() {
  const nameInput = document.getElementById('link-name');
  const urlInput  = document.getElementById('link-url');
  let url = urlInput.value.trim();
  const name = nameInput.value.trim();
  if (!url) return;
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  links.push({ name: name || url, url });
  saveLinks();
  renderLinks();
  nameInput.value = '';
  urlInput.value = '';
}

renderLinks();
