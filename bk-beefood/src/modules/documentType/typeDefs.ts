/**
 * @file Document type module GraphQL type definitions.
 * @author Orliany Quezada
 */
export const documentTypeTypeDefs = `#graphql
  type DocumentType {
    id: ID!
    name: String!
    createdAt: Date!
    updatedAt: Date!
  }
  extend type Query {
    documentType(id: ID!): DocumentType
    documentTypes: [DocumentType!]!
  }
`;
