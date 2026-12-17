import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { test } from 'node:test';
import mongoose from 'mongoose';
import app from '../app.js';
import Bug from '../models/Bug.js';

const input = { title: 'Login fails', description: 'Submit returns an error' };

test('Bug trims text, applies defaults and enforces schema limits', async () => {
  const bug = new Bug({ title: '  Login fails ', description: '  Details ' });
  await bug.validate();
  assert.equal(bug.title, 'Login fails');
  assert.equal(bug.description, 'Details');
  assert.equal(bug.priority, 'Medium');
  assert.equal(bug.status, 'Open');

  await new Bug({ title: 'a'.repeat(100), description: 'b'.repeat(2000) }).validate();
  for (const fields of [
    { title: ' ' }, { description: '' }, { title: 'a'.repeat(101) },
    { description: 'b'.repeat(2001) }, { priority: 'Critical' }, { status: 'Closed' },
  ]) {
    await assert.rejects(new Bug({ ...input, ...fields }).validate(), mongoose.Error.ValidationError);
  }
});

async function startApi(t) {
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port + '/api';

  return async (method, path, expected, body) => {
    const response = await fetch(base + path, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    });
    const text = await response.text();
    assert.equal(response.status, expected, method + ' ' + path + ' ' + text);
    if (expected === 204) {
      assert.equal(text, '');
      return;
    }
    const data = JSON.parse(text);
    if (expected >= 400 && path.startsWith('/bugs')) {
      assert.deepEqual(Object.keys(data), ['error']);
      assert.equal(typeof data.error, 'string');
    }
    return data;
  };
}

test('API rejects invalid requests and hides internal errors', async t => {
  const request = await startApi(t);
  assert.deepEqual(await request('GET', '/health', 200), { success: true });
  assert.deepEqual(await request('GET', '/health/db', 503), { success: false });

  for (const body of [
    '{', 'null', [], {}, { title: 'Missing description' }, { description: 'Missing title' },
    { ...input, title: 42 }, { ...input, description: false }, { ...input, priority: null },
    { ...input, status: ['Open'] }, { ...input, extra: 'field' }, { ...input, _id: 'x' },
    { ...input, title: ' ' }, { ...input, status: 'Done' }, { ...input, priority: 'Urgent' },
  ]) {
    await request('POST', '/bugs', 400, body);
  }
  for (const method of ['GET', 'PATCH', 'DELETE']) {
    await request(method, '/bugs/' + 'z'.repeat(24), 400, method === 'PATCH' ? input : undefined);
  }

  t.mock.method(Bug, 'findById', () => { throw new Error('private database details'); });
  const result = await request('GET', '/bugs/' + new mongoose.Types.ObjectId(), 500);
  assert.deepEqual(result, { error: 'Internal server error' });
});

test('CRUD uses only a fresh local test database', async t => {
  const dbName = 'bugtrack_test_' + randomUUID().replaceAll('-', '');
  const connection = mongoose.connection;
  assert.equal(connection.readyState, mongoose.STATES.disconnected);
  // Never use the application URI or clean up a database chosen by the environment.
  t.after(async () => {
    try {
      if (connection.db?.databaseName === dbName) {
        await connection.db.dropDatabase();
      }
    } finally {
      await mongoose.disconnect();
    }
  });
  await mongoose.connect('mongodb://127.0.0.1:27017/' + dbName, {
    serverSelectionTimeoutMS: 5000,
  });
  assert.equal(connection.db.databaseName, dbName);
  const request = await startApi(t);
  assert.deepEqual(await request('GET', '/health/db', 200), { success: true });
  assert.deepEqual(await request('GET', '/bugs', 200), []);

  const first = await request('POST', '/bugs', 201, {
    title: '  Login fails ', description: ' Submit returns an error ',
  });
  assert.equal(first.title, input.title);
  assert.equal(first.description, input.description);
  assert.equal(first.priority, 'Medium');
  assert.equal(first.status, 'Open');
  assert.ok(Number.isFinite(Date.parse(first.createdAt)));
  assert.ok(Number.isFinite(Date.parse(first.updatedAt)));

  const second = await request('POST', '/bugs', 201, { ...input, priority: 'Low' });
  const list = await request('GET', '/bugs', 200);
  assert.deepEqual(list.map(bug => bug._id), [second._id, first._id]);

  const path = '/bugs/' + first._id;
  for (const patch of [
    {}, [], { $set: { title: 'injected' } }, { title: 'new', createdAt: 'fake' },
    { title: null }, { description: {} }, { priority: 'critical' }, { status: 'closed' },
    { title: ' ' }, { description: ' ' }, { title: 'a'.repeat(101) },
    { description: 'a'.repeat(2001) },
  ]) {
    await request('PATCH', path, 400, patch);
  }
  assert.deepEqual(await request('GET', path, 200), first);
  const updated = await request('PATCH', path, 200, { status: 'In Progress', priority: 'High' });
  assert.equal(updated.status, 'In Progress');
  assert.equal(updated.priority, 'High');
  assert.equal(updated.title, first.title);
  assert.equal(updated.createdAt, first.createdAt);
  assert.deepEqual(await request('GET', path, 200), updated);
  await request('DELETE', path, 204);
  await request('GET', path, 404);
  await request('PATCH', path, 404, { status: 'Resolved' });
  await request('DELETE', path, 404);
  assert.deepEqual(await request('GET', '/bugs', 200), [second]);
});
