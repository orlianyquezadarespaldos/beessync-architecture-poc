/**
 * @file Resolvers del catalogo Template.
 * @author Orliany Quezada
 */
import { GraphqlContext } from '../../graphql/context';
import { toGraphqlError } from '../shared/errors';
import { requireAuthenticated } from '../shared/service';
import { FindTemplateArgs } from './interface';
import { templateService } from './service';

export const templateResolver = {
  Query: {
    template: async (_p: unknown, args: FindTemplateArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await templateService.findById(args.id);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    templates: async (_p: unknown, _args: unknown, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await templateService.list();
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
  },
};
