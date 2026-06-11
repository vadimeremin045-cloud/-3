'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const createApp = require('../src/app');

function createFakeDb(initialItems = []) {
  const items = initialItems.map((item) => ({ ...item }));
  let nextId = items.reduce((max, item) => Math.max(max, item.id), 0) + 1;

  return {
    async execute(sql, params = []) {
      if (sql.startsWith('SELECT id, name, `desc` FROM Items ORDER BY')) {
        return [items.map((item) => ({ ...item }))];
      }

      if (sql.startsWith('INSERT INTO Items')) {
        const item = { id: nextId++, name: params[0], desc: params[1] };
        items.push(item);
        return [{ insertId: item.id, affectedRows: 1 }];
      }

      if (sql.startsWith('SELECT id, name, `desc` FROM Items WHERE')) {
        return [[...items.filter((item) => item.id === params[0]).map((item) => ({ ...item }))]];
      }

      if (sql.startsWith('DELETE FROM Items')) {
        const index = items.findIndex((item) => item.id === params[0]);
        if (index === -1) return [{ affectedRows: 0 }];
        items.splice(index, 1);
        return [{ affectedRows: 1 }];
      }

      if (sql.startsWith('UPDATE Items')) {
        const item = items.find((entry) => entry.id === params[2]);
        if (!item) return [{ affectedRows: 0 }];
        item.name = params[0];
        item.desc = params[1];
        return [{ affectedRows: 1 }];
      }

      throw new Error(`Unexpected SQL in test: ${sql}`);
    }
  };
}

async function withServer(db, callback) {
  const app = createApp(db);
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();

  try {
    await callback(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
}

test('CRUD routes return the required JSON values', async () => {
  const db = createFakeDb();

  await withServer(db, async (baseUrl) => {
    let response = await fetch(`${baseUrl}/addItem?name=First&desc=Description`, {
      method: 'POST'
    });
    assert.deepEqual(await response.json(), {
      id: 1,
      name: 'First',
      desc: 'Description'
    });

    response = await fetch(`${baseUrl}/getAllItems`);
    assert.deepEqual(await response.json(), [
      { id: 1, name: 'First', desc: 'Description' }
    ]);

    response = await fetch(
      `${baseUrl}/updateItem?id=1&name=Updated&desc=New%20description`,
      { method: 'POST' }
    );
    assert.deepEqual(await response.json(), {
      id: 1,
      name: 'Updated',
      desc: 'New description'
    });

    response = await fetch(`${baseUrl}/deleteItem?id=1`, { method: 'POST' });
    assert.deepEqual(await response.json(), {
      id: 1,
      name: 'Updated',
      desc: 'New description'
    });
  });
});

test('invalid parameters return null and missing items return an empty object', async () => {
  const db = createFakeDb();

  await withServer(db, async (baseUrl) => {
    let response = await fetch(`${baseUrl}/addItem?name=&desc=text`, {
      method: 'POST'
    });
    assert.equal(await response.json(), null);

    response = await fetch(`${baseUrl}/deleteItem?id=abc`, { method: 'POST' });
    assert.equal(await response.json(), null);

    response = await fetch(
      `${baseUrl}/updateItem?id=999&name=Name&desc=Description`,
      { method: 'POST' }
    );
    assert.deepEqual(await response.json(), {});
  });
});
