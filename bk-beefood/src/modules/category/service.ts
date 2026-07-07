/**
 * @file Category module service.
 * @author Orliany Quezada
 */
import { activeQuery, requireNoReferences } from '../shared/service';
import { ConflictError } from '../shared/errors';
import { Subcategory } from '../subcategory/model';
import { Menu } from '../menu/model';
import { validateCreateCategoryInput, validateUpdateCategoryInput } from './interface';
import { Category } from './model';

export const categoryService = {
  /**
   * Finds an active category by id.
   *
   * @param id - Category identifier received from GraphQL arguments.
   * @returns A query resolving to the category document or `null`.
   */
  findById(id: string) {
    return Category.findOne(activeQuery({ _id: id })).exec();
  },
  /**
   * Lists categories defined in the ER diagram.
   *
   * @returns A query resolving to category documents.
   */
  list() {
    return Category.find(activeQuery()).exec();
  },
  /**
   * Creates a category.
   *
   * @param input - Datos recibidos desde GraphQL para crear una categoria.
   * @returns The created category document.
   * @throws ValidationError cuando la entrada no es valida.
   */
  async create(input: unknown) {
    const data = validateCreateCategoryInput(input);
    return Category.create(data);
  },
  /**
   * Updates an active category.
   *
   * @param id - Category identifier to update.
   * @param input - Datos recibidos desde GraphQL para actualizar una categoria.
   * @returns The updated category document.
   */
  async update(id: string, input: unknown) {
    const data = validateUpdateCategoryInput(input);
    const category = await Category.findOneAndUpdate(activeQuery({ _id: id }), data, { new: true });
    if (!category) {
      throw new ConflictError('Categoria no encontrada');
    }
    return category;
  },
  /**
   * Soft-deletes an active category.
   *
   * @param id - Category identifier to delete.
   * @returns The soft-deleted category document.
   */
  async delete(id: string) {
    await requireNoReferences(Subcategory, { category_id: id }, 'subcategorias');
    await requireNoReferences(Menu, { category_id: id }, 'menus');
    const category = await Category.findOneAndUpdate(
      activeQuery({ _id: id }),
      { deleted_at: new Date() },
      { new: true }
    );
    if (!category) {
      throw new ConflictError('Categoria no encontrada o ya eliminada');
    }
    return category;
  },
};
