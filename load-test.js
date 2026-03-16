#!/usr/bin/env node
// Usage: node load-test.js <service-url> [target-gb] [concurrency]
// Example: node load-test.js https://service-01.onrender.com 5 10

const https = require('https');
const http = require('http');

const url = process.argv[2];
const targetGB = parseFloat(process.argv[3] || '5');
const concurrency = parseInt(process.argv[4] || '10', 10);
const MB_PER_REQUEST = 10;

if (!url) {
  console.error('Usage: node load-test.js <service-url> [target-gb] [concurrency]');
  process.exit(1);
}

const targetBytes = targetGB * 1024 * 1024 * 1024;
const requestUrl = `${url}?mb=${MB_PER_REQUEST}`;
let totalBytes = 0;
let totalRequests = 0;
let active = 0;
let done = false;

function formatGB(bytes) {
  return (bytes / (1024 ** 3)).toFixed(3);
}

function makeRequest() {
  if (done) return;
  active++;
  const lib = requestUrl.startsWith('https') ? https : http;
  const req = lib.get(requestUrl, (res) => {
    res.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes >= targetBytes && !done) {
        done = true;
        console.log(`\nTarget reached: ${formatGB(totalBytes)} GB in ${totalRequests} requests`);
        process.exit(0);
      }
    });
    res.on('end', () => {
      totalRequests++;
      active--;
      if (!done) makeRequest();
    });
  });
  req.on('error', (err) => {
    console.error('Request error:', err.message);
    active--;
    if (!done) setTimeout(makeRequest, 1000);
  });
}

console.log(`Targeting ${targetGB} GB against ${url} with concurrency ${concurrency}`);
console.log(`Each request fetches ${MB_PER_REQUEST} MB — need ~${Math.ceil(targetGB * 1024 / MB_PER_REQUEST)} requests\n`);

// Progress reporter
setInterval(() => {
  process.stdout.write(`\r${formatGB(totalBytes)} GB / ${targetGB} GB  (${totalRequests} reqs, ${active} active)`);
}, 500);

for (let i = 0; i < concurrency; i++) makeRequest();
