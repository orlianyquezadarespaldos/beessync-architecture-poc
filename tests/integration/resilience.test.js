const assert = require('node:assert/strict');
const test = require('node:test');

const runIntegration = process.env.RUN_INTEGRATION === 'true';
const notificationsExpectedDown = process.env.EXPECT_NOTIFICATIONS_DOWN === 'true';

const bases = {
  auth: process.env.AUTH_URL || 'http://localhost:3001',
  beefood: process.env.BEEFOOD_URL || 'http://localhost:3002',
  deployments: process.env.DEPLOYMENTS_URL || 'http://localhost:3003',
  notifications: process.env.NOTIFICATIONS_URL || 'http://localhost:3004',
};

function integrationOptions() {
  return { skip: !runIntegration ? 'Set RUN_INTEGRATION=true to execute Docker/local service tests' : false };
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  let body;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  return { response, body };
}

test('all expected live microservices expose health independently', integrationOptions(), async () => {
  const expected = [
    ['auth', bases.auth],
    ['beefood', bases.beefood],
    ['deployments', bases.deployments],
  ];
  if (!notificationsExpectedDown) {
    expected.push(['notifications', bases.notifications]);
  }

  for (const [name, baseUrl] of expected) {
    const { response, body } = await requestJson(`${baseUrl}/health`);
    assert.equal(response.status, 200, `${name} health should be 200`);
    assert.equal(body.status, 'ok', `${name} health body should report ok`);
  }
});

test('auth REST flow registers, logs in and reads profile with JWT', integrationOptions(), async () => {
  const suffix = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const email = `integration-${suffix}@example.com`;
  const password = 'password123';

  const register = await requestJson(`${bases.auth}/auth/register`, {
    method: 'POST',
    body: JSON.stringify({ name: 'Integration User', email, password }),
  });
  assert.equal(register.response.status, 201);
  assert.ok(register.body.token);

  const login = await requestJson(`${bases.auth}/auth/login`, {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  assert.equal(login.response.status, 200);
  assert.ok(login.body.token);

  const me = await requestJson(`${bases.auth}/auth/me`, {
    headers: { Authorization: `Bearer ${login.body.token}` },
  });
  assert.equal(me.response.status, 200);
  assert.equal(me.body.user.email, email);

  const invalid = await requestJson(`${bases.auth}/auth/me`, {
    headers: { Authorization: 'Bearer invalid-token' },
  });
  assert.equal(invalid.response.status, 401);
});

test('beefood GraphQL rejects protected operations without token', integrationOptions(), async () => {
  const graphql = await requestJson(`${bases.beefood}/graphql`, {
    method: 'POST',
    body: JSON.stringify({ query: '{ enterprises { id name } }' }),
  });

  assert.equal(graphql.response.status, 200);
  assert.ok(Array.isArray(graphql.body.errors));
  assert.equal(graphql.body.errors[0].extensions.code, 'UNAUTHENTICATED');
});

test('deployment service remains available when notifications is down', integrationOptions(), async () => {
  const domain = `integration-${Date.now()}-${Math.random().toString(16).slice(2)}.example.com`;
  const deployment = await requestJson(`${bases.deployments}/deployments`, {
    method: 'POST',
    body: JSON.stringify({
      restaurantId: `restaurant-${Date.now()}`,
      domain,
      template: 'modern',
    }),
  });

  assert.equal(deployment.response.status, 201);
  assert.equal(deployment.body.deployment.status, 'COMPLETED');

  if (notificationsExpectedDown) {
    assert.equal(deployment.body.deployment.notificationStatus, 'FAILED');
    assert.ok(deployment.body.deployment.eventDeliveryError);
  } else {
    assert.equal(deployment.body.deployment.notificationStatus, 'SENT');
  }
});

test('notifications stores events when the notifications service is expected up', integrationOptions(), async (t) => {
  if (notificationsExpectedDown) {
    t.skip('notifications is intentionally down for this resilience scenario');
    return;
  }

  const event = await requestJson(`${bases.notifications}/events/deployment`, {
    method: 'POST',
    body: JSON.stringify({
      eventType: 'DEPLOYMENT_STATUS_CHANGED',
      deploymentId: `deployment-${Date.now()}`,
      restaurantId: `restaurant-${Date.now()}`,
      domain: 'integration.example.com',
      status: 'COMPLETED',
      occurredAt: new Date().toISOString(),
    }),
  });

  assert.equal(event.response.status, 201);
  assert.equal(event.body.event.eventType, 'DEPLOYMENT_STATUS_CHANGED');
  assert.ok(['DISABLED', 'SKIPPED', 'SENT', 'FAILED'].includes(event.body.event.smsStatus));
});
