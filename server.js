// Lightweight server using only Node core modules so no npm install is required.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;

const VALID_EXPR = /^[0-9+\-*/().\s]+$/;

function sendJSON(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) });
  res.end(body);
}

function serveStatic(req, res) {
  let pathname = req.url === '/' ? '/index.html' : req.url;
  const filePath = path.join(__dirname, 'public', decodeURIComponent(pathname.replace(/^\//, '')));
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const map = {
      '.html': 'text/html',
      '.js': 'application/javascript',
      '.css': 'text/css',
      '.json': 'application/json',
      '.png': 'image/png',
      '.jpg': 'image/jpeg'
    };
    res.writeHead(200, { 'Content-Type': map[ext] || 'application/octet-stream' });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/compute') {
    let body = '';
    req.on('data', chunk => { body += chunk; if (body.length > 1e6) req.connection.destroy(); });
    req.on('end', () => {
      try {
        const parsed = JSON.parse(body || '{}');
        const expr = parsed.expr;
        if (typeof expr !== 'string') {
          return sendJSON(res, 400, { error: 'Missing or invalid "expr" string in JSON body' });
        }
        if (!VALID_EXPR.test(expr)) {
          return sendJSON(res, 400, { error: 'Expression contains invalid characters' });
        }

        const fn = new Function('return (' + expr + ')');
        const result = fn();
        if (typeof result !== 'number' || !isFinite(result)) {
          return sendJSON(res, 400, { error: 'Expression did not evaluate to a finite number' });
        }
        return sendJSON(res, 200, { result });
      } catch (err) {
        return sendJSON(res, 400, { error: 'Error evaluating expression', details: String(err) });
      }
    });
    return;
  }

  // Serve static files for GET
  if (req.method === 'GET') {
    serveStatic(req, res);
    return;
  }

  res.writeHead(405, { 'Content-Type': 'text/plain' });
  res.end('Method not allowed');
});

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
