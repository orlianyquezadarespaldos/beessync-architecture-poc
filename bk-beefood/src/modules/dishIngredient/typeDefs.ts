/**
 * @file Dish ingredient module GraphQL type definitions.
 * @author Orliany Quezada
 */
export const dishIngredientTypeDefs = `#graphql
  type DishIngredient {
    id: ID!
    min: String
    max: String
    fixed: Boolean!
    status: Boolean!
    dishId: ID!
    ingredientId: ID!
    dish: Dish
    ingredient: Ingredient
    createdAt: Date!
    updatedAt: Date!
  }

  input DishIngredientInput {
    min: String
    max: String
    fixed: Boolean = false
    status: Boolean = true
    ingredientId: ID!
  }
`;
