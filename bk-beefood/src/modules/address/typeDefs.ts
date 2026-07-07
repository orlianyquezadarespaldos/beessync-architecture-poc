/**
 * @file Address module GraphQL type definitions.
 * @author Orliany Quezada
 */
export const addressTypeDefs = `#graphql
  type Address {
    id: ID!
    address: String
    zipCode: String
    departmentId: ID
    municipalityId: ID
    department: Department
    municipality: Municipality
    deletedAt: Date
    enterprise: Enterprise
    createdAt: Date!
    updatedAt: Date!
  }

  input CreateAddressInput {
    address: String
    zipCode: String
    departmentId: ID
    municipalityId: ID
  }

  input UpdateAddressInput {
    address: String
    zipCode: String
    departmentId: ID
    municipalityId: ID
  }

  extend type Query {
    address(id: ID!): Address
    addresses(departmentId: ID, municipalityId: ID): [Address!]!
  }

  extend type Mutation {
    createAddress(input: CreateAddressInput!): Address!
    updateAddress(id: ID!, input: UpdateAddressInput!): Address!
    deleteAddress(id: ID!): Address!
  }
`;
