/**
 * @file Enterprise module GraphQL type definitions.
 * @author Orliany Quezada
 */
export const enterpriseTypeDefs = `#graphql
  type Enterprise {
    id: ID!
    documentNumber: String
    banner: String
    email: String
    logo: String
    name: String!
    phone: String
    slogan: String
    status: Boolean!
    deletedAt: Date
    addressId: ID!
    templateId: ID!
    userId: ID!
    address: Address
    template: Template
    user: User
    dishes: [Dish!]!
    ingredients: [Ingredient!]!
    menus: [Menu!]!
    menuTypes: [MenuType!]!
    tables: [Table!]!
    createdAt: Date!
    updatedAt: Date!
  }

  input CreateEnterpriseInput {
    documentNumber: String
    banner: String
    email: String
    logo: String
    name: String!
    phone: String
    slogan: String
    status: Boolean = true
    addressId: ID!
    templateId: ID!
    userId: ID!
  }

  input UpdateEnterpriseInput {
    documentNumber: String
    banner: String
    email: String
    logo: String
    name: String
    phone: String
    slogan: String
    status: Boolean
    addressId: ID
    templateId: ID
    userId: ID
  }

  extend type Query {
    enterprise(id: ID!): Enterprise
    enterprises: [Enterprise!]!
  }

  extend type Mutation {
    createEnterprise(input: CreateEnterpriseInput!): Enterprise!
    updateEnterprise(id: ID!, input: UpdateEnterpriseInput!): Enterprise!
    deleteEnterprise(id: ID!): Enterprise!
  }
`;
