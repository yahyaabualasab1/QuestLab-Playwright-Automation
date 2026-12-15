require('./environment.cjs');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const filename = 'questlab_qa_training_sandbox.html';
const application = fs.readFileSync(path.join(__dirname, '..', 'app', filename));
const server = http.createServer((request, response) => {
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' });
    response.end();
    return;
  }
  const pathname = new URL(request.url, 'http://127.0.0.1:3000').pathname;
  if (pathname !== '/' && pathname !== `/${filename}`) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found');
    return;
  }
  response.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Length': application.length,
    'Cache-Control': 'no-store',
  });
  response.end(request.method === 'HEAD' ? undefined : application);
});

server.on('error', error => {
  console.error(`QuestLab server: ${error.message}`);
  process.exitCode = 1;
});
server.listen(3000, '127.0.0.1', () => {
  console.log('QuestLab available at http://127.0.0.1:3000/');
});
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close());
}
