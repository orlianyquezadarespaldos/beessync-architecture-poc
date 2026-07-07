/**
 * @file DishMenu module GraphQL type definitions.
 * @author Orliany Quezada
 */
export const dishMenuTypeDefs = `#graphql
  type DishMenu {
    id: ID!
    menuId: ID!
    dishId: ID!
    menu: Menu
    dish: Dish
    createdAt: Date!
    updatedAt: Date!
  }

  input CreateDishMenuInput {
    dishId: ID!
  }
`;
