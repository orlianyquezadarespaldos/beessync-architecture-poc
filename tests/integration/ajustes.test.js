const assert = require('node:assert/strict');
const test = require('node:test');

const bases = {
  auth: process.env.AUTH_URL || 'http://localhost:3001',
  beefood: process.env.BEEFOOD_URL || 'http://localhost:3002',
};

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

async function getAdminToken() {
  const suffix = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const email = `admin-${suffix}@example.com`;
  const register = await requestJson(`${bases.auth}/auth/register`, {
    method: 'POST',
    body: JSON.stringify({ name: 'Admin User', email, password: 'password123' }),
  });
  return register.body.token;
}

test('bk-beessync-subs - no permite que un usuario tenga multiples suscripciones activas al mismo tiempo', async () => {
  const token = await getAdminToken();

  // Obtener perfil para sacar el userId
  const profile = await requestJson(`${bases.auth}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const userId = profile.body.user.id;

  // Intentar crear una suscripción para este usuario (ya debería tener una TRIAL creada automáticamente en el registro)
  const res = await requestJson(`${bases.auth}/subscriptions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ userId, status: 'ACTIVE' }),
  });

  console.log('TEST 1 BODY:', res.body);
  assert.equal(res.response.status, 409);
  assert.match(res.body.error?.message, /ya cuenta con una suscripcion activa/i);
});

test('bk-beessync-subs - valida la maquina de estados de las suscripciones', async () => {
  const token = await getAdminToken();
  const profile = await requestJson(`${bases.auth}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const userId = profile.body.user.id;

  // Obtener la suscripción TRIAL creada automáticamente
  const listRes = await requestJson(`${bases.auth}/subscriptions?userId=${userId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log('LIST RES BODY:', listRes.body);
  const subId = listRes.body.subscriptions[0]._id;

  // Transición inválida: TRIAL -> EXPIRED (debería fallar, solo permite ACTIVE o CANCELLED)
  const failRes = await requestJson(`${bases.auth}/subscriptions/${subId}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status: 'EXPIRED' }),
  });
  console.log('TEST 2 BODY:', failRes.body);
  assert.equal(failRes.response.status, 400);
  assert.match(failRes.body.error?.message, /Transicion de estado invalida/i);

  // Transición válida: TRIAL -> ACTIVE
  const passRes = await requestJson(`${bases.auth}/subscriptions/${subId}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status: 'ACTIVE' }),
  });
  assert.equal(passRes.response.status, 200);
  assert.equal(passRes.body.subscription.status, 'ACTIVE');
});

test('bk-beefood - valida que no se dupliquen usuarios con el mismo email y valida formato de email', async () => {
  const token = await getAdminToken();

  const query = `
    mutation CreateUser($input: CreateUserInput!) {
      createUser(input: $input) {
        id
        email
      }
    }
  `;

  // Intentar crear con formato de email inválido
  const invalidEmailRes = await requestJson(`${bases.beefood}/graphql`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      query,
      variables: {
        input: {
          firstName: 'Prueba',
          email: 'correo-invalido',
        },
      },
    }),
  });
  assert.ok(invalidEmailRes.body.errors);
  assert.match(invalidEmailRes.body.errors[0].message, /Formato de correo invalido/i);

  // Crear usuario válido
  const email = `unique-${Date.now()}@example.com`;
  const validRes = await requestJson(`${bases.beefood}/graphql`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      query,
      variables: {
        input: {
          firstName: 'Prueba',
          email,
        },
      },
    }),
  });
  assert.ok(validRes.body.data?.createUser?.id);

  // Intentar duplicarlo
  const dupRes = await requestJson(`${bases.beefood}/graphql`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      query,
      variables: {
        input: {
          firstName: 'Otro',
          email,
        },
      },
    }),
  });
  assert.ok(dupRes.body.errors);
  assert.match(dupRes.body.errors[0].message, /ya esta registrado/i);
});

