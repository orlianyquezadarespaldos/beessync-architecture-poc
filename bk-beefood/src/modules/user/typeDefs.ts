/**
 * @file User module GraphQL type definitions.
 * @author Orliany Quezada
 */
export const userTypeDefs = `#graphql
  type User {
    id: ID!
    beessyncUserId: ID
    firstName: String!
    lastName: String
    email: String!
    password: String
    deletedAt: Date
    parentId: ID
    roleId: ID
    documentTypeId: ID
    parent: User
    documentType: DocumentType
    createdAt: Date!
    updatedAt: Date!
  }

  input CreateUserInput {
    beessyncUserId: ID
    firstName: String!
    lastName: String
    email: String!
    password: String
    parentId: ID
    roleId: ID
    documentTypeId: ID
  }

  input UpdateUserInput {
    beessyncUserId: ID
    firstName: String
    lastName: String
    email: String
    password: String
    parentId: ID
    roleId: ID
    documentTypeId: ID
  }

  extend type Query {
    user(id: ID!): User
    users: [User!]!
  }

  extend type Mutation {
    createUser(input: CreateUserInput!): User!
    updateUser(id: ID!, input: UpdateUserInput!): User!
    deleteUser(id: ID!): User!
  }
`;
