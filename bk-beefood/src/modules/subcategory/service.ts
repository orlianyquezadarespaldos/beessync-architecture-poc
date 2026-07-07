/**
 * @file Subcategory module service.
 * @author Orliany Quezada
 */
import { Category } from '../category/model';
import { Menu } from '../menu/model';
import { ConflictError } from '../shared/errors';
import { activeQuery, optionalFilters, requireDocument, requireNoReferences } from '../shared/service';
import { validateCreateSubcategoryInput, validateUpdateSubcategoryInput } from './interface';
import { Subcategory } from './model';

export const subcategoryService = {
  /**
   * Finds an active subcategory by id.
   *
   * @param id - Subcategory identifier received from GraphQL arguments.
   * @returns A query resolving to the subcategory document or `null`.
   */
  findById(id: string) {
    return Subcategory.findOne(activeQuery({ _id: id })).exec();
  },
  /**
   * Lists subcategories using optional category filtering.
   *
   * @param filters - Optional filters accepted by the `subcategories` query.
   * @returns A query resolving to matching active subcategory documents.
   */
  list(filters: { categoryId?: string }) {
    return Subcategory.find(activeQuery(optionalFilters(filters))).exec();
  },
  /**
   * Creates a subcategory after validating its category relation.
   *
   * @param input - Datos recibidos desde GraphQL para crear una subcategoria.
   * @returns The created subcategory document.
   * @throws ValidationError cuando la entrada no es valida o NotFoundError cuando la categoria no existe.
   */
  async create(input: unknown) {
    const data = validateCreateSubcategoryInput(input);
    await requireDocument(Category, data.categoryId, 'Category');
    return Subcategory.create(data);
  },
  /**
   * Updates an active subcategory.
   *
   * @param id - Subcategory identifier to update.
   * @param input - Datos recibidos desde GraphQL para actualizar una subcategoria.
   * @returns The updated subcategory document.
   * @throws ConflictError si la subcategoria no existe.
   */
  async update(id: string, input: unknown) {
    const data = validateUpdateSubcategoryInput(input);
    if (data.categoryId) {
      await requireDocument(Category, data.categoryId, 'Category');
    }
    const subcategory = await Subcategory.findOneAndUpdate(activeQuery({ _id: id }), data, { new: true });
    if (!subcategory) {
      throw new ConflictError('Subcategoria no encontrada');
    }
    return subcategory;
  },
  /**
   * Soft-deletes an active subcategory if no menus reference it.
   *
   * @param id - Subcategory identifier to delete.
   * @returns The soft-deleted subcategory document.
   * @throws ConflictError si la subcategoria tiene menus asociados o no existe.
   */
  async delete(id: string) {
    await requireNoReferences(Menu, { subcategory_id: id }, 'menus');
    const subcategory = await Subcategory.findOneAndUpdate(
      activeQuery({ _id: id }),
      { deleted_at: new Date() },
      { new: true }
    );
    if (!subcategory) {
      throw new ConflictError('Subcategoria no encontrada o ya eliminada');
    }
    return subcategory;
  },
};
