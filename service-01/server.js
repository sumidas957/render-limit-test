const http = require('http');
const PORT = process.env.PORT || 3000;

// 1MB chunk of payload
const CHUNK = Buffer.alloc(1024 * 1024, 'x');

http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost`);
  const mb = parseInt(url.searchParams.get('mb') || '1', 10);
  const size = Math.min(mb, 100); // cap at 100MB per request

  res.writeHead(200, { 'Content-Type': 'application/octet-stream' });
  for (let i = 0; i < size; i++) res.write(CHUNK);
  res.end();
}).listen(PORT, () => console.log('service-01 listening on port ' + PORT));
