/**
 * @file Subcategory module GraphQL queries and mutations.
 * @author Orliany Quezada
 */
import { GraphqlContext } from '../../graphql/context';
import { Category } from '../category/model';
import { requireAuthenticated } from '../shared/service';
import { toGraphqlError } from '../shared/errors';
import { subcategoryService } from './service';

/**
 * Resolver map for Subcategory queries and mutations.
 *
 * @param _p - Parent resolver value; unused for root Subcategory operations.
 * @param args - GraphQL arguments such as `id`, filters or `input`.
 * @param context - GraphQL context used to require an authenticated user.
 * @returns Subcategory documents, subcategory lists or the created/updated/deleted subcategory returned by `subcategoryService`.
 */
export const subcategoryResolver = {
  Subcategory: {
    category: (parent: any) => Category.findById(parent.categoryId).exec(),
  },
  Query: {
    subcategory: (_p: unknown, args: { id: string }, context: GraphqlContext) => {
      requireAuthenticated(context);
      return subcategoryService.findById(args.id);
    },
    subcategories: (_p: unknown, args: { categoryId?: string }, context: GraphqlContext) => {
      requireAuthenticated(context);
      return subcategoryService.list(args);
    },
  },
  Mutation: {
    createSubcategory: (_p: unknown, args: { input: unknown }, context: GraphqlContext) => {
      requireAuthenticated(context);
      return subcategoryService.create(args.input).catch(toGraphqlError);
    },
    updateSubcategory: (_p: unknown, args: { id: string; input: unknown }, context: GraphqlContext) => {
      requireAuthenticated(context);
      return subcategoryService.update(args.id, args.input).catch(toGraphqlError);
    },
    deleteSubcategory: (_p: unknown, args: { id: string }, context: GraphqlContext) => {
      requireAuthenticated(context);
      return subcategoryService.delete(args.id).catch(toGraphqlError);
    },
  },
};

