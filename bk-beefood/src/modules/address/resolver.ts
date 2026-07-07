/**
 * @file Resolvers del modulo Address.
 * @author Orliany Quezada
 */
import { GraphqlContext } from '../../graphql/context';
import { Department } from '../department/model';
import { Enterprise } from '../enterprise/model';
import { Municipality } from '../municipality/model';
import { toGraphqlError } from '../shared/errors';
import { requireAuthenticated } from '../shared/service';
import { CreateAddressArgs, FindAddressArgs, ListAddressesArgs, UpdateAddressArgs } from './interface';
import { addressService } from './service';

export const addressResolver = {
  Address: {
    department: async (parent: any) => parent.departmentId ? Department.findById(parent.departmentId).exec() : null,
    municipality: async (parent: any) => parent.municipalityId ? Municipality.findById(parent.municipalityId).exec() : null,
    enterprise: async (parent: any) => Enterprise.findOne({ address_id: parent._id, deleted_at: { $exists: false } }).exec(),
  },
  Query: {
    address: async (_p: unknown, args: FindAddressArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await addressService.findById(args.id);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    addresses: async (_p: unknown, args: ListAddressesArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await addressService.list(args);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
  },
  Mutation: {
    createAddress: async (_p: unknown, args: CreateAddressArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await addressService.create(args.input);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    updateAddress: async (_p: unknown, args: UpdateAddressArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await addressService.update(args.id, args.input);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    deleteAddress: async (_p: unknown, args: FindAddressArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await addressService.delete(args.id);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
  },
};
