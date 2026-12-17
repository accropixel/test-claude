import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

process.env.DB_PATH = ':memory:';

import { AppModule } from '../src/app.module';
import { configure } from '../src/configure';

describe('API /api/tasks', () => {
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    configure(app);
    await app.init();
  });

  afterAll(() => app.close());

  it('gère le cycle de vie complet d\'une tâche', async () => {
    const created = await http().post('/api/tasks').send({ title: ' Test ' }).expect(201);
    expect(created.body).toMatchObject({ title: 'Test', done: false });
    const { id } = created.body;

    expect((await http().get('/api/tasks').expect(200)).body).toHaveLength(1);
    expect((await http().patch(`/api/tasks/${id}/toggle`).expect(200)).body.done).toBe(true);
    expect((await http().put(`/api/tasks/${id}`).send({ title: 'Autre' }).expect(200)).body.title).toBe('Autre');
    await http().delete(`/api/tasks/${id}`).expect(204);
    expect((await http().get('/api/tasks')).body).toEqual([]);
  });

  it('renvoie 400 pour un titre invalide', async () => {
    const res = await http().post('/api/tasks').send({ title: '  ' }).expect(400);
    expect(res.body).toEqual({ message: 'Le titre ne peut pas être vide' });
    await http().post('/api/tasks').send({}).expect(400);
  });

  it('renvoie 404 pour une tâche inconnue', async () => {
    const id = '3f2b8c1e-6a4d-4c1f-9d3e-1a2b3c4d5e6f';
    const res = await http().patch(`/api/tasks/${id}/toggle`).expect(404);
    expect(res.body).toEqual({ message: `Tâche introuvable : ${id}` });
    await http().delete(`/api/tasks/${id}`).expect(404);
  });

  it('renvoie 400 pour un identifiant non UUID', async () => {
    const res = await http().delete('/api/tasks/abc').expect(400);
    expect(res.body).toHaveProperty('message');
  });
});
