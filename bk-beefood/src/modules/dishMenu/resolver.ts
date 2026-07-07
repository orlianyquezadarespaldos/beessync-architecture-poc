/**
 * @file Resolvers internos del tipo DishMenu.
 * @author Orliany Quezada
 */
import { Dish } from '../dish/model';
import { Menu } from '../menu/model';

export const dishMenuResolver = {
  DishMenu: {
    menu: (parent: any) => Menu.findById(parent.menuId).exec(),
    dish: (parent: any) => Dish.findById(parent.dishId).exec(),
  },
};
