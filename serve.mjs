import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
createServer(async (req, res) => {
    const path = req.url === '/' ? 'index.html' : req.url.slice(1);
    if (!['index.html', 'app.mjs', 'scenarios.mjs', 'model.mjs', 'engine.mjs', 'mus.mjs'].includes(path)) {
        res.writeHead(404).end(); return;
    }
    try {
        const data = await readFile(new URL(path, import.meta.url));
        res.setHeader('Content-Type', path.endsWith('html') ? 'text/html; charset=utf-8' : 'text/javascript');
        res.end(data);
    } catch { res.writeHead(404).end('Missing file') }
}).listen(4173, '127.0.0.1', () => console.log('http://127.0.0.1:4173'));
