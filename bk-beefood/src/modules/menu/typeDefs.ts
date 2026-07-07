/**
 * @file Menu module GraphQL type definitions.
 * @author Orliany Quezada
 */
export const menuTypeDefs = `#graphql
  type Menu {
    id: ID!
    name: String!
    status: Boolean!
    deletedAt: Date
    enterpriseId: ID!
    menuTypeId: ID!
    subcategoryId: ID!
    categoryId: ID!
    enterprise: Enterprise
    menuType: MenuType
    subcategory: Subcategory
    category: Category
    dishes: [DishMenu!]!
    createdAt: Date!
    updatedAt: Date!
  }

  input CreateMenuInput {
    name: String!
    status: Boolean = true
    enterpriseId: ID!
    menuTypeId: ID!
    subcategoryId: ID!
    categoryId: ID!
    dishes: [CreateDishMenuInput!]
  }

  input UpdateMenuInput {
    name: String
    status: Boolean
    enterpriseId: ID
    menuTypeId: ID
    subcategoryId: ID
    categoryId: ID
    dishes: [CreateDishMenuInput!]
  }

  extend type Query {
    menu(id: ID!): Menu
    menus(enterpriseId: ID, menuTypeId: ID, subcategoryId: ID, categoryId: ID): [Menu!]!
  }

  extend type Mutation {
    createMenu(input: CreateMenuInput!): Menu!
    updateMenu(id: ID!, input: UpdateMenuInput!): Menu!
    deleteMenu(id: ID!): Menu!
  }
`;
