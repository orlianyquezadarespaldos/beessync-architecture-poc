const assert = require('node:assert/strict');
const test = require('node:test');

const { eventSchema } = require('../dist/controllers/eventController');
const { getEvent, listEvents, receiveDeploymentEvent } = require('../dist/controllers/eventController');
const { buildDeploymentSms, sendSms } = require('../dist/services/smsService');
const smsService = require('../dist/services/smsService');
const { eventStore } = require('../dist/stores/eventStore');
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

function restError(message, code = message.includes('no encontrado') ? 'NOT_FOUND' : 'VALIDATION_ERROR') {
  return { error: { code, message, details: {} } };
}

test('eventSchema accepts valid deployment notification events', () => {
  const parsed = eventSchema.parse({
    eventType: 'DEPLOYMENT_STATUS_CHANGED',
    deploymentId: 'deployment-1',
    restaurantId: 'restaurant-1',
    enterpriseId: 'enterprise-1',
    domain: 'demo.example.com',
    status: 'COMPLETED',
    phone: '+584247024839',
    occurredAt: '2026-07-01T12:00:00.000Z',
  });

  assert.equal(parsed.status, 'COMPLETED');
});

test('eventSchema rejects wrong event types, statuses, dates and extra fields', () => {
  const base = {
    eventType: 'DEPLOYMENT_STATUS_CHANGED',
    deploymentId: 'deployment-1',
    restaurantId: 'restaurant-1',
    domain: 'demo.example.com',
    status: 'COMPLETED',
    occurredAt: '2026-07-01T12:00:00.000Z',
  };

  assert.throws(() => eventSchema.parse({ ...base, eventType: 'OTHER_EVENT' }));
  assert.throws(() => eventSchema.parse({ ...base, status: 'DONE' }));
  assert.throws(() => eventSchema.parse({ ...base, occurredAt: 'not-a-date' }));
  assert.throws(() => eventSchema.parse({ ...base, retry: true }));
});

test('buildDeploymentSms covers completed, failed and intermediate statuses', () => {
  assert.equal(
    buildDeploymentSms('demo.example.com', 'COMPLETED'),
    'El despliegue de tu aplicacion demo.example.com finalizo correctamente.',
  );
  assert.equal(
    buildDeploymentSms('demo.example.com', 'FAILED'),
    'El despliegue de tu aplicacion demo.example.com fallo. Revisa el estado del proceso.',
  );
  assert.equal(
    buildDeploymentSms('demo.example.com', 'IN_PROGRESS'),
    'El despliegue de tu aplicacion demo.example.com cambio a estado IN_PROGRESS.',
  );
});

test('sendSms reports DISABLED when SMS notifications are off', async () => {
  const original = env.smsEnabled;
  env.smsEnabled = false;

  try {
    const result = await sendSms('+584247024839', 'message');
    assert.deepEqual(result, { status: 'DISABLED', provider: env.smsProvider, message: 'message' });
  } finally {
    env.smsEnabled = original;
  }
});

test('sendSms reports SKIPPED when enabled without recipient', async () => {
  const original = env.smsEnabled;
  env.smsEnabled = true;

  try {
    const result = await sendSms(undefined, 'message');
    assert.equal(result.status, 'SKIPPED');
    assert.equal(result.error, 'Falta el telefono del destinatario');
  } finally {
    env.smsEnabled = original;
  }
});

test('sendSms reports FAILED when La configuracion de Twilio esta incompleta', async () => {
  const original = {
    smsEnabled: env.smsEnabled,
    twilioAccountSid: env.twilioAccountSid,
    twilioAuthToken: env.twilioAuthToken,
    twilioFromPhone: env.twilioFromPhone,
  };
  env.smsEnabled = true;
  env.twilioAccountSid = '';
  env.twilioAuthToken = '';
  env.twilioFromPhone = '';

  try {
    const result = await sendSms('+584247024839', 'message');
    assert.equal(result.status, 'FAILED');
    assert.equal(result.error, 'La configuracion de Twilio esta incompleta');
  } finally {
    Object.assign(env, original);
  }
});

test('sendError writes normalized notification service errors', () => {
  const res = mockResponse();

  sendError(res, 400, 'Evento de despliegue invalido');

  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.payload, restError('Evento de despliegue invalido'));
});

test('receiveDeploymentEvent stores event with SMS result', async () => {
  const originalSendSms = smsService.sendSms;
  eventStore.clear();
  smsService.sendSms = async () => ({
    status: 'SENT',
    provider: 'twilio',
    message: 'sms-message',
  });

  try {
    const res = mockResponse();
    await receiveDeploymentEvent(
      {
        body: {
          eventType: 'DEPLOYMENT_STATUS_CHANGED',
          deploymentId: 'deployment-1',
          restaurantId: 'restaurant-1',
          domain: 'demo.com',
          status: 'COMPLETED',
          phone: '+584247024839',
          occurredAt: '2026-07-01T12:00:00.000Z',
        },
      },
      res,
    );

    assert.equal(res.statusCode, 201);
    assert.ok(res.payload.event.id);
    assert.equal(res.payload.event.smsStatus, 'SENT');
    assert.equal(res.payload.event.smsProvider, 'twilio');
    assert.ok(res.payload.event.occurredAt instanceof Date);
    assert.ok(res.payload.event.receivedAt instanceof Date);
  } finally {
    eventStore.clear();
    smsService.sendSms = originalSendSms;
  }
});

test('receiveDeploymentEvent rejects malformed events before persistence', async () => {
  eventStore.clear();

  try {
    const res = mockResponse();
    await receiveDeploymentEvent({ body: { eventType: 'OTHER' } }, res);
    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.payload, restError('Evento de despliegue invalido'));
    assert.equal(eventStore.list().length, 0);
  } finally {
    eventStore.clear();
  }
});

test('listEvents and getEvent cover read CRUD cases', async () => {
  eventStore.clear();
  const event = eventStore.create({
    eventType: 'DEPLOYMENT_STATUS_CHANGED',
    deploymentId: 'deployment-1',
    restaurantId: 'restaurant-1',
    domain: 'demo.com',
    status: 'COMPLETED',
    smsStatus: 'DISABLED',
    occurredAt: new Date(),
    receivedAt: new Date(),
  });

  try {
    const list = mockResponse();
    await listEvents({}, list);
    assert.equal(list.payload.events.length, 1);

    const found = mockResponse();
    await getEvent({ params: { id: event.id } }, found);
    assert.deepEqual(found.payload, { event });

    const missing = mockResponse();
    await getEvent({ params: { id: 'missing' } }, missing);
    assert.equal(missing.statusCode, 404);
    assert.deepEqual(missing.payload, restError('Evento no encontrado'));
  } finally {
    eventStore.clear();
  }
});