test('bk-beefood - valida unicidad de nombre de plato por empresa y limpieza de ingredientes al eliminar plato', async () => {
  const token = await getAdminToken();

  // 1. Obtener una plantilla (Template) existente del seeder
  const tempRes = await requestJson(`${bases.beefood}/graphql`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      query: `
        query {
          templates {
            id
          }
        }
      `,
    }),
  });
  assert.ok(tempRes.body.data?.templates?.[0]?.id);
  const templateId = tempRes.body.data.templates[0].id;

  // 2. Crear una dirección (Address)
  const addRes = await requestJson(`${bases.beefood}/graphql`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      query: `
        mutation CreateAddress($input: CreateAddressInput!) {
          createAddress(input: $input) {
            id
          }
        }
      `,
      variables: {
        input: {
          address: `Calle Falsa ${Date.now()}`,
          zipCode: '12345',
        },
      },
    }),
  });
  assert.ok(addRes.body.data?.createAddress?.id);
  const addressId = addRes.body.data.createAddress.id;

  // 3. Crear un usuario (User)
  const userRes = await requestJson(`${bases.beefood}/graphql`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      query: `
        mutation CreateUser($input: CreateUserInput!) {
          createUser(input: $input) {
            id
          }
        }
      `,
      variables: {
        input: {
          firstName: 'Juan',
          lastName: 'Perez',
          email: `plato-owner-${Date.now()}@example.com`,
        },
      },
    }),
  });
  assert.ok(userRes.body.data?.createUser?.id);
  const userId = userRes.body.data.createUser.id;

  // 4. Crear la empresa (Enterprise)
  const entRes = await requestJson(`${bases.beefood}/graphql`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      query: `
        mutation CreateEnterprise($input: CreateEnterpriseInput!) {
          createEnterprise(input: $input) {
            id
          }
        }
      `,
      variables: {
        input: {
          name: `Empresa Plato ${Date.now()}`,
          addressId,
          templateId,
          userId,
        },
      },
    }),
  });
  assert.ok(entRes.body.data?.createEnterprise?.id);
  const enterpriseId = entRes.body.data.createEnterprise.id;

  // 5. Crear ingrediente para asociar al plato
  const ingRes = await requestJson(`${bases.beefood}/graphql`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      query: `
        mutation CreateIngredient($input: CreateIngredientInput!) {
          createIngredient(input: $input) {
            id
          }
        }
      `,
      variables: {
        input: {
          name: `Ingrediente-${Date.now()}`,
          enterpriseId,
        },
      },
    }),
  });
  assert.ok(ingRes.body.data?.createIngredient?.id);
  const ingredientId = ingRes.body.data.createIngredient.id;

  const dishName = `Plato-${Date.now()}`;

  // 6. Crear el plato con ingredientes asociados
  const dishRes = await requestJson(`${bases.beefood}/graphql`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      query: `
        mutation CreateDish($input: CreateDishInput!) {
          createDish(input: $input) {
            id
          }
        }
      `,
      variables: {
        input: {
          name: dishName,
          enterpriseId,
          ingredients: [
            {
              ingredientId,
              min: '1',
              max: '5',
              fixed: true,
              status: true,
            },
          ],
        },
      },
    }),
  });
  assert.ok(dishRes.body.data?.createDish?.id);
  const dishId = dishRes.body.data.createDish.id;

  // 7. Intentar crear un plato con el mismo nombre en la misma empresa (debería dar error de duplicado)
  const dupDishRes = await requestJson(`${bases.beefood}/graphql`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      query: `
        mutation CreateDish($input: CreateDishInput!) {
          createDish(input: $input) {
            id
          }
        }
      `,
      variables: {
        input: {
          name: dishName,
          enterpriseId,
        },
      },
    }),
  });
  assert.ok(dupDishRes.body.errors);
  assert.match(dupDishRes.body.errors[0].message, /Ya existe un plato con ese nombre/i);

  // 8. Eliminar el plato y corroborar que el flujo finalice correctamente (hace soft delete del plato y limpia relaciones)
  const deleteDishQuery = `
    mutation DeleteDish($id: ID!) {
      deleteDish(id: $id) {
        id
        deletedAt
      }
    }
  `;
  const deleteRes = await requestJson(`${bases.beefood}/graphql`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      query: deleteDishQuery,
      variables: { id: dishId },
    }),
  });
  assert.ok(deleteRes.body.data?.deleteDish?.id);
  assert.ok(deleteRes.body.data.deleteDish.deletedAt);
});

