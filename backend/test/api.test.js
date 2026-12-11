import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';

let app;
let dataDir;
let uploadsDir;

beforeAll(async () => {
  dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pulseworks-api-data-'));
  uploadsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pulseworks-api-uploads-'));
  process.env.PULSEWORKS_DATA_DIR = dataDir;
  process.env.PULSEWORKS_UPLOADS_DIR = uploadsDir;
  ({ app } = await import('../index.js'));
});

afterAll(() => {
  delete process.env.PULSEWORKS_DATA_DIR;
  delete process.env.PULSEWORKS_UPLOADS_DIR;
  if (dataDir) fs.rmSync(dataDir, { recursive: true, force: true });
  if (uploadsDir) fs.rmSync(uploadsDir, { recursive: true, force: true });
});

async function loginAsDemoUser() {
  const response = await request(app)
    .post('/api/auth/login')
    .send({ email: 'demo@college.edu', password: 'pulseworks123' });

  expect(response.status).toBe(200);
  return response.body.token;
}

describe('Register API', () => {
  test('registers a valid user and creates a workspace', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test Member',
        email: 'test-member@example.com',
        password: 'strong-pass-123',
        workspaceName: 'Test Workspace',
      });

    expect(response.status).toBe(201);
    expect(response.body.user).toMatchObject({
      name: 'Test Member',
      email: 'test-member@example.com',
    });
    expect(response.body.token).toEqual(expect.any(String));
    expect(response.body.workspace.name).toBe('Test Workspace');
    expect(response.body.user.passwordHash).toBeUndefined();
  });

  test('rejects invalid registration details and duplicate emails', async () => {
    const invalid = await request(app)
      .post('/api/auth/register')
      .send({ name: 'T', email: 'not-an-email', password: 'short' });
    expect(invalid.status).toBe(400);

    const duplicate = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Existing Member',
        email: 'DEMO@COLLEGE.EDU',
        password: 'strong-pass-123',
      });
    expect(duplicate.status).toBe(409);
  });
});

describe('Login API', () => {
  test('logs in a valid user', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'demo@college.edu', password: 'pulseworks123' });

    expect(response.status).toBe(200);
    expect(response.body.token).toEqual(expect.any(String));
    expect(response.body.user.email).toBe('demo@college.edu');
  });

  test('rejects invalid credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'demo@college.edu', password: 'wrong-password' });

    expect(response.status).toBe(401);
    expect(response.body.error).toBe('Invalid email or password');
  });
});

describe('Dashboard task API', () => {
  test('returns workspace tasks for an authenticated user and supports status filters', async () => {
    const token = await loginAsDemoUser();
    const allTasks = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${token}`);

    expect(allTasks.status).toBe(200);
    expect(allTasks.body.tasks).toHaveLength(6);
    expect(allTasks.body.tasks[0]).toMatchObject({
      id: expect.any(String),
      title: expect.any(String),
      status: expect.any(String),
      priority: expect.any(String),
    });

    const doneTasks = await request(app)
      .get('/api/tasks?status=Done')
      .set('Authorization', `Bearer ${token}`);
    expect(doneTasks.status).toBe(200);
    expect(doneTasks.body.tasks.length).toBeGreaterThan(0);
    expect(doneTasks.body.tasks.every((task) => task.status === 'Done')).toBe(true);
  });

  test('rejects unauthenticated requests', async () => {
    const response = await request(app).get('/api/tasks');
    expect(response.status).toBe(401);
    expect(response.body.error).toBe('Unauthorized');
  });
});

describe('Analytics task-data API', () => {
  test('returns task fields used by the Analytics view to calculate metrics', async () => {
    const token = await loginAsDemoUser();
    const response = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    const tasks = response.body.tasks;
    const statusCounts = tasks.reduce((counts, task) => {
      counts[task.status] = (counts[task.status] || 0) + 1;
      return counts;
    }, {});
    const highPriority = tasks.filter((task) => task.priority === 'High').length;
    const completionRate = Math.round(((statusCounts.Done || 0) / tasks.length) * 100);

    expect(tasks).toHaveLength(6);
    expect(statusCounts).toEqual({ Doing: 2, 'To do': 2, Done: 2 });
    expect(highPriority).toBe(2);
    expect(completionRate).toBe(33);
  });

  test('rejects unauthenticated requests', async () => {
    const response = await request(app).get('/api/tasks');
    expect(response.status).toBe(401);
  });
});
