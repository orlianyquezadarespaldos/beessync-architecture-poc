const assert = require('node:assert/strict');
const test = require('node:test');

const { registerSchema, loginSchema } = require('../dist/modules/auth/interface');
const { createSubscriptionSchema, updateSubscriptionSchema } = require('../dist/modules/subscription/interface');
const authModule = require('../dist/modules/auth/service');
const subscriptionModule = require('../dist/modules/subscription/service');
const { publicUser, AuthServiceError } = authModule;
const { signToken, verifyToken } = require('../dist/services/tokenService');
const { sendError } = require('../dist/utils/http');
const { register, login } = require('../dist/controllers/authController');
const {
  createSubscription,
  deleteSubscription,
  getSubscription,
  listSubscriptions,
  updateSubscription,
} = require('../dist/controllers/subscriptionController');
const { requireAuth } = require('../dist/middlewares/authMiddleware');
const { Subscription } = require('../dist/modules/subscription/model');

function schemaPaths(model) {
  return Object.keys(model.schema.paths).filter((path) => !['_id', '__v'].includes(path)).sort();
}

function restError(message, code) {
  const codes = {
    400: 'VALIDATION_ERROR',
    401: 'UNAUTHORIZED',
    403: 'FORBIDDEN',
    404: 'NOT_FOUND',
    409: 'CONFLICT',
  };
  const inferredCode = code || codes[message.includes('Token') || message.includes('Credenciales') ? 401 : message.includes('prohibido') ? 403 : message.includes('no encontrada') || message.includes('no encontrado') ? 404 : message.includes('registrado') ? 409 : message.includes('invalid') || message.includes('invalidos') ? 400 : 500];
  return { error: { code: inferredCode, message, details: {} } };
}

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

test('registerSchema accepts valid registration data', () => {
  const parsed = registerSchema.parse({
    name: 'Demo User',
    email: 'demo@example.com',
    password: 'password123',
  });

  assert.equal(parsed.email, 'demo@example.com');
});

test('registerSchema rejects weak passwords and unknown fields', () => {
  assert.throws(() => registerSchema.parse({ name: 'Demo', email: 'demo@example.com', password: 'short' }));
  assert.throws(() =>
    registerSchema.parse({
      name: 'Demo',
      email: 'demo@example.com',
      password: 'password123',
      role: 'ADMIN',
    }),
  );
});

test('loginSchema accepts valid credentials and rejects malformed payloads', () => {
  assert.deepEqual(loginSchema.parse({ email: 'demo@example.com', password: 'password123' }), {
    email: 'demo@example.com',
    password: 'password123',
  });
  assert.throws(() => loginSchema.parse({ email: 'not-an-email', password: 'password123' }));
  assert.throws(() => loginSchema.parse({ email: 'demo@example.com', password: 'password123', remember: true }));
});

test('Subscription model exposes only the ERD subscription columns', () => {
  assert.deepEqual(schemaPaths(Subscription), [
    'created_at',
    'deleted_at',
    'end_date',
    'start_date',
    'status',
    'trial_period_end',
    'trial_period_start',
    'updated_at',
    'user_id',
  ].sort());
});

test('subscription schemas accept ERD payloads and reject extra fields', () => {
  const parsed = createSubscriptionSchema.parse({
    startDate: '2026-07-01T12:00:00.000Z',
    endDate: '2026-08-01T12:00:00.000Z',
    status: 'TRIAL',
    trialPeriodStart: '2026-07-01T12:00:00.000Z',
    trialPeriodEnd: '2026-07-15T12:00:00.000Z',
    userId: 'user-1',
  });

  assert.equal(parsed.userId, 'user-1');
  assert.equal(updateSubscriptionSchema.parse({ status: 'ACTIVE' }).status, 'ACTIVE');
  assert.throws(() => createSubscriptionSchema.parse({ userId: 'user-1', planId: 'legacy-plan' }));
  assert.throws(() => updateSubscriptionSchema.parse({ userId: 'user-1' }));
});

test('publicUser removes password and persistence-only fields', () => {
  const output = publicUser({
    _id: 'user-1',
    name: 'Demo',
    email: 'demo@example.com',
    role: 'USER',
    passwordHash: 'secret',
  });

  assert.deepEqual(output, {
    id: 'user-1',
    name: 'Demo',
    email: 'demo@example.com',
    role: 'USER',
  });
});

test('signToken and verifyToken preserve auth claims', () => {
  const token = signToken({
    id: 'user-1',
    email: 'demo@example.com',
    role: 'ADMIN',
  });
  const payload = verifyToken(token);

  assert.equal(payload.sub, 'user-1');
  assert.equal(payload.email, 'demo@example.com');
  assert.equal(payload.role, 'ADMIN');
  assert.ok(payload.exp);
});

test('verifyToken rejects invalid tokens', () => {
  assert.throws(() => verifyToken('invalid-token'));
});

test('sendError writes normalized REST errors', () => {
  const res = mockResponse();

  sendError(res, 401, 'Token de autorizacion requerido');

  assert.equal(res.statusCode, 401);
  assert.deepEqual(res.payload, restError('Token de autorizacion requerido'));
});

test('AuthServiceError carries the controller HTTP status code', () => {
  const error = new AuthServiceError(409, 'Correo ya registrado');

  assert.equal(error.statusCode, 409);
  assert.equal(error.message, 'Correo ya registrado');
});

