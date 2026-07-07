/**
 * @file Root GraphQL resolver composition for Beefood modules.
 * @author Orliany Quezada
 */
import { addressResolver } from '../modules/address/resolver';
import { categoryResolver } from '../modules/category/resolver';
import { dishResolver } from '../modules/dish/resolver';
import { dishIngredientResolver } from '../modules/dishIngredient/resolver';
import { dishMenuResolver } from '../modules/dishMenu/resolver';
import { departmentResolver } from '../modules/department/resolver';
import { documentTypeResolver } from '../modules/documentType/resolver';
import { domainResolver } from '../modules/domain/resolver';
import { enterpriseResolver } from '../modules/enterprise/resolver';
import { ingredientResolver } from '../modules/ingredient/resolver';
import { menuResolver } from '../modules/menu/resolver';
import { menuTypeResolver } from '../modules/menuType/resolver';
import { municipalityResolver } from '../modules/municipality/resolver';
import { DateScalar } from '../modules/shared/scalars';
import { subcategoryResolver } from '../modules/subcategory/resolver';
import { tableResolver } from '../modules/table/resolver';
import { templateResolver } from '../modules/template/resolver';
import { userResolver } from '../modules/user/resolver';

type ResolverModule = {
  Query?: Record<string, unknown>;
  Mutation?: Record<string, unknown>;
  [key: string]: unknown;
};

const moduleResolvers: ResolverModule[] = [
  enterpriseResolver,
  domainResolver,
  categoryResolver,
  departmentResolver,
  municipalityResolver,
  subcategoryResolver,
  dishResolver,
  dishIngredientResolver,
  dishMenuResolver,
  ingredientResolver,
  menuResolver,
  menuTypeResolver,
  tableResolver,
  templateResolver,
  documentTypeResolver,
  addressResolver,
  userResolver,
];

/**
 * Merges the same resolver section from all GraphQL modules.
 *
 * @param section - Resolver section to merge, usually `Query` or `Mutation`.
 * @returns A single resolver map containing every field exposed by the selected section.
 */
function mergeSection(section: keyof ResolverModule) {
  return Object.assign({}, ...moduleResolvers.map((resolver) => resolver[section] || {}));
}

const mergedResolvers = {
  Date: DateScalar,
  Query: mergeSection('Query'),
  Mutation: mergeSection('Mutation'),
  ...Object.assign({}, ...moduleResolvers.map((resolver) => {
    const { Query, Mutation, ...types } = resolver as Record<string, unknown>;
    return types;
  })),
};

// Types with both createdAt and updatedAt mapped from snake_case MongoDB fields.
const typesWithBothTimestamps = [
  'User',
  'Enterprise',
  'Dish',
  'Ingredient',
  'Menu',
  'MenuType',
  'Table',
  'Template',
  'DocumentType',
  'Department',
  'Municipality',
  'Address',
  'Category',
  'Subcategory',
  'DishIngredient',
  'DishMenu',
];

// Domain only stores createdAt (timestamps: { createdAt: true, updatedAt: false }).
const typesWithCreatedAtOnly = ['Domain'];

for (const typeName of typesWithBothTimestamps) {
  if (!mergedResolvers[typeName]) {
    (mergedResolvers as any)[typeName] = {};
  }
  const typeResolver = (mergedResolvers as any)[typeName];
  if (!typeResolver.createdAt) {
    typeResolver.createdAt = (parent: any) => parent.createdAt || parent.created_at;
  }
  if (!typeResolver.updatedAt) {
    typeResolver.updatedAt = (parent: any) => parent.updatedAt || parent.updated_at;
  }
}

for (const typeName of typesWithCreatedAtOnly) {
  if (!mergedResolvers[typeName]) {
    (mergedResolvers as any)[typeName] = {};
  }
  const typeResolver = (mergedResolvers as any)[typeName];
  if (!typeResolver.createdAt) {
    typeResolver.createdAt = (parent: any) => parent.createdAt || parent.created_at;
  }
}

export const resolvers = mergedResolvers;
