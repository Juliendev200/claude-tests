const listEl = document.getElementById('todo-list');
const formEl = document.getElementById('todo-form');
const inputEl = document.getElementById('todo-input');
const filterButtons = document.querySelectorAll('#todo-filters button');

let currentFilter = 'all';

async function fetchTodos() {
  const res = await fetch(`/api/todos?filter=${currentFilter}`);
  const todos = await res.json();
  render(todos);
}

function render(todos) {
  listEl.innerHTML = '';
  for (const todo of todos) {
    const li = document.createElement('li');
    li.className = todo.done ? 'done' : '';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.done;
    checkbox.addEventListener('change', () => toggleTodo(todo.id));

    const label = document.createElement('span');
    label.textContent = todo.text;

    const removeBtn = document.createElement('button');
    removeBtn.textContent = '✕';
    removeBtn.addEventListener('click', () => deleteTodo(todo.id));

    li.append(checkbox, label, removeBtn);
    listEl.append(li);
  }
}

async function addTodoRequest(text) {
  await fetch('/api/todos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  fetchTodos();
}

async function toggleTodo(id) {
  await fetch(`/api/todos/${id}/toggle`, { method: 'POST' });
  fetchTodos();
}

async function deleteTodo(id) {
  await fetch(`/api/todos/${id}`, { method: 'DELETE' });
  fetchTodos();
}

formEl.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = inputEl.value.trim();
  if (!text) return;
  addTodoRequest(text);
  inputEl.value = '';
});

for (const button of filterButtons) {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;
    for (const btn of filterButtons) btn.classList.toggle('active', btn === button);
    fetchTodos();
  });
}

fetchTodos();
