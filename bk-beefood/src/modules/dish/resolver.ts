/**
 * @file Resolvers del modulo Dish.
 * @author Orliany Quezada
 */
import { GraphqlContext } from '../../graphql/context';
import { DishIngredient } from '../dishIngredient/model';
import { Enterprise } from '../enterprise/model';
import { toGraphqlError } from '../shared/errors';
import { requireAuthenticated } from '../shared/service';
import { CreateDishArgs, FindDishArgs, ListDishesArgs, UpdateDishArgs } from './interface';
import { dishService } from './service';

export const dishResolver = {
  Dish: {
    enterprise: (parent: any) => Enterprise.findById(parent.enterpriseId).exec(),
    ingredients: (parent: any) => DishIngredient.find({ dish_id: parent._id }).exec(),
  },
  Query: {
    dish: async (_p: unknown, args: FindDishArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await dishService.findById(args.id);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    dishes: async (_p: unknown, args: ListDishesArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await dishService.list(args);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
  },
  Mutation: {
    createDish: async (_p: unknown, args: CreateDishArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await dishService.create(args.input);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    updateDish: async (_p: unknown, args: UpdateDishArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await dishService.update(args.id, args.input);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    deleteDish: async (_p: unknown, args: FindDishArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await dishService.delete(args.id);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
  },
};
