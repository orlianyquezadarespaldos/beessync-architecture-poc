/**
 * @file Subcategory module GraphQL type definitions.
 * @author Orliany Quezada
 */
export const subcategoryTypeDefs = `#graphql
  type Subcategory {
    id: ID!
    name: String!
    categoryId: ID!
    category: Category
    createdAt: Date!
    updatedAt: Date!
  }

  input CreateSubcategoryInput {
    name: String!
    categoryId: ID!
  }

  input UpdateSubcategoryInput {
    name: String
    categoryId: ID
  }

  extend type Query {
    subcategory(id: ID!): Subcategory
    subcategories(categoryId: ID): [Subcategory!]!
  }

  extend type Mutation {
    createSubcategory(input: CreateSubcategoryInput!): Subcategory!
    updateSubcategory(id: ID!, input: UpdateSubcategoryInput!): Subcategory!
    deleteSubcategory(id: ID!): Subcategory!
  }
`;
