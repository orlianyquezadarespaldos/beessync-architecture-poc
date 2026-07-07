/**
 * @file Resolvers del modulo Enterprise.
 * @author Orliany Quezada
 */
import { GraphqlContext } from '../../graphql/context';
import { Address } from '../address/model';
import { Dish } from '../dish/model';
import { Ingredient } from '../ingredient/model';
import { Menu } from '../menu/model';
import { MenuType } from '../menuType/model';
import { toGraphqlError } from '../shared/errors';
import { activeQuery, requireAuthenticated } from '../shared/service';
import { RestaurantTable } from '../table/model';
import { Template } from '../template/model';
import { User } from '../user/model';
import { CreateEnterpriseArgs, FindEnterpriseArgs, UpdateEnterpriseArgs } from './interface';
import { enterpriseService } from './service';

export const enterpriseResolver = {
  Enterprise: {
    address: (parent: any) => parent.addressId ? Address.findById(parent.addressId).exec() : null,
    template: (parent: any) => parent.templateId ? Template.findById(parent.templateId).exec() : null,
    user: (parent: any) => parent.userId ? User.findById(parent.userId).exec() : null,
    dishes: (parent: any) => Dish.find(activeQuery({ enterprise_id: parent._id })).exec(),
    ingredients: (parent: any) => Ingredient.find(activeQuery({ enterprise_id: parent._id })).exec(),
    menus: (parent: any) => Menu.find(activeQuery({ enterprise_id: parent._id })).exec(),
    menuTypes: (parent: any) => MenuType.find(activeQuery({ enterprise_id: parent._id })).exec(),
    tables: (parent: any) => RestaurantTable.find(activeQuery({ enterprise_id: parent._id })).exec(),
  },
  Query: {
    enterprise: async (_parent: unknown, args: FindEnterpriseArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await enterpriseService.findById(args.id);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    enterprises: async (_parent: unknown, _args: unknown, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await enterpriseService.list();
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
  },
  Mutation: {
    createEnterprise: async (_parent: unknown, args: CreateEnterpriseArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await enterpriseService.create(args.input);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    updateEnterprise: async (_parent: unknown, args: UpdateEnterpriseArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await enterpriseService.update(args.id, args.input);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    deleteEnterprise: async (_parent: unknown, args: FindEnterpriseArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await enterpriseService.delete(args.id);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
  },
};
