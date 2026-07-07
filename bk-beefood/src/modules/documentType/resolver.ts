/**
 * @file Resolvers del catalogo DocumentType.
 * @author Orliany Quezada
 */
import { GraphqlContext } from '../../graphql/context';
import { toGraphqlError } from '../shared/errors';
import { requireAuthenticated } from '../shared/service';
import { FindDocumentTypeArgs } from './interface';
import { documentTypeService } from './service';

export const documentTypeResolver = {
  Query: {
    documentType: async (_p: unknown, args: FindDocumentTypeArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await documentTypeService.findById(args.id);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    documentTypes: async (_p: unknown, _args: unknown, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await documentTypeService.list();
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
  },
};
