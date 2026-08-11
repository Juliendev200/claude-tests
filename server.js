import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { addTodo, removeTodo, toggleTodo, listTodos, filterTodos } from './lib/todos.js';

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = join(import.meta.dirname, 'public');

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

// État en mémoire : réinitialisé à chaque redémarrage du serveur.
let todos = [];

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (chunks.length === 0) return {};
  return JSON.parse(Buffer.concat(chunks).toString('utf-8'));
}

async function handleApi(req, res, url) {
  // /api/todos?filter=all|active|done
  if (url.pathname === '/api/todos' && req.method === 'GET') {
    const filter = url.searchParams.get('filter') ?? 'all';
    try {
      sendJson(res, 200, filterTodos(listTodos(todos), filter));
    } catch (err) {
      sendJson(res, 400, { error: err.message });
    }
    return true;
  }

  if (url.pathname === '/api/todos' && req.method === 'POST') {
    try {
      const { text } = await readJsonBody(req);
      todos = addTodo(todos, text ?? '');
      sendJson(res, 201, listTodos(todos));
    } catch (err) {
      sendJson(res, 400, { error: err.message });
    }
    return true;
  }

  // /api/todos/:id and /api/todos/:id/toggle
  const match = url.pathname.match(/^\/api\/todos\/([^/]+)(\/toggle)?$/);
  if (match) {
    const [, id, isToggle] = match;

    if (isToggle && req.method === 'POST') {
      todos = toggleTodo(todos, id);
      sendJson(res, 200, listTodos(todos));
      return true;
    }

    if (!isToggle && req.method === 'DELETE') {
      todos = removeTodo(todos, id);
      sendJson(res, 200, listTodos(todos));
      return true;
    }
  }

  return false;
}

async function serveStatic(req, res) {
  const path = req.url === '/' ? '/index.html' : req.url;
  const filePath = join(PUBLIC_DIR, path);

  // Empêche de sortir du dossier public/
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  try {
    const content = await readFile(filePath);
    const type = CONTENT_TYPES[extname(filePath)] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type });
    res.end(content);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404 Not Found');
  }
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname.startsWith('/api/')) {
    const handled = await handleApi(req, res, url);
    if (!handled) sendJson(res, 404, { error: 'Not found' });
    return;
  }

  serveStatic(req, res);
});

server.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
