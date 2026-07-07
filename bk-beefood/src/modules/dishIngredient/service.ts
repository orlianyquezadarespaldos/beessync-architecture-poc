/**
 * @file DishIngredient module service.
 * @author Orliany Quezada
 */
import { Dish } from '../dish/model';
import { Ingredient } from '../ingredient/model';
import { optionalFilters, requireDocument } from '../shared/service';
import { CreateDishIngredientInput, ListDishIngredientsArgs, validateCreateDishIngredientInput } from './interface';
import { DishIngredient } from './model';

async function findById(id: string) {
  return DishIngredient.findById(id).exec();
}

async function list(filters: ListDishIngredientsArgs) {
  return DishIngredient.find(optionalFilters(filters as Record<string, unknown>)).exec();
}

async function create(input: unknown) {
  const data = validateCreateDishIngredientInput(input);
  await requireDocument(Dish, data.dishId, 'Dish');
  await requireDocument(Ingredient, data.ingredientId, 'Ingredient');
  return DishIngredient.create(data);
}

async function replaceForDish(dishId: string, ingredients: Omit<CreateDishIngredientInput, 'dishId'>[] = []) {
  await DishIngredient.deleteMany({ dish_id: dishId });
  if (!ingredients.length) return [];

  const docs = [];
  for (const ingredient of ingredients) {
    const data = validateCreateDishIngredientInput({ ...ingredient, dishId });
    await requireDocument(Ingredient, data.ingredientId, 'Ingredient');
    docs.push({
      min: data.min,
      max: data.max,
      fixed: data.fixed,
      status: data.status,
      dish_id: data.dishId,
      ingredient_id: data.ingredientId,
    });
  }

  return DishIngredient.insertMany(docs);
}

export const dishIngredientService = {
  findById,
  list,
  create,
  replaceForDish,
};
