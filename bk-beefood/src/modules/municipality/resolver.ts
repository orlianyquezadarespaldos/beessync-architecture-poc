/**
 * @file Resolvers del catalogo Municipality.
 * @author Orliany Quezada
 */
import { GraphqlContext } from '../../graphql/context';
import { Department } from '../department/model';
import { toGraphqlError } from '../shared/errors';
import { requireAuthenticated } from '../shared/service';
import { FindMunicipalityArgs, ListMunicipalitiesArgs } from './interface';
import { municipalityService } from './service';

export const municipalityResolver = {
  Municipality: {
    department: (parent: any) => Department.findById(parent.departmentId).exec(),
  },
  Query: {
    municipality: async (_p: unknown, args: FindMunicipalityArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await municipalityService.findById(args.id);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    municipalities: async (_p: unknown, args: { input?: ListMunicipalitiesArgs }, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await municipalityService.list(args.input || {});
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
  },
};
