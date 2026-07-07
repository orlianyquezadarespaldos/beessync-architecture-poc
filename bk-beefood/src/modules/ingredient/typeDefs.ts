/**
 * @file Ingredient module GraphQL type definitions.
 * @author Orliany Quezada
 */
export const ingredientTypeDefs = `#graphql
  type Ingredient {
    id: ID!
    name: String!
    deletedAt: Date
    enterpriseId: ID!
    enterprise: Enterprise
    dishes: [DishIngredient!]!
    createdAt: Date!
    updatedAt: Date!
  }

  input CreateIngredientInput {
    name: String!
    enterpriseId: ID!
  }

  input UpdateIngredientInput {
    name: String
    enterpriseId: ID
  }

  extend type Query {
    ingredient(id: ID!): Ingredient
    ingredients(enterpriseId: ID): [Ingredient!]!
  }

  extend type Mutation {
    createIngredient(input: CreateIngredientInput!): Ingredient!
    updateIngredient(id: ID!, input: UpdateIngredientInput!): Ingredient!
    deleteIngredient(id: ID!): Ingredient!
  }
`;