test('register controller maps success, validation errors and domain errors', async () => {
  const originalRegister = authModule.authService.register;
  try {
    authModule.authService.register = async () => ({ user: { id: 'user-1' }, token: 'token' });
    const created = mockResponse();
    await register({ body: { name: 'Demo', email: 'demo@example.com', password: 'password123' } }, created);
    assert.equal(created.statusCode, 201);
    assert.deepEqual(created.payload, { user: { id: 'user-1' }, token: 'token' });

    authModule.authService.register = async () => {
      throw registerSchema.safeParse({}).error;
    };
    const invalid = mockResponse();
    await register({ body: {} }, invalid);
    assert.equal(invalid.statusCode, 400);
    assert.deepEqual(invalid.payload, restError('Datos de registro invalidos'));

    authModule.authService.register = async () => {
      throw new AuthServiceError(409, 'Correo ya registrado');
    };
    const conflict = mockResponse();
    await register({ body: {} }, conflict);
    assert.equal(conflict.statusCode, 409);
    assert.deepEqual(conflict.payload, restError('Correo ya registrado'));
  } finally {
    authModule.authService.register = originalRegister;
  }
});

test('login controller maps success, validation errors and credential errors', async () => {
  const originalLogin = authModule.authService.login;
  try {
    authModule.authService.login = async () => ({ user: { id: 'user-1' }, token: 'token' });
    const ok = mockResponse();
    await login({ body: { email: 'demo@example.com', password: 'password123' } }, ok);
    assert.deepEqual(ok.payload, { user: { id: 'user-1' }, token: 'token' });

    authModule.authService.login = async () => {
      throw loginSchema.safeParse({}).error;
    };
    const invalid = mockResponse();
    await login({ body: {} }, invalid);
    assert.equal(invalid.statusCode, 400);
    assert.deepEqual(invalid.payload, restError('Datos de inicio de sesion invalidos'));

    authModule.authService.login = async () => {
      throw new AuthServiceError(401, 'Credenciales invalidas');
    };
    const unauthorized = mockResponse();
    await login({ body: {} }, unauthorized);
    assert.equal(unauthorized.statusCode, 401);
    assert.deepEqual(unauthorized.payload, restError('Credenciales invalidas'));
  } finally {
    authModule.authService.login = originalLogin;
  }
});

test('subscription controllers map CRUD operations and errors', async () => {
  const originalCreate = subscriptionModule.subscriptionService.create;
  const originalList = subscriptionModule.subscriptionService.list;
  const originalFindById = subscriptionModule.subscriptionService.findById;
  const originalUpdate = subscriptionModule.subscriptionService.update;
  const originalRemove = subscriptionModule.subscriptionService.remove;

  try {
    subscriptionModule.subscriptionService.create = async (input) => ({ id: 'sub-1', ...input });
    const created = mockResponse();
    await createSubscription({ body: { userId: 'user-1' } }, created);
    assert.equal(created.statusCode, 201);
    assert.deepEqual(created.payload, { subscription: { id: 'sub-1', userId: 'user-1' } });

    subscriptionModule.subscriptionService.list = async (filters) => [{ id: 'sub-1', filters }];
    const listed = mockResponse();
    await listSubscriptions({ query: { userId: 'user-1' } }, listed);
    assert.deepEqual(listed.payload, { subscriptions: [{ id: 'sub-1', filters: { userId: 'user-1' } }] });

    subscriptionModule.subscriptionService.findById = async (id) => ({ id, userId: 'user-1' });
    const found = mockResponse();
    await getSubscription({ params: { id: 'sub-1' } }, found);
    assert.deepEqual(found.payload, { subscription: { id: 'sub-1', userId: 'user-1' } });

    subscriptionModule.subscriptionService.update = async (id, input) => ({ id, ...input });
    const updated = mockResponse();
    await updateSubscription({ params: { id: 'sub-1' }, body: { status: 'ACTIVE' }, user: { sub: 'user-1', role: 'USER' } }, updated);
    assert.deepEqual(updated.payload, { subscription: { id: 'sub-1', status: 'ACTIVE' } });

    subscriptionModule.subscriptionService.remove = async (id) => ({ id, deletedAt: 'now' });
    const deleted = mockResponse();
    await deleteSubscription({ params: { id: 'sub-1' }, user: { sub: 'user-1', role: 'USER' } }, deleted);
    assert.deepEqual(deleted.payload, { subscription: { id: 'sub-1', deletedAt: 'now' } });

    subscriptionModule.subscriptionService.findById = async () => null;
    const missing = mockResponse();
    await getSubscription({ params: { id: 'missing' } }, missing);
    assert.equal(missing.statusCode, 404);
    assert.deepEqual(missing.payload, restError('Suscripcion no encontrada'));
  } finally {
    subscriptionModule.subscriptionService.create = originalCreate;
    subscriptionModule.subscriptionService.list = originalList;
    subscriptionModule.subscriptionService.findById = originalFindById;
    subscriptionModule.subscriptionService.update = originalUpdate;
    subscriptionModule.subscriptionService.remove = originalRemove;
  }
});

test('requireAuth handles missing, invalid and valid REST tokens', async () => {
  const missing = mockResponse();
  await requireAuth({ headers: {} }, missing, () => {
    throw new Error('next should not be called');
  });
  assert.equal(missing.statusCode, 401);
  assert.deepEqual(missing.payload, restError('Token de autorizacion requerido'));

  const invalid = mockResponse();
  await requireAuth({ headers: { authorization: 'Bearer invalid-token' } }, invalid, () => {
    throw new Error('next should not be called');
  });
  assert.equal(invalid.statusCode, 401);
  assert.deepEqual(invalid.payload, restError('Token invalido o expirado'));

  const token = signToken({ id: 'user-1', email: 'demo@example.com', role: 'USER' });
  const validReq = { headers: { authorization: `Bearer ${token}` } };
  let nextCalled = false;
  await requireAuth(validReq, mockResponse(), () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
  assert.equal(validReq.user.sub, 'user-1');
  assert.equal(validReq.user.email, 'demo@example.com');
});
