import test from 'node:test';
import assert from 'node:assert/strict';
import { addTodo, removeTodo, toggleTodo, listTodos, filterTodos } from '../lib/todos.js';

test('addTodo ajoute une tâche non terminée', () => {
  const todos = addTodo([], 'Acheter du pain');
  assert.equal(todos.length, 1);
  assert.equal(todos[0].text, 'Acheter du pain');
  assert.equal(todos[0].done, false);
});

test('addTodo rejette un texte vide', () => {
  assert.throws(() => addTodo([], '   '));
});

test('removeTodo retire la tâche correspondante', () => {
  const todos = addTodo([], 'Tâche à supprimer');
  const [todo] = todos;
  assert.equal(removeTodo(todos, todo.id).length, 0);
});

test('toggleTodo inverse l’état done', () => {
  const todos = addTodo([], 'Tâche à cocher');
  const [todo] = todos;
  const toggled = toggleTodo(todos, todo.id);
  assert.equal(toggled[0].done, true);
  const toggledAgain = toggleTodo(toggled, todo.id);
  assert.equal(toggledAgain[0].done, false);
});

test('listTodos renvoie la liste telle quelle', () => {
  const todos = addTodo([], 'Une tâche');
  assert.deepEqual(listTodos(todos), todos);
});

test('filterTodos "all" renvoie toutes les tâches', () => {
  let todos = addTodo([], 'Tâche 1');
  todos = addTodo(todos, 'Tâche 2');
  assert.equal(filterTodos(todos, 'all').length, 2);
});

test('filterTodos "active" ne renvoie que les tâches non terminées', () => {
  let todos = addTodo([], 'Active');
  todos = addTodo(todos, 'Terminée');
  todos = toggleTodo(todos, todos[1].id);
  const active = filterTodos(todos, 'active');
  assert.equal(active.length, 1);
  assert.equal(active[0].text, 'Active');
});

test('filterTodos "done" ne renvoie que les tâches terminées', () => {
  let todos = addTodo([], 'Active');
  todos = addTodo(todos, 'Terminée');
  todos = toggleTodo(todos, todos[1].id);
  const done = filterTodos(todos, 'done');
  assert.equal(done.length, 1);
  assert.equal(done[0].text, 'Terminée');
});

test('filterTodos rejette un filtre inconnu', () => {
  assert.throws(() => filterTodos([], 'nope'));
});
