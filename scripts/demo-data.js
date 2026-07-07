/**
 * @file Carga datos dinamicos de demostracion usando REST y GraphQL.
 * @author Orliany Quezada
 */
const AUTH_URL = process.env.AUTH_URL || "http://localhost:3001";
const BEEFOOD_URL = process.env.BEEFOOD_URL || "http://localhost:3002/graphql";

const runId = new Date()
  .toISOString()
  .replace(/[-:.TZ]/g, "")
  .slice(0, 14);
const password = "DemoVenezuela2026";

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      data.error?.message || data.message || `HTTP ${response.status}`;
    throw new Error(`${message} en ${url}`);
  }

  return data;
}

async function registerOrLogin(user) {
  const register = await fetch(`${AUTH_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(user),
  });
  const registered = await register.json().catch(() => ({}));

  if (register.ok) {
    return registered;
  }

  if (register.status !== 409) {
    const message =
      registered.error?.message || "No se pudo registrar el usuario";
    throw new Error(message);
  }

  return requestJson(`${AUTH_URL}/auth/login`, {
    method: "POST",
    body: JSON.stringify({ email: user.email, password: user.password }),
  });
}

async function graphql(query, variables, token) {
  const data = await requestJson(BEEFOOD_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ query, variables }),
  });

  if (data.errors?.length) {
    const messages = data.errors.map((error) => error.message).join("; ");
    throw new Error(messages);
  }

  return data.data;
}

function pickByName(items, expectedName, label) {
  const found = items.find((item) => item.name === expectedName) || items[0];
  if (!found) {
    throw new Error(
      `No hay datos disponibles para ${label}. Ejecuta los seeders de bk-beefood.`,
    );
  }
  return found;
}

function documentId(document) {
  return document?.id || document?._id || "No disponible";
}

async function findSubscription(userId, token) {
  const data = await requestJson(`${AUTH_URL}/subscriptions?userId=${userId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data.subscriptions?.[0] || null;
}

async function ensureDemoSubscription(auth, dates) {
  const existing = auth.subscription || (await findSubscription(auth.user.id, auth.token));
  if (existing) {
    return requestJson(`${AUTH_URL}/subscriptions/${documentId(existing)}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${auth.token}` },
      body: JSON.stringify({
        status: "ACTIVE",
        startDate: dates.startDate,
        endDate: dates.endDate,
        trialPeriodStart: dates.trialPeriodStart,
        trialPeriodEnd: dates.trialPeriodEnd,
      }),
    });
  }

  return requestJson(`${AUTH_URL}/subscriptions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${auth.token}` },
    body: JSON.stringify({
      userId: auth.user.id,
      status: "ACTIVE",
      startDate: dates.startDate,
      endDate: dates.endDate,
      trialPeriodStart: dates.trialPeriodStart,
      trialPeriodEnd: dates.trialPeriodEnd,
    }),
  });
}

