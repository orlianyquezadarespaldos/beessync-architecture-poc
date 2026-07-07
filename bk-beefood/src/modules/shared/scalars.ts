/**
 * @file Shared GraphQL scalars for Beefood modules.
 * @author Orliany Quezada
 */
import { GraphQLScalarType, Kind } from 'graphql';

export const DateScalar = new GraphQLScalarType({
  name: 'Date',
  description: 'ISO-8601 date scalar',
  /**
   * Serializes a Date scalar for GraphQL responses.
   *
   * @param value - Internal resolver value, preferably a JavaScript Date.
   * @returns An ISO string when the value is a Date, otherwise the string representation.
   */
  serialize(value) {
    return value instanceof Date ? value.toISOString() : String(value);
  },
  /**
   * Parses a Date scalar from GraphQL variables.
   *
   * @param value - Variable value received from the GraphQL request.
   * @returns A JavaScript Date created from the incoming value.
   */
  parseValue(value) {
    return new Date(String(value));
  },
  /**
   * Parses a Date scalar from an inline GraphQL literal.
   *
   * @param ast - GraphQL AST literal node.
   * @returns A JavaScript Date for string literals or `null` for unsupported literal kinds.
   */
  parseLiteral(ast) {
    return ast.kind === Kind.STRING ? new Date(ast.value) : null;
  },
});
