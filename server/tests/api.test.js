const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../index');

function listen(serverApp) {
  return new Promise((resolve) => {
    const server = serverApp.listen(0, () => resolve(server));
  });
}

test('creates transfer and uploads/downloads one chunk', async () => {
  const server = await listen(app);
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  const created = await fetch(`${base}/api/transfers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      files: [{ filename: 'hello.bin', size: 32, chunkSize: 16, totalChunks: 2 }],
    }),
  });

  assert.equal(created.status, 201);
  const transfer = await created.json();

  const chunkData = Buffer.from('1234567890123456');
  const put = await fetch(`${base}/api/transfers/${transfer.transferId}/chunks?fileIndex=0&chunkIndex=0`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/octet-stream' },
    body: chunkData,
  });
  assert.equal(put.status, 200);

  const get = await fetch(`${base}/api/transfers/${transfer.transferId}/chunks?fileIndex=0&chunkIndex=0`);
  assert.equal(get.status, 200);
  const downloaded = Buffer.from(await get.arrayBuffer());
  assert.equal(downloaded.toString(), chunkData.toString());

  server.close();
});
