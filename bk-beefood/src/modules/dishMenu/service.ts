/**
 * @file DishMenu module service.
 * @author Orliany Quezada
 */
import { Dish } from '../dish/model';
import { Menu } from '../menu/model';
import { optionalFilters, requireDocument } from '../shared/service';
import { CreateDishMenuInput, ListDishMenusArgs, validateCreateDishMenuInput } from './interface';
import { DishMenu } from './model';

async function findById(id: string) {
  return DishMenu.findById(id).exec();
}

async function list(filters: ListDishMenusArgs) {
  return DishMenu.find(optionalFilters(filters as Record<string, unknown>)).exec();
}

async function create(input: unknown) {
  const data = validateCreateDishMenuInput(input);
  await requireDocument(Menu, data.menuId, 'Menu');
  await requireDocument(Dish, data.dishId, 'Dish');
  return DishMenu.create(data);
}

async function replaceForMenu(menuId: string, dishes: Omit<CreateDishMenuInput, 'menuId'>[] = []) {
  await DishMenu.deleteMany({ menu_id: menuId });
  if (!dishes.length) return [];

  const docs = [];
  for (const dish of dishes) {
    const data = validateCreateDishMenuInput({ ...dish, menuId });
    await requireDocument(Dish, data.dishId, 'Dish');
    docs.push({
      menu_id: data.menuId,
      dish_id: data.dishId,
    });
  }

  return DishMenu.insertMany(docs);
}

export const dishMenuService = {
  findById,
  list,
  create,
  replaceForMenu,
};
