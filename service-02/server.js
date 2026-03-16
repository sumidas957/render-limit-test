const http = require('http');
const https = require('https');

const PORT = process.env.PORT || 3000;
const TARGET = process.env.TARGET_URL || 'https://service-01.onrender-staging.com/?mb=10';

function fetchTarget() {
  const lib = TARGET.startsWith('https') ? https : http;
  return new Promise((resolve, reject) => {
    let bytes = 0;
    lib.get(TARGET, (res) => {
      res.on('data', (chunk) => { bytes += chunk.length; });
      res.on('end', () => resolve(bytes));
    }).on('error', reject);
  });
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost`);

  if (url.pathname === '/pump') {
    const rounds = parseInt(url.searchParams.get('rounds') || '10', 10);
    let total = 0;
    for (let i = 0; i < rounds; i++) {
      total += await fetchTarget();
    }
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end(`Fetched ${rounds} rounds, ${(total / 1024 / 1024).toFixed(1)} MB total from ${TARGET}\n`);
  } else {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Use /pump?rounds=N to generate bandwidth\n');
  }
}).listen(PORT, () => console.log('service-02 (caller) listening on port ' + PORT));
