/**
 * @file Template module GraphQL type definitions.
 * @author Orliany Quezada
 */
export const templateTypeDefs = `#graphql
  type Template {
    id: ID!
    name: String!
    description: String
    status: Boolean!
    createdAt: Date!
    updatedAt: Date!
  }
  extend type Query {
    template(id: ID!): Template
    templates: [Template!]!
  }
`;
