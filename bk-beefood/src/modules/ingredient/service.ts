/**
 * @file Ingredient module service.
 * @author Orliany Quezada
 */
import { Enterprise } from '../enterprise/model';
import { DishIngredient } from '../dishIngredient/model';
import { Dish } from '../dish/model';
import { ConflictError } from '../shared/errors';
import { activeQuery, requireDocument, requireNoReferences } from '../shared/service';
import { validateCreateIngredientInput, validateUpdateIngredientInput } from './interface';
import { Ingredient } from './model';

export const ingredientService = {
  /**
   * Finds an active ingredient by id.
   *
   * @param id - Ingredient identifier received from GraphQL arguments.
   * @returns A query resolving to the ingredient document or `null`.
   */
  findById(id: string) {
    return Ingredient.findOne(activeQuery({ _id: id })).exec();
  },
  /**
   * Lists active ingredients, optionally scoped to an enterprise.
   *
   * @param enterpriseId - Optional enterprise id used to filter ingredients.
   * @returns A query resolving to matching active ingredient documents.
   */
  list(enterpriseId?: string) {
    return Ingredient.find(activeQuery(enterpriseId ? { enterprise_id: enterpriseId } : {})).exec();
  },
  /**
   * Creates an ingredient after validating its enterprise relation.
   *
   * @param input - Datos recibidos desde GraphQL para crear un ingrediente.
   * @returns The created ingredient document.
   * @throws ValidationError cuando la entrada no es valida o NotFoundError cuando la empresa no existe.
   */
  async create(input: unknown) {
    const data = validateCreateIngredientInput(input);
    await requireDocument(Enterprise, data.enterpriseId, 'Enterprise');
    return Ingredient.create(data);
  },
  /**
   * Updates an active ingredient.
   *
   * @param id - Ingredient identifier to update.
   * @param input - Datos recibidos desde GraphQL para actualizar un ingrediente.
   * @returns The updated ingredient document.
   */
  async update(id: string, input: unknown) {
    const data = validateUpdateIngredientInput(input);
    if (data.enterpriseId) {
      await requireDocument(Enterprise, data.enterpriseId, 'Enterprise');
    }
    const ingredient = await Ingredient.findOneAndUpdate(activeQuery({ _id: id }), data, { new: true });
    if (!ingredient) {
      throw new ConflictError('Ingrediente no encontrado');
    }
    return ingredient;
  },
  /**
   * Soft-deletes an active ingredient.
   *
   * @param id - Ingredient identifier to delete.
   * @returns The soft-deleted ingredient document.
   */
  async delete(id: string) {
    await requireNoReferences(DishIngredient, { ingredient_id: id }, 'platos');
    const ingredient = await Ingredient.findOneAndUpdate(
      activeQuery({ _id: id }),
      { deleted_at: new Date() },
      { new: true }
    );
    if (!ingredient) throw new ConflictError('Ingrediente no encontrado o ya eliminado');
    return ingredient;
  },
};
