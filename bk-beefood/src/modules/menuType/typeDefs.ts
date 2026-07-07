/**
 * @file Menu type module GraphQL type definitions.
 * @author Orliany Quezada
 */
export const menuTypeTypeDefs = `#graphql
  type MenuType {
    id: ID!
    name: String!
    status: Boolean!
    enterpriseId: ID!
    enterprise: Enterprise
    menus: [Menu!]!
    createdAt: Date!
    updatedAt: Date!
  }

  input CreateMenuTypeInput {
    name: String!
    status: Boolean = true
    enterpriseId: ID!
  }

  extend type Query {
    menuType(id: ID!): MenuType
    menuTypes(enterpriseId: ID): [MenuType!]!
  }

  extend type Mutation {
    createMenuType(input: CreateMenuTypeInput!): MenuType!
  }
`;
