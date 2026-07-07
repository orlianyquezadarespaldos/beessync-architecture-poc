/**
 * @file Table module GraphQL type definitions.
 * @author Orliany Quezada
 */
export const tableTypeDefs = `#graphql
  type Table {
    id: ID!
    name: String!
    enterpriseId: ID!
    enterprise: Enterprise
    menuUrl: String!
    qrCode: String!
    deletedAt: Date
    createdAt: Date!
    updatedAt: Date!
  }

  input CreateTableInput {
    name: String!
    enterpriseId: ID!
  }

  input UpdateTableInput {
    name: String
    enterpriseId: ID
  }

  input TableQrInput {
    tableId: ID!
  }

  type TableQr {
    tableId: ID!
    enterpriseId: ID!
    menuUrl: String!
    qrCode: String!
  }

  extend type Query {
    table(id: ID!): Table
    tables(enterpriseId: ID): [Table!]!
    tableQr(input: TableQrInput!): TableQr!
  }

  extend type Mutation {
    createTable(input: CreateTableInput!): Table!
    updateTable(id: ID!, input: UpdateTableInput!): Table!
    deleteTable(id: ID!): Table!
  }
`;
