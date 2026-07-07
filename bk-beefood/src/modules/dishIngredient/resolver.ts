/**
 * @file Resolvers internos del tipo DishIngredient.
 * @author Orliany Quezada
 */
import { Dish } from '../dish/model';
import { Ingredient } from '../ingredient/model';

export const dishIngredientResolver = {
  DishIngredient: {
    dish: (parent: any) => Dish.findById(parent.dishId).exec(),
    ingredient: (parent: any) => Ingredient.findById(parent.ingredientId).exec(),
  },
};
