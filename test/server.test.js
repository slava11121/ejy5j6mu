import test from 'node:test';
import assert from 'node:assert/strict';
import { buildApp } from '../server.js';

test('GET /users renders the users list with Pug', async () => {
  const app = buildApp({ logger: false });
  try {
    const response = await app.inject({ method: 'GET', url: '/users' });
    assert.equal(response.statusCode, 200);
    assert.match(response.headers['content-type'], /text\/html/);
    assert.match(response.body, /Иван Иванов/);
    assert.match(response.body, /ivan@example\.com/);
  } finally {
    await app.close();
  }
});

test('GET /users/create renders the create form', async () => {
  const app = buildApp({ logger: false });
  try {
    const response = await app.inject({ method: 'GET', url: '/users/create' });
    assert.equal(response.statusCode, 200);
    assert.match(response.body, /action="\/users"/);
    assert.match(response.body, /name="name"/);
    assert.match(response.body, /name="email"/);
  } finally {
    await app.close();
  }
});

test('POST /users adds a user and redirects to the list', async () => {
  const app = buildApp({ logger: false, users: [] });
  try {
    const response = await app.inject({
      method: 'POST',
      url: '/users',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      payload: 'name=New+User&email=new%40example.com',
    });
    assert.equal(response.statusCode, 303);
    assert.equal(response.headers.location, '/users');

    const listResponse = await app.inject({ method: 'GET', url: '/users' });
    assert.match(listResponse.body, /New User/);
    assert.match(listResponse.body, /new@example\.com/);
  } finally {
    await app.close();
  }
});

test('POST /users validates required fields', async () => {
  const app = buildApp({ logger: false });
  try {
    const response = await app.inject({
      method: 'POST',
      url: '/users',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      payload: 'name=&email=',
    });
    assert.equal(response.statusCode, 400);
    assert.match(response.body, /Заполните имя и электронную почту/);
  } finally {
    await app.close();
  }
});

test('GET /static/styles.css serves a static asset', async () => {
  const app = buildApp({ logger: false });
  try {
    const response = await app.inject({ method: 'GET', url: '/static/styles.css' });
    assert.equal(response.statusCode, 200);
    assert.match(response.headers['content-type'], /text\/css/);
  } finally {
    await app.close();
  }
});
