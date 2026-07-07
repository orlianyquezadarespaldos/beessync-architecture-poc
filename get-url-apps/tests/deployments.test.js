const assert = require('node:assert/strict');
const test = require('node:test');

const axios = require('axios');
const { deploymentSchema } = require('../dist/controllers/deploymentController');
const { createDeployment, getDeployment, listDeployments } = require('../dist/controllers/deploymentController');
const notificationService = require('../dist/services/notificationService');
const { deploymentStore } = require('../dist/stores/deploymentStore');
const { sendDeploymentCompletedEvent } = require('../dist/services/notificationService');
const { env } = require('../dist/config/env');
const { sendError } = require('../dist/utils/http');

function mockResponse() {
  return {
    statusCode: undefined,
    payload: undefined,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.payload = payload;
      return this;
    },
  };
}

function restError(message, code = message.includes('no encontrado') ? 'NOT_FOUND' : message.includes('ya tiene') ? 'CONFLICT' : 'VALIDATION_ERROR') {
  return { error: { code, message, details: {} } };
}

test('deploymentSchema accepts valid deployment requests', () => {
  const parsed = deploymentSchema.parse({
    restaurantId: 'restaurant-1',
    domain: 'demo.example.com',
    template: 'modern',
  });

  assert.equal(parsed.domain, 'demo.example.com');
});

test('deploymentSchema rejects invalid domains, templates and extra fields', () => {
  assert.throws(() => deploymentSchema.parse({ restaurantId: 'r1', domain: 'DEMO.com', template: 'modern' }));
  assert.throws(() => deploymentSchema.parse({ restaurantId: 'r1', domain: 'demo.com', template: 'unknown' }));
  assert.throws(() =>
    deploymentSchema.parse({
      restaurantId: 'r1',
      domain: 'demo.com',
      template: 'modern',
      status: 'COMPLETED',
    }),
  );
});

test('sendDeploymentCompletedEvent posts the expected HTTP event payload', async () => {
  const originalPost = axios.post;
  const originalUrl = env.notificationsUrl;
  const calls = [];
  axios.post = async (url, payload) => {
    calls.push({ url, payload });
    return { status: 201 };
  };
  env.notificationsUrl = 'http://notifications.test/events/deployment';

  try {
    await sendDeploymentCompletedEvent({
      id: 'deployment-1',
      restaurantId: 'restaurant-1',
      domain: 'demo.example.com',
      status: 'COMPLETED',
    });
  } finally {
    axios.post = originalPost;
    env.notificationsUrl = originalUrl;
  }

  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'http://notifications.test/events/deployment');
  assert.equal(calls[0].payload.eventType, 'DEPLOYMENT_STATUS_CHANGED');
  assert.equal(calls[0].payload.deploymentId, 'deployment-1');
  assert.equal(calls[0].payload.restaurantId, 'restaurant-1');
  assert.equal(calls[0].payload.domain, 'demo.example.com');
  assert.equal(calls[0].payload.status, 'COMPLETED');
  assert.match(calls[0].payload.occurredAt, /^\d{4}-\d{2}-\d{2}T/);
});

test('sendError writes normalized deployment service errors', () => {
  const res = mockResponse();

  sendError(res, 409, 'El dominio ya tiene un despliegue');

  assert.equal(res.statusCode, 409);
  assert.deepEqual(res.payload, restError('El dominio ya tiene un despliegue'));
});

test('createDeployment completes deployment and marks notification SENT when notifications works', async () => {
  const originalSend = notificationService.sendDeploymentCompletedEvent;
  deploymentStore.clear();
  notificationService.sendDeploymentCompletedEvent = async () => undefined;

  try {
    const res = mockResponse();
    await createDeployment(
      { body: { restaurantId: 'restaurant-1', domain: 'demo.com', template: 'modern' } },
      res,
    );

    assert.equal(res.statusCode, 201);
    assert.equal(res.payload.deployment.status, 'COMPLETED');
    assert.equal(res.payload.deployment.notificationStatus, 'SENT');
    assert.equal(res.payload.deployment.domain, 'demo.com');
  } finally {
    deploymentStore.clear();
    notificationService.sendDeploymentCompletedEvent = originalSend;
  }
});

test('createDeployment keeps deployment COMPLETED when notifications service fails', async () => {
  const originalSend = notificationService.sendDeploymentCompletedEvent;
  deploymentStore.clear();
  notificationService.sendDeploymentCompletedEvent = async () => {
    throw new Error('notificaciones no disponibles');
  };

  try {
    const res = mockResponse();
    await createDeployment(
      { body: { restaurantId: 'restaurant-1', domain: 'demo.com', template: 'basic' } },
      res,
    );

    assert.equal(res.statusCode, 201);
    assert.equal(res.payload.deployment.status, 'COMPLETED');
    assert.equal(res.payload.deployment.notificationStatus, 'FAILED');
    assert.equal(res.payload.deployment.eventDeliveryError, 'notificaciones no disponibles');
  } finally {
    deploymentStore.clear();
    notificationService.sendDeploymentCompletedEvent = originalSend;
  }
});

test('createDeployment rejects invalid and duplicate deployment requests', async () => {
  deploymentStore.clear();
  try {
    const invalid = mockResponse();
    await createDeployment({ body: { restaurantId: '', domain: 'bad domain', template: 'modern' } }, invalid);
    assert.equal(invalid.statusCode, 400);
    assert.deepEqual(invalid.payload, restError('Datos de despliegue invalidos'));

    deploymentStore.create({
      restaurantId: 'restaurant-1',
      domain: 'demo.com',
      template: 'modern',
      status: 'COMPLETED',
      notificationStatus: 'SENT',
    });
    const duplicate = mockResponse();
    await createDeployment({ body: { restaurantId: 'restaurant-1', domain: 'demo.com', template: 'modern' } }, duplicate);
    assert.equal(duplicate.statusCode, 409);
    assert.deepEqual(duplicate.payload, restError('El dominio ya tiene un despliegue'));
  } finally {
    deploymentStore.clear();
  }
});

test('listDeployments and getDeployment cover read CRUD cases', async () => {
  deploymentStore.clear();
  const deployment = deploymentStore.create({
    restaurantId: 'restaurant-1',
    domain: 'demo.com',
    template: 'modern',
    status: 'COMPLETED',
    notificationStatus: 'SENT',
  });

  try {
    const list = mockResponse();
    await listDeployments({}, list);
    assert.equal(list.payload.deployments.length, 1);

    const found = mockResponse();
    await getDeployment({ params: { id: deployment.id } }, found);
    assert.deepEqual(found.payload, { deployment });

    const missing = mockResponse();
    await getDeployment({ params: { id: 'missing' } }, missing);
    assert.equal(missing.statusCode, 404);
    assert.deepEqual(missing.payload, restError('Despliegue no encontrado'));
  } finally {
    deploymentStore.clear();
  }
});
