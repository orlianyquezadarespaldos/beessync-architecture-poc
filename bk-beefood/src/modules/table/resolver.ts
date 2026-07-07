/**
 * @file Resolvers del modulo Table.
 * @author Orliany Quezada
 */
import { GraphqlContext } from '../../graphql/context';
import { Enterprise } from '../enterprise/model';
import { toGraphqlError } from '../shared/errors';
import { requireAuthenticated } from '../shared/service';
import { CreateTableArgs, FindTableArgs, ListTablesArgs, TableQrArgs, UpdateTableArgs } from './interface';
import { tableService } from './service';

export const tableResolver = {
  Table: {
    enterprise: (parent: any) => Enterprise.findById(parent.enterpriseId).exec(),
    menuUrl: (parent: any) => tableService.menuUrl(parent),
    qrCode: (parent: any) => tableService.qrCode(parent),
  },
  Query: {
    table: async (_p: unknown, args: FindTableArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await tableService.findById(args.id);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    tables: async (_p: unknown, args: ListTablesArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await tableService.list(args);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    tableQr: async (_p: unknown, args: TableQrArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await tableService.tableQr(args.input);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
  },
  Mutation: {
    createTable: async (_p: unknown, args: CreateTableArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await tableService.create(args.input);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    updateTable: async (_p: unknown, args: UpdateTableArgs, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await tableService.update(args.id, args.input);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
    deleteTable: async (_p: unknown, args: { id: string }, context: GraphqlContext) => {
      try {
        requireAuthenticated(context);
        return await tableService.delete(args.id);
      } catch (error) {
        throw toGraphqlError(error);
      }
    },
  },
};

