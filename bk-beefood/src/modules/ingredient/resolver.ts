/**
 * @file Ingredient module GraphQL queries and mutations.
 * @author Orliany Quezada
 */
import { GraphqlContext } from '../../graphql/context';
import { DishIngredient } from '../dishIngredient/model';
import { Enterprise } from '../enterprise/model';
import { toGraphqlError } from '../shared/errors';
import { requireAuthenticated } from '../shared/service';
import { CreateIngredientArgs, FindIngredientArgs, UpdateIngredientArgs } from './interface';
import { ingredientService } from './service';

export const ingredientResolver = {
  Ingredient: {
    enterprise: (parent: any) => Enterprise.findById(parent.enterpriseId).exec(),
    dishes: (parent: any) => DishIngredient.find({ ingredient_id: parent._id }).exec(),
  },
  Query: {
    ingredient: async (_p: unknown, args: FindIngredientArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await ingredientService.findById(args.id);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    ingredients: async (_p: unknown, args: { enterpriseId?: string }, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await ingredientService.list(args.enterpriseId);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
  },
  Mutation: {
    createIngredient: async (_p: unknown, args: CreateIngredientArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await ingredientService.create(args.input);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    updateIngredient: async (_p: unknown, args: UpdateIngredientArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await ingredientService.update(args.id, args.input);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    deleteIngredient: async (_p: unknown, args: FindIngredientArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await ingredientService.delete(args.id);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
  },
};
