/**
 * @file MenuType module GraphQL queries and mutations.
 * @author Orliany Quezada
 */
import { GraphqlContext } from '../../graphql/context';
import { Enterprise } from '../enterprise/model';
import { Menu } from '../menu/model';
import { activeQuery, requireAuthenticated } from '../shared/service';
import { menuTypeService } from './service';

/**
 * Resolver map for MenuType queries and mutations.
 *
 * @param _p - Parent resolver value; unused for root MenuType operations.
 * @param args - GraphQL arguments such as `id`, `enterpriseId` or `input`.
 * @param context - GraphQL context used to require an authenticated user.
 * @returns MenuType documents, menu type lists or the created menu type returned by `menuTypeService`.
 */
export const menuTypeResolver = {
  MenuType: {
    enterprise: (parent: any) => Enterprise.findById(parent.enterpriseId).exec(),
    menus: (parent: any) => Menu.find(activeQuery({ menu_type_id: parent._id })).exec(),
  },
  Query: {
    menuType: (_p: unknown, args: { id: string }, context: GraphqlContext) => {
      requireAuthenticated(context);
      return menuTypeService.findById(args.id);
    },
    menuTypes: (_p: unknown, args: { enterpriseId?: string }, context: GraphqlContext) => {
      requireAuthenticated(context);
      return menuTypeService.list(args.enterpriseId);
    },
  },
  Mutation: {
    createMenuType: (_p: unknown, args: { input: unknown }, context: GraphqlContext) => {
      requireAuthenticated(context);
      return menuTypeService.create(args.input);
    },
  },
};
