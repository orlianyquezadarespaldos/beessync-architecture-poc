/**
 * @file Beefood modular GraphQL schema composition.
 * @author Orliany Quezada
 */
import { addressTypeDefs } from '../address/typeDefs';
import { categoryTypeDefs } from '../category/typeDefs';
import { dishTypeDefs } from '../dish/typeDefs';
import { dishIngredientTypeDefs } from '../dishIngredient/typeDefs';
import { dishMenuTypeDefs } from '../dishMenu/typeDefs';
import { departmentTypeDefs } from '../department/typeDefs';
import { documentTypeTypeDefs } from '../documentType/typeDefs';
import { domainTypeDefs } from '../domain/typeDefs';
import { enterpriseTypeDefs } from '../enterprise/typeDefs';
import { ingredientTypeDefs } from '../ingredient/typeDefs';
import { menuTypeDefs } from '../menu/typeDefs';
import { menuTypeTypeDefs } from '../menuType/typeDefs';
import { municipalityTypeDefs } from '../municipality/typeDefs';
import { subcategoryTypeDefs } from '../subcategory/typeDefs';
import { tableTypeDefs } from '../table/typeDefs';
import { templateTypeDefs } from '../template/typeDefs';
import { userTypeDefs } from '../user/typeDefs';
import { sharedTypeDefs } from './typeDefs';

export const typeDefs = [
  sharedTypeDefs,
  enterpriseTypeDefs,
  domainTypeDefs,
  categoryTypeDefs,
  departmentTypeDefs,
  municipalityTypeDefs,
  subcategoryTypeDefs,
  dishTypeDefs,
  dishIngredientTypeDefs,
  dishMenuTypeDefs,
  ingredientTypeDefs,
  menuTypeDefs,
  menuTypeTypeDefs,
  tableTypeDefs,
  templateTypeDefs,
  documentTypeTypeDefs,
  addressTypeDefs,
  userTypeDefs,
];
