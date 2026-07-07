/**
 * @file Domain module GraphQL queries and mutations.
 * @author Orliany Quezada
 */
import { GraphqlContext } from '../../graphql/context';
import { toGraphqlError } from '../shared/errors';
import { requireAuthenticated } from '../shared/service';
import { CreateDomainArgs, FindDomainArgs, UpdateDomainArgs } from './interface';
import { domainService } from './service';

export const domainResolver = {
  Query: {
    domain: async (_p: unknown, args: FindDomainArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await domainService.findById(args.id);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    domains: async (_p: unknown, args: { enterpriseId?: string }, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await domainService.list(args.enterpriseId);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
  },
  Mutation: {
    createDomain: async (_p: unknown, args: CreateDomainArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await domainService.create(args.input);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    updateDomain: async (_p: unknown, args: UpdateDomainArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await domainService.update(args.id, args.input);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    deleteDomain: async (_p: unknown, args: FindDomainArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await domainService.delete(args.id);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
  },
};
