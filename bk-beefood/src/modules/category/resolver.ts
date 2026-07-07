/**
 * @file Category module GraphQL queries and mutations.
 * @author Orliany Quezada
 */
import { GraphqlContext } from '../../graphql/context';
import { Subcategory } from '../subcategory/model';
import { toGraphqlError } from '../shared/errors';
import { requireAuthenticated } from '../shared/service';
import { CreateCategoryArgs, FindCategoryArgs, UpdateCategoryArgs } from './interface';
import { categoryService } from './service';

export const categoryResolver = {
  Category: {
    subcategories: (parent: any) => Subcategory.find({ category_id: parent._id, deleted_at: { $exists: false } }).exec(),
  },
  Query: {
    category: async (_p: unknown, args: FindCategoryArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await categoryService.findById(args.id);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    categories: async (_p: unknown, _args: unknown, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await categoryService.list();
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
  },
  Mutation: {
    createCategory: async (_p: unknown, args: CreateCategoryArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await categoryService.create(args.input);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    updateCategory: async (_p: unknown, args: UpdateCategoryArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await categoryService.update(args.id, args.input);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    deleteCategory: async (_p: unknown, args: FindCategoryArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await categoryService.delete(args.id);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
  },
};
