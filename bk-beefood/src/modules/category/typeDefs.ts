/**
 * @file Category module GraphQL type definitions.
 * @author Orliany Quezada
 */
export const categoryTypeDefs = `#graphql
  type Category {
    id: ID!
    name: String!
    subcategories: [Subcategory!]!
    createdAt: Date!
    updatedAt: Date!
  }

  input CreateCategoryInput {
    name: String!
  }

  input UpdateCategoryInput {
    name: String
  }

  extend type Query {
    category(id: ID!): Category
    categories: [Category!]!
  }

  extend type Mutation {
    createCategory(input: CreateCategoryInput!): Category!
    updateCategory(id: ID!, input: UpdateCategoryInput!): Category!
    deleteCategory(id: ID!): Category!
  }
`;
