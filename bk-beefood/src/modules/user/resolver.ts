/**
 * @file User module GraphQL queries and mutations.
 * @author Orliany Quezada
 */
import { GraphqlContext } from '../../graphql/context';
import { DocumentType } from '../documentType/model';
import { toGraphqlError } from '../shared/errors';
import { requireAuthenticated } from '../shared/service';
import { User } from './model';
import { userService } from './service';

/**
 * Resolver map for Beefood User queries and mutations.
 *
 * @param _p - Parent resolver value; unused for root User operations.
 * @param args - GraphQL arguments such as `id` or `input`.
 * @param context - GraphQL context used to require an authenticated user.
 * @returns User documents, user lists or the created/updated/deleted user returned by `userService`.
 */
export const userResolver = {
  User: {
    parent: (parent: any) => parent.parentId ? User.findById(parent.parentId).exec() : null,
    documentType: (parent: any) => parent.documentTypeId ? DocumentType.findById(parent.documentTypeId).exec() : null,
  },
  Query: {
    user: (_p: unknown, args: { id: string }, context: GraphqlContext) => {
      requireAuthenticated(context);
      return userService.findById(args.id);
    },
    users: (_p: unknown, _args: unknown, context: GraphqlContext) => {
      requireAuthenticated(context);
      return userService.list();
    },
  },
  Mutation: {
    createUser: (_p: unknown, args: { input: unknown }, context: GraphqlContext) => {
      requireAuthenticated(context);
      return userService.create(args.input).catch(toGraphqlError);
    },
    updateUser: (_p: unknown, args: { id: string; input: unknown }, context: GraphqlContext) => {
      requireAuthenticated(context);
      return userService.update(args.id, args.input).catch(toGraphqlError);
    },
    deleteUser: (_p: unknown, args: { id: string }, context: GraphqlContext) => {
      requireAuthenticated(context);
      return userService.delete(args.id).catch(toGraphqlError);
    },
  },
};
