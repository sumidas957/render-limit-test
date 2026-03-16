const http = require('http');
const PORT = process.env.PORT || 3000;
http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Hello from service-24\n');
}).listen(PORT, () => console.log('service-24 listening on port ' + PORT));
