/**
 * @file Shared service helpers for Beefood GraphQL modules.
 * @author Orliany Quezada
 */
import mongoose from 'mongoose';
import { GraphqlContext } from '../../graphql/context';
import { ConflictError, NotFoundError, UnauthorizedError } from './errors';

export type Id = string | mongoose.Types.ObjectId;

/**
 * Requires an authenticated GraphQL request.
 *
 * @param context - GraphQL context built from the request Authorization header.
 * @returns Nothing when the context contains an authenticated user.
 * @throws GraphQLError with `UNAUTHENTICATED` when the request has no valid user.
 */
export function requireAuthenticated(context: GraphqlContext): void {
  if (!context.user) {
    throw new UnauthorizedError();
  }
}

/**
 * Builds a query that excludes soft-deleted documents.
 *
 * @param extra - Additional MongoDB filters to merge with the active-document condition.
 * @returns A MongoDB filter object with `deleted_at` excluded.
 */
export function activeQuery(extra: Record<string, unknown> = {}) {
  return { ...extra, deleted_at: { $exists: false } };
}

/**
 * Builds a Mongo query from optional GraphQL filters.
 *
 * @param filters - Filter object that may contain undefined or null values.
 * @returns A new filter object containing only defined values.
 */
export function optionalFilters(filters: Record<string, unknown>) {
  const aliases: Record<string, string> = {
    categoryId: 'category_id',
    departmentId: 'department_id',
    dishId: 'dish_id',
    documentTypeId: 'document_type_id',
    enterpriseId: 'enterprise_id',
    ingredientId: 'ingredient_id',
    menuId: 'menu_id',
    menuTypeId: 'menu_type_id',
    municipalityId: 'municipality_id',
    parentId: 'parent_id',
    roleId: 'role_id',
    subcategoryId: 'subcategory_id',
    templateId: 'template_id',
    userId: 'user_id',
  };

  return Object.fromEntries(
    Object.entries(filters)
      .filter(([, value]) => value !== undefined && value !== null)
      .map(([key, value]) => [aliases[key] || key, value]),
  );
}

/**
 * Ensures a referenced document exists.
 *
 * @param model - Mongoose model where the referenced document should exist.
 * @param id - Optional document id; when absent the check is skipped.
 * @param label - Entity name used in the GraphQL error message.
 * @returns A promise that resolves when the reference is absent or points to an active document.
 * @throws GraphQLError with `BAD_USER_INPUT` when the id points to a missing or soft-deleted document.
 */
export async function requireDocument(model: mongoose.Model<any>, id: Id | undefined, label: string): Promise<void> {
  if (!id) {
    return;
  }

  const document = await model.findById(id);
  if (!document || document.deletedAt) {
    throw new NotFoundError(`${label} no encontrado`);
  }
}

/**
 * Verifies that a resource has no active references before deletion.
 *
 * @param model - Mongoose model to query for references.
 * @param filter - Query filter containing reference fields.
 * @param label - Label describing the parent relations.
 * @throws ConflictError when a referencing document is found.
 */
export async function requireNoReferences(
  model: mongoose.Model<any>,
  filter: Record<string, unknown>,
  label: string
): Promise<void> {
  const exists = await model.findOne(activeQuery(filter)).exec();
  if (exists) {
    throw new ConflictError(`No se puede eliminar porque tiene ${label} asociados`);
  }
}


