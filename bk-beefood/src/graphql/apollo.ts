/**
 * @file Apollo Server mounting for bk-beefood.
 * @author Orliany Quezada
 */
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { Express } from 'express';
import { buildContext } from './context';
import { resolvers } from './resolvers';
import { typeDefs } from '../modules/shared/schema';

/**
 * Mounts the GraphQL endpoint in the Express application.
 *
 * @param app - Express application where `/graphql` will be registered.
 * @returns A promise that resolves after Apollo Server starts and the middleware is mounted.
 */
export async function mountGraphql(app: Express): Promise<void> {
  const server = new ApolloServer({
    typeDefs,
    resolvers,
  });

  await server.start();
  app.use('/graphql', expressMiddleware(server, { context: buildContext }));
}
