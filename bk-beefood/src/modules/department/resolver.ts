/**
 * @file Resolvers del catalogo Department.
 * @author Orliany Quezada
 */
import { GraphqlContext } from '../../graphql/context';
import { Municipality } from '../municipality/model';
import { toGraphqlError } from '../shared/errors';
import { requireAuthenticated } from '../shared/service';
import { FindDepartmentArgs } from './interface';
import { departmentService } from './service';

export const departmentResolver = {
  Department: {
    municipalities: (parent: any) => Municipality.find({ department_id: parent._id }).sort({ name: 1 }).exec(),
  },
  Query: {
    department: async (_p: unknown, args: FindDepartmentArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await departmentService.findById(args.id);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    departments: async (_p: unknown, _args: unknown, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await departmentService.list();
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
  },
};
