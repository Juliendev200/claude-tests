import { randomUUID } from 'node:crypto';

/**
 * Logique métier pure de la liste de tâches.
 * Chaque fonction reçoit une liste et renvoie une NOUVELLE liste,
 * sans effet de bord — ce qui les rend faciles à tester.
 */

export function addTodo(todos, text) {
  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error('Le texte de la tâche ne peut pas être vide');
  }
  return [...todos, { id: randomUUID(), text: trimmed, done: false }];
}

export function removeTodo(todos, id) {
  return todos.filter((todo) => todo.id !== id);
}

export function toggleTodo(todos, id) {
  return todos.map((todo) =>
    todo.id === id ? { ...todo, done: !todo.done } : todo
  );
}

export function listTodos(todos) {
  return todos;
}

const VALID_FILTERS = new Set(['all', 'active', 'done']);

export function filterTodos(todos, filter = 'all') {
  if (!VALID_FILTERS.has(filter)) {
    throw new Error(`Filtre inconnu : ${filter}`);
  }
  if (filter === 'active') return todos.filter((todo) => !todo.done);
  if (filter === 'done') return todos.filter((todo) => todo.done);
  return todos;
}
