/**
 * @file Dish module service.
 * @author Antigravity
 */
import { Enterprise } from '../enterprise/model';
import { DishMenu } from '../dishMenu/model';
import { Menu } from '../menu/model';
import { DishIngredient } from '../dishIngredient/model';
import { ConflictError } from '../shared/errors';
import { dishIngredientService } from '../dishIngredient/service';
import { activeQuery, optionalFilters, requireDocument } from '../shared/service';
import { ListDishesArgs, validateCreateDishInput, validateUpdateDishInput } from './interface';
import { Dish } from './model';

export const dishService = {
  /**
   * Finds an active dish by id.
   */
  findById(id: string) {
    return Dish.findOne(activeQuery({ _id: id })).exec();
  },

  /**
   * Lists active dishes.
   */
  list(filters: ListDishesArgs) {
    return Dish.find(activeQuery(optionalFilters(filters as Record<string, unknown>))).exec();
  },

  /**
   * Creates a dish.
   */
  async create(input: unknown) {
    const data = validateCreateDishInput(input);
    const { ingredients, ...dishData } = data;
    await requireDocument(Enterprise, data.enterpriseId, 'Enterprise');

    const duplicate = await Dish.findOne(activeQuery({ name: data.name, enterprise_id: data.enterpriseId })).exec();
    if (duplicate) throw new ConflictError('Ya existe un plato con ese nombre en esta empresa');

    const dish = await Dish.create(dishData);
    await dishIngredientService.replaceForDish(String(dish._id), ingredients || []);
    return dish;
  },

  /**
   * Updates an active dish.
   */
  async update(id: string, input: unknown) {
    const data = validateUpdateDishInput(input);
    const { ingredients, ...dishData } = data;
    if (dishData.enterpriseId) await requireDocument(Enterprise, dishData.enterpriseId, 'Enterprise');

    const existingDish = await Dish.findOne(activeQuery({ _id: id })).exec();
    if (!existingDish) throw new ConflictError('Plato no encontrado');

    if (dishData.name) {
      const entId = dishData.enterpriseId || String(existingDish.enterpriseId);
      const duplicate = await Dish.findOne(activeQuery({ name: dishData.name, enterprise_id: entId, _id: { $ne: id } })).exec();
      if (duplicate) throw new ConflictError('Ya existe un plato con ese nombre en esta empresa');
    }

    const dish = await Dish.findOneAndUpdate(activeQuery({ _id: id }), dishData, { new: true });
    if (!dish) throw new ConflictError('Plato no encontrado');
    if (ingredients) await dishIngredientService.replaceForDish(String(dish._id), ingredients);
    return dish;
  },

  /**
   * Soft-deletes a dish and cleans up dependencies.
   */
  async delete(id: string) {
    const assignedRelations = await DishMenu.find({ dish_id: id }).exec();
    for (const rel of assignedRelations) {
      const menu = await Menu.findOne(activeQuery({ _id: rel.menuId })).exec();
      if (menu) throw new ConflictError('No se puede eliminar el plato porque esta asignado a un menu activo');
    }

    // Clean up DishIngredient relations since the dish is soft-deleted
    await DishIngredient.deleteMany({ dish_id: id });

    const dish = await Dish.findOneAndUpdate(
      activeQuery({ _id: id }),
      { deleted_at: new Date() },
      { new: true }
    );
    if (!dish) throw new ConflictError('Plato no encontrado o ya eliminado');
    return dish;
  },
};
