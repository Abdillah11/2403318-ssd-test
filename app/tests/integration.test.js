const http = require('http');
const assert = require('assert');

function request(method, path, body) {
  return new Promise((resolve, reject) => {
    const data = body ? new URLSearchParams(body).toString() : null;
    const req = http.request({
      hostname: 'localhost',
      port: 3000,
      path,
      method,
      headers: data ? { 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': Buffer.byteLength(data) } : {},
    }, (res) => {
      let responseBody = '';
      res.on('data', (chunk) => (responseBody += chunk));
      res.on('end', () => resolve({ status: res.statusCode, body: responseBody }));
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function runTests() {
  const home = await request('GET', '/');
  assert.strictEqual(home.status, 200);
  console.log('PASS: home page loads');

  const weak = await request('POST', '/', { username: 'testuser', password: 'short1' });
  assert.ok(weak.body.includes('at least 10 characters'));
  console.log('PASS: weak password rejected');

  const strong = await request('POST', '/', { username: 'testuser', password: 'Xk9mQ2vRp7z' });
  assert.ok(strong.body.includes('Welcome'));
  console.log('PASS: strong password accepted');

  console.log('All integration tests passed');
}

runTests().catch((err) => {
  console.error('Integration test failed:', err);
  process.exit(1);
});