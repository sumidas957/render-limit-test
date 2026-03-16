const http = require('http');
const PORT = process.env.PORT || 3000;
http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Hello from service-15\n');
}).listen(PORT, () => console.log('service-15 listening on port ' + PORT));
