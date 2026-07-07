/**
 * @file Resolvers del modulo Menu.
 * @author Orliany Quezada
 */
import { GraphqlContext } from '../../graphql/context';
import { Category } from '../category/model';
import { DishMenu } from '../dishMenu/model';
import { Enterprise } from '../enterprise/model';
import { MenuType } from '../menuType/model';
import { toGraphqlError } from '../shared/errors';
import { requireAuthenticated } from '../shared/service';
import { Subcategory } from '../subcategory/model';
import { CreateMenuArgs, FindMenuArgs, ListMenusArgs, UpdateMenuArgs } from './interface';
import { menuService } from './service';

export const menuResolver = {
  Menu: {
    enterprise: (parent: any) => Enterprise.findById(parent.enterpriseId).exec(),
    menuType: (parent: any) => MenuType.findById(parent.menuTypeId).exec(),
    subcategory: (parent: any) => Subcategory.findById(parent.subcategoryId).exec(),
    category: (parent: any) => Category.findById(parent.categoryId).exec(),
    dishes: (parent: any) => DishMenu.find({ menu_id: parent._id }).exec(),
  },
  Query: {
    menu: async (_p: unknown, args: FindMenuArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await menuService.findById(args.id);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    menus: async (_p: unknown, args: ListMenusArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await menuService.list(args);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
  },
  Mutation: {
    createMenu: async (_p: unknown, args: CreateMenuArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await menuService.create(args.input);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    updateMenu: async (_p: unknown, args: UpdateMenuArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await menuService.update(args.id, args.input);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    deleteMenu: async (_p: unknown, args: FindMenuArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await menuService.delete(args.id);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
  },
};
