import Fastify from 'fastify';
import fastifyStatic from 'fastify-static';
import formbody from 'fastify-formbody';
import pointOfView from 'point-of-view';
import pug from 'pug';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const initialUsers = [
  { id: 1, name: 'Иван Иванов', email: 'ivan@example.com' },
  { id: 2, name: 'Мария Петрова', email: 'maria@example.com' },
  { id: 3, name: 'Алексей Сидоров', email: 'alex@example.com' },
];

export function buildApp(options = {}) {
  const app = Fastify({ logger: options.logger ?? true });
  const users = (options.users ?? initialUsers).map((user) => ({ ...user }));

  app.register(fastifyStatic, {
    root: path.join(__dirname, 'public'),
    prefix: '/static/',
  });

  app.register(formbody);

  app.register(pointOfView, {
    engine: { pug },
    root: path.join(__dirname, 'views'),
  });

  app.get('/users', async (request, reply) => reply.view('users/index.pug', { users }));

  app.get('/users/create', async (request, reply) => reply.view('users/create.pug', {
    user: {},
    error: null,
  }));

  app.post('/users', async (request, reply) => {
    const name = String(request.body?.name ?? '').trim();
    const email = String(request.body?.email ?? '').trim();

    if (!name || !email) {
      return reply.code(400).view('users/create.pug', {
        user: { name, email },
        error: 'Заполните имя и электронную почту.',
      });
    }

    const nextId = users.reduce((maxId, user) => Math.max(maxId, user.id), 0) + 1;
    users.push({ id: nextId, name, email });

    return reply.code(303).redirect('/users');
  });

  return app;
}

const isMainModule = process.argv[1]
  && path.resolve(process.argv[1]) === __filename;

if (isMainModule) {
  const app = buildApp();
  const port = Number(process.env.PORT ?? 3000);
  const host = process.env.HOST ?? '0.0.0.0';

  try {
    await app.listen(port, host);
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
}
