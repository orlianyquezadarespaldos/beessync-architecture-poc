/**
 * @file Menu module service.
 * @author Orliany Quezada
 */
import { Category } from '../category/model';
import { Enterprise } from '../enterprise/model';
import { dishMenuService } from '../dishMenu/service';
import { DishMenu } from '../dishMenu/model';
import { MenuType } from '../menuType/model';
import { ConflictError } from '../shared/errors';
import { activeQuery, optionalFilters, requireDocument } from '../shared/service';
import { Subcategory } from '../subcategory/model';
import { ListMenusArgs, validateCreateMenuInput, validateUpdateMenuInput } from './interface';
import { Menu } from './model';

async function findById(id: string) {
  return Menu.findOne(activeQuery({ _id: id })).exec();
}

async function list(filters: ListMenusArgs) {
  return Menu.find(activeQuery(optionalFilters(filters as Record<string, unknown>))).exec();
}

async function create(input: unknown) {
  const data = validateCreateMenuInput(input);
  const { dishes, ...menuData } = data;
  await requireDocument(Enterprise, data.enterpriseId, 'Enterprise');
  await requireDocument(MenuType, data.menuTypeId, 'MenuType');
  await requireDocument(Subcategory, data.subcategoryId, 'Subcategory');
  await requireDocument(Category, data.categoryId, 'Category');
  const menu = await Menu.create(menuData);
  await dishMenuService.replaceForMenu(String(menu._id), dishes || []);
  return menu;
}

async function update(id: string, input: unknown) {
  const data = validateUpdateMenuInput(input);
  const { dishes, ...menuData } = data;

  if (menuData.enterpriseId) await requireDocument(Enterprise, menuData.enterpriseId, 'Enterprise');
  if (menuData.menuTypeId) await requireDocument(MenuType, menuData.menuTypeId, 'MenuType');
  if (menuData.subcategoryId) await requireDocument(Subcategory, menuData.subcategoryId, 'Subcategory');
  if (menuData.categoryId) await requireDocument(Category, menuData.categoryId, 'Category');

  const menu = await Menu.findOneAndUpdate(activeQuery({ _id: id }), menuData, { new: true });
  if (!menu) {
    throw new ConflictError('Menu no encontrado');
  }

  if (dishes) {
    await dishMenuService.replaceForMenu(String(menu._id), dishes);
  }
  return menu;
}


async function remove(id: string) {
  await DishMenu.deleteMany({ menu_id: id });
  const menu = await Menu.findOneAndUpdate(
    activeQuery({ _id: id }),
    { deleted_at: new Date() },
    { new: true }
  );
  if (!menu) {
    throw new ConflictError('Menu no encontrado o ya eliminado');
  }
  return menu;
}

export const menuService = {
  findById,
  list,
  create,
  update,
  delete: remove,
};
