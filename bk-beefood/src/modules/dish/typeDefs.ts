/**
 * @file Dish module GraphQL type definitions.
 * @author Orliany Quezada
 */
export const dishTypeDefs = `#graphql
  type Dish {
    id: ID!
    name: String!
    rate: String
    prepTime: String
    price: String
    image: String
    description: String
    suggested: Boolean!
    deletedAt: Date
    enterpriseId: ID!
    enterprise: Enterprise
    ingredients: [DishIngredient!]!
    menus: [DishMenu!]!
    createdAt: Date!
    updatedAt: Date!
  }

  input CreateDishInput {
    name: String!
    rate: String
    prepTime: String
    price: String
    image: String
    description: String
    suggested: Boolean = false
    enterpriseId: ID!
    ingredients: [DishIngredientInput!]
  }

  input UpdateDishInput {
    name: String
    rate: String
    prepTime: String
    price: String
    image: String
    description: String
    suggested: Boolean
    enterpriseId: ID
    ingredients: [DishIngredientInput!]
  }

  extend type Query {
    dish(id: ID!): Dish
    dishes(enterpriseId: ID): [Dish!]!
  }

  extend type Mutation {
    createDish(input: CreateDishInput!): Dish!
    updateDish(id: ID!, input: UpdateDishInput!): Dish!
    deleteDish(id: ID!): Dish!
  }
`;
