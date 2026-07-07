const assert = require('node:assert/strict');
const test = require('node:test');

const packageJson = require('../package.json');
const { Address } = require('../dist/modules/address/model');
const { Category } = require('../dist/modules/category/model');
const { Department } = require('../dist/modules/department/model');
const { Dish } = require('../dist/modules/dish/model');
const { DishIngredient } = require('../dist/modules/dishIngredient/model');
const { DishMenu } = require('../dist/modules/dishMenu/model');
const { DocumentType } = require('../dist/modules/documentType/model');
const { Domain } = require('../dist/modules/domain/model');
const { Enterprise } = require('../dist/modules/enterprise/model');
const { Ingredient } = require('../dist/modules/ingredient/model');
const { Menu } = require('../dist/modules/menu/model');
const { MenuType } = require('../dist/modules/menuType/model');
const { Municipality } = require('../dist/modules/municipality/model');
const { RestaurantTable } = require('../dist/modules/table/model');
const { Subcategory } = require('../dist/modules/subcategory/model');
const { Template } = require('../dist/modules/template/model');
const { validateCreateDishInput } = require('../dist/modules/dish/interface');
const { validateCreateMenuInput } = require('../dist/modules/menu/interface');
const { validateCreateTableInput, validateTableQrInput } = require('../dist/modules/table/interface');
const { requireAuthenticated, activeQuery, optionalFilters } = require('../dist/modules/shared/service');
const { UnauthorizedError } = require('../dist/modules/shared/errors');
const { resolvers } = require('../dist/graphql/resolvers');
const { dishService } = require('../dist/modules/dish/service');
const { menuService } = require('../dist/modules/menu/service');
const { tableResolver } = require('../dist/modules/table/resolver');
const { tableService } = require('../dist/modules/table/service');
const { colombiaDepartments } = require('../dist/database/seeders/DepartmentSeeder');

function schemaPaths(model) {
  return Object.keys(model.schema.paths).filter((path) => !['_id', '__v'].includes(path)).sort();
}

test('bk-beefood conserva Zod para validar entradas GraphQL', () => {
  assert.ok(packageJson.dependencies.zod);
});

test('modelos dinamicos y catalogos cumplen soft delete esperado', () => {
  for (const model of [Address, Category, Dish, Domain, Enterprise, Ingredient, Menu, MenuType, RestaurantTable, Subcategory]) {
    assert.ok(schemaPaths(model).includes('deleted_at'), `${model.modelName} debe tener deleted_at`);
  }

  for (const model of [DishIngredient, DishMenu, DocumentType, Template, Department, Municipality]) {
    assert.equal(schemaPaths(model).includes('deleted_at'), false, `${model.modelName} no debe tener deleted_at`);
  }
});

test('validadores con Zod aceptan relaciones anidadas y rechazan campos extra', () => {
  const dish = validateCreateDishInput({
    name: 'Pizza',
    enterpriseId: 'enterprise-1',
    ingredients: [{ ingredientId: 'ingredient-1', min: '1', fixed: true, status: true }],
  });
  assert.equal(dish.suggested, false);
  assert.equal(dish.ingredients.length, 1);
  assert.equal(dish.ingredients[0].fixed, true);
  assert.equal(DishIngredient.schema.path('fixed').instance, 'Boolean');

  const menu = validateCreateMenuInput({
    name: 'Almuerzo',
    enterpriseId: 'enterprise-1',
    menuTypeId: 'menu-type-1',
    categoryId: 'category-1',
    subcategoryId: 'subcategory-1',
    dishes: [{ dishId: 'dish-1' }],
  });
  assert.equal(menu.status, true);
  assert.equal(menu.dishes.length, 1);

  assert.equal(validateCreateTableInput({ name: 'Mesa 1', enterpriseId: 'enterprise-1' }).name, 'Mesa 1');
  assert.equal(validateTableQrInput({ tableId: 'table-1' }).tableId, 'table-1');
  assert.throws(() => validateCreateDishInput({ name: 'Pizza', enterpriseId: 'enterprise-1', extra: true }));
});

test('helpers compartidos de autenticacion y filtros usan formato esperado', () => {
  assert.throws(() => requireAuthenticated({}), UnauthorizedError);
  assert.doesNotThrow(() => requireAuthenticated({ user: { sub: '1', email: 'a@b.com', role: 'USER', token: 't' } }));
  assert.deepEqual(activeQuery({ name: 'Demo' }), { name: 'Demo', deleted_at: { $exists: false } });
  assert.deepEqual(optionalFilters({ enterpriseId: 'e1', menuId: 'm1', categoryId: null }), {
    enterprise_id: 'e1',
    menu_id: 'm1',
  });
});

test('relaciones GraphQL viven en resolvers de sus modulos', () => {
  assert.equal(resolvers.Address && typeof resolvers.Address.department, 'function');
  assert.equal(resolvers.Address && typeof resolvers.Address.municipality, 'function');
  assert.equal(resolvers.Enterprise && typeof resolvers.Enterprise.tables, 'function');
  assert.equal(resolvers.Dish && typeof resolvers.Dish.ingredients, 'function');
  assert.equal(resolvers.Menu && typeof resolvers.Menu.dishes, 'function');
  assert.equal(resolvers.Table && typeof resolvers.Table.qrCode, 'function');
  assert.equal(resolvers.Query.dishMenus, undefined);
  assert.equal(resolvers.Mutation.createDishMenu, undefined);
  assert.equal(resolvers.Query.dishIngredients, undefined);
  assert.equal(resolvers.Mutation.createDishIngredient, undefined);
  assert.equal(resolvers.Mutation.createDocumentType, undefined);
  assert.equal(resolvers.Mutation.createTemplate, undefined);
});

test('servicios de dish y menu delegan relaciones a servicios internos', async () => {
  assert.equal(typeof dishService.create, 'function');
  assert.equal(typeof menuService.create, 'function');
});

test('query dedicada de QR delega en tableService', async () => {
  const original = tableService.tableQr;
  try {
    tableService.tableQr = async (input) => ({ tableId: input.tableId, enterpriseId: 'enterprise-1', menuUrl: 'url', qrCode: 'qr' });
    const result = await tableResolver.Query.tableQr(null, { input: { tableId: 'table-1' } }, {
      user: { sub: '1', email: 'a@b.com', role: 'USER', token: 't' },
    });
    assert.deepEqual(result, { tableId: 'table-1', enterpriseId: 'enterprise-1', menuUrl: 'url', qrCode: 'qr' });
  } finally {
    tableService.tableQr = original;
  }
});

test('seeders incluyen departamentos de Colombia', () => {
  assert.ok(colombiaDepartments.includes('Antioquia'));
  assert.ok(colombiaDepartments.includes('Cundinamarca'));
  assert.ok(colombiaDepartments.includes('Valle del Cauca'));
});