async function main() {
  console.log("Creando datos de demostracion...");

  const parentAuth = await registerOrLogin({
    name: "Rafael Mendoza",
    email: `rafael.mendoza.${runId}@demo.beessync.local`,
    password,
  });

  const childAuth = await registerOrLogin({
    name: "Camila Mendoza",
    email: `camila.mendoza.${runId}@demo.beessync.local`,
    password,
  });

  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const nextMonth = new Date(Date.now() + 31 * 24 * 60 * 60 * 1000);
  await ensureDemoSubscription(parentAuth, {
    startDate: tomorrow.toISOString(),
    endDate: nextMonth.toISOString(),
    trialPeriodStart: tomorrow.toISOString(),
    trialPeriodEnd: nextMonth.toISOString(),
  });

  const catalogData = await graphql(
    `
      query CatalogosDemo {
        documentTypes {
          id
          name
        }
        templates {
          id
          name
        }
        departments {
          id
          name
        }
      }
    `,
    {},
    parentAuth.token,
  );

  const documentType = pickByName(
    catalogData.documentTypes,
    "Cedula de ciudadania",
    "tipos de documento",
  );
  const template = pickByName(catalogData.templates, "Moderna", "plantillas");
  const department = pickByName(
    catalogData.departments,
    "Valle del Cauca",
    "departamentos",
  );

  const municipalityData = await graphql(
    `
      query MunicipiosDemo($departmentId: ID) {
        municipalities(input: { departmentId: $departmentId }) {
          id
          name
          departmentId
        }
      }
    `,
    { departmentId: department.id },
    parentAuth.token,
  );
  const municipality = pickByName(
    municipalityData.municipalities,
    "Cali",
    "municipios",
  );

  const parentUser = await graphql(
    `
      mutation CrearUsuarioPadre($input: CreateUserInput!) {
        createUser(input: $input) {
          id
          firstName
          lastName
          email
          beessyncUserId
        }
      }
    `,
    {
      input: {
        beessyncUserId: parentAuth.user.id,
        firstName: "Rafael",
        lastName: "Mendoza",
        email: parentAuth.user.email,
        password,
        documentTypeId: documentType.id,
      },
    },
    parentAuth.token,
  );

  const childUser = await graphql(
    `
      mutation CrearUsuarioHijo($input: CreateUserInput!) {
        createUser(input: $input) {
          id
          firstName
          lastName
          email
          parentId
          beessyncUserId
        }
      }
    `,
    {
      input: {
        beessyncUserId: childAuth.user.id,
        firstName: "Camila",
        lastName: "Mendoza",
        email: childAuth.user.email,
        password,
        parentId: parentUser.createUser.id,
        documentTypeId: documentType.id,
      },
    },
    parentAuth.token,
  );

  const address = await graphql(
    `
      mutation CrearDireccion($input: CreateAddressInput!) {
        createAddress(input: $input) {
          id
          address
          department {
            name
          }
          municipality {
            name
          }
        }
      }
    `,
    {
      input: {
        address: "Calle 5 # 38-25, local 3, sector San Fernando",
        zipCode: "760042",
        departmentId: department.id,
        municipalityId: municipality.id,
      },
    },
    parentAuth.token,
  );

  const enterprise = await graphql(
    `
      mutation CrearEmpresa($input: CreateEnterpriseInput!) {
        createEnterprise(input: $input) {
          id
          name
          email
          phone
          slogan
          status
        }
      }
    `,
    {
      input: {
        name: "Sabor Zuliano Arepas & Parrilla",
        documentNumber: `NIT-${runId}`,
        banner: "https://cdn.beessync.local/demo/sabor-zuliano/banner.jpg",
        email: `contacto.saborzuliano.${runId}@demo.beessync.local`,
        logo: "https://cdn.beessync.local/demo/sabor-zuliano/logo.png",
        phone: "+57 315 555 2746",
        slogan: "Comida venezolana con sabor de casa",
        status: true,
        addressId: address.createAddress.id,
        templateId: template.id,
        userId: parentUser.createUser.id,
      },
    },
    parentAuth.token,
  );
  const enterpriseId = enterprise.createEnterprise.id;

  const domain = await graphql(
    `
      mutation CrearDominio($input: CreateDomainInput!) {
        createDomain(input: $input) {
          id
          link
          dns
          status
        }
      }
    `,
    {
      input: {
        link: `https://sabor-zuliano-${runId}.beessync.demo`,
        dns: `sabor-zuliano-${runId}.beessync.demo`,
        status: "ACTIVE",
        enterpriseId,
      },
    },
    parentAuth.token,
  );

  const category = await graphql(
    `
      mutation CrearCategoria($input: CreateCategoryInput!) {
        createCategory(input: $input) {
          id
          name
        }
      }
    `,
    { input: { name: "Comida venezolana" } },
    parentAuth.token,
  );

  const subcategory = await graphql(
    `
      mutation CrearSubcategoria($input: CreateSubcategoryInput!) {
        createSubcategory(input: $input) {
          id
          name
          categoryId
        }
      }
    `,
    {
      input: {
        name: "Arepas, empanadas y platos criollos",
        categoryId: category.createCategory.id,
      },
    },
    parentAuth.token,
  );

  const menuTypes = [];
  for (const name of [
    "Menu principal",
    "Desayunos venezolanos",
    "Bebidas tradicionales",
    "Especiales de la casa",
  ]) {
    const created = await graphql(
      `
        mutation CrearTipoMenu($input: CreateMenuTypeInput!) {
          createMenuType(input: $input) {
            id
            name
            status
          }
        }
      `,
      { input: { name, status: true, enterpriseId } },
      parentAuth.token,
    );
    menuTypes.push(created.createMenuType);
  }

  const ingredientNames = [
    "Harina de maiz precocida",
    "Carne mechada",
    "Pollo guisado",
    "Queso guayanes",
    "Caraotas negras",
    "Platano maduro",
    "Aguacate",
    "Papelon con limon",
    "Queso de mano",
    "Pernil horneado",
  ];

  const ingredients = [];
  for (const name of ingredientNames) {
    const created = await graphql(
      `
        mutation CrearIngrediente($input: CreateIngredientInput!) {
          createIngredient(input: $input) {
            id
            name
          }
        }
      `,
      { input: { name, enterpriseId } },
      parentAuth.token,
    );
    ingredients.push(created.createIngredient);
  }

  const byName = Object.fromEntries(
    ingredients.map((ingredient) => [ingredient.name, ingredient]),
  );
  const dishInputs = [
    {
      name: "Arepa reina pepiada",
      price: "28000",
      rate: "4.9",
      prepTime: "15 min",
      image: "https://cdn.beessync.local/demo/sabor-zuliano/reina-pepiada.jpg",
      description: "Arepa asada rellena con pollo, aguacate y queso guayanes.",
      suggested: true,
      ingredients: [
        {
          ingredientId: byName["Harina de maiz precocida"].id,
          min: "1",
          max: "1",
          fixed: true,
          status: true,
        },
        {
          ingredientId: byName["Pollo guisado"].id,
          min: "1",
          max: "2",
          fixed: true,
          status: true,
        },
        {
          ingredientId: byName.Aguacate.id,
          min: "1",
          max: "1",
          fixed: true,
          status: true,
        },
        {
          ingredientId: byName["Queso guayanes"].id,
          min: "0",
          max: "1",
          fixed: false,
          status: true,
        },
      ],
    },
    {
      name: "Pabellon criollo",
      price: "42000",
      rate: "4.8",
      prepTime: "25 min",
      image: "https://cdn.beessync.local/demo/sabor-zuliano/pabellon.jpg",
      description: "Arroz, carne mechada, caraotas negras, tajadas y queso.",
      suggested: true,
      ingredients: [
        {
          ingredientId: byName["Carne mechada"].id,
          min: "1",
          max: "2",
          fixed: true,
          status: true,
        },
        {
          ingredientId: byName["Caraotas negras"].id,
          min: "1",
          max: "1",
          fixed: true,
          status: true,
        },
        {
          ingredientId: byName["Platano maduro"].id,
          min: "1",
          max: "1",
          fixed: true,
          status: true,
        },
        {
          ingredientId: byName["Queso de mano"].id,
          min: "0",
          max: "1",
          fixed: false,
          status: true,
        },
      ],
    },
    {
      name: "Cachapa con queso de mano",
      price: "35000",
      rate: "4.7",
      prepTime: "20 min",
      image: "https://cdn.beessync.local/demo/sabor-zuliano/cachapa.jpg",
      description: "Cachapa dulce de maiz tierno con queso de mano fundido.",
      suggested: false,
      ingredients: [
        {
          ingredientId: byName["Queso de mano"].id,
          min: "1",
          max: "2",
          fixed: true,
          status: true,
        },
        {
          ingredientId: byName["Queso guayanes"].id,
          min: "0",
          max: "1",
          fixed: false,
          status: true,
        },
      ],
    },
    {
      name: "Empanadas mixtas venezolanas",
      price: "26000",
      rate: "4.6",
      prepTime: "18 min",
      image: "https://cdn.beessync.local/demo/sabor-zuliano/empanadas.jpg",
      description: "Tres empanadas fritas de carne mechada, pollo y queso.",
      suggested: false,
      ingredients: [
        {
          ingredientId: byName["Harina de maiz precocida"].id,
          min: "1",
          max: "1",
          fixed: true,
          status: true,
        },
        {
          ingredientId: byName["Carne mechada"].id,
          min: "0",
          max: "1",
          fixed: false,
          status: true,
        },
        {
          ingredientId: byName["Pollo guisado"].id,
          min: "0",
          max: "1",
          fixed: false,
          status: true,
        },
        {
          ingredientId: byName["Queso guayanes"].id,
          min: "0",
          max: "1",
          fixed: false,
          status: true,
        },
      ],
    },
    {
      name: "Arepa de pernil",
      price: "32000",
      rate: "4.8",
      prepTime: "16 min",
      image: "https://cdn.beessync.local/demo/sabor-zuliano/arepa-pernil.jpg",
      description:
        "Arepa rellena con pernil horneado, queso y salsa de la casa.",
      suggested: true,
      ingredients: [
        {
          ingredientId: byName["Harina de maiz precocida"].id,
          min: "1",
          max: "1",
          fixed: true,
          status: true,
        },
        {
          ingredientId: byName["Pernil horneado"].id,
          min: "1",
          max: "2",
          fixed: true,
          status: true,
        },
        {
          ingredientId: byName["Queso guayanes"].id,
          min: "0",
          max: "1",
          fixed: false,
          status: true,
        },
      ],
    },
  ];

  const dishes = [];
  for (const input of dishInputs) {
    const created = await graphql(
      `
        mutation CrearPlato($input: CreateDishInput!) {
          createDish(input: $input) {
            id
            name
            price
            suggested
          }
        }
      `,
      { input: { ...input, enterpriseId } },
      parentAuth.token,
    );
    dishes.push(created.createDish);
  }

  const menu = await graphql(
    `
      mutation CrearMenu($input: CreateMenuInput!) {
        createMenu(input: $input) {
          id
          name
          status
        }
      }
    `,
    {
      input: {
        name: "Menu Venezolano de la Casa",
        status: true,
        enterpriseId,
        menuTypeId: menuTypes[0].id,
        categoryId: category.createCategory.id,
        subcategoryId: subcategory.createSubcategory.id,
        dishes: dishes.map((dish) => ({ dishId: dish.id })),
      },
    },
    parentAuth.token,
  );

  const tables = [];
  for (const name of [
    "Mesa Terraza 01",
    "Mesa Terraza 02",
    "Mesa Salon 01",
    "Mesa Salon 02",
    "Mesa Barra 01",
  ]) {
    const created = await graphql(
      `
        mutation CrearMesa($input: CreateTableInput!) {
          createTable(input: $input) {
            id
            name
            menuUrl
            qrCode
          }
        }
      `,
      { input: { name, enterpriseId } },
      parentAuth.token,
    );
    tables.push(created.createTable);
  }

  const qr = await graphql(
    `
      query ConsultarQr($input: TableQrInput!) {
        tableQr(input: $input) {
          tableId
          enterpriseId
          menuUrl
          qrCode
        }
      }
    `,
    { input: { tableId: tables[0].id } },
    parentAuth.token,
  );

  console.log("Datos demo creados correctamente.");
  console.log(`Token para Apollo: ${parentAuth.token}`);
}

main().catch((error) => {
  console.error("No se pudieron crear los datos de demostracion.");
  console.error(error.message);
  console.error(
    "Verifica que la arquitectura este arriba con npm run demo:up.",
  );
  process.exit(1);
});
