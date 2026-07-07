/**
 * @file User module service with bcrypt hashing and uniqueness checks.
 * @author Antigravity
 */
import bcrypt from 'bcryptjs';
import { DocumentType } from '../documentType/model';
import { ConflictError } from '../shared/errors';
import { activeQuery, requireDocument } from '../shared/service';
import { validateCreateUserInput, validateUpdateUserInput } from './interface';
import { User } from './model';

export const userService = {
  /**
   * Finds an active Beefood user by id.
   *
   * @param id - User identifier received from GraphQL arguments.
   * @returns A query resolving to the user document or `null`.
   */
  findById(id: string) {
    return User.findOne(activeQuery({ _id: id })).exec();
  },
  /**
   * Lists active Beefood users ordered by creation date.
   *
   * @returns A query resolving to active user documents, newest first.
   */
  list() {
    return User.find(activeQuery()).sort({ createdAt: -1 }).exec();
  },
  /**
   * Creates a Beefood user after validating parent user and document type relations.
   * Hashes the password and enforces email uniqueness.
   *
   * @param input - Datos recibidos desde GraphQL para crear un usuario.
   * @returns The created user document.
   * @throws ValidationError cuando la entrada no es valida o NotFoundError cuando una referencia no existe.
   */
  async create(input: unknown) {
    const data = validateCreateUserInput(input);
    await requireDocument(User, data.parentId, 'Parent user');
    await requireDocument(DocumentType, data.documentTypeId, 'Document type');

    const duplicate = await User.findOne(activeQuery({ email: data.email })).exec();
    if (duplicate) {
      throw new ConflictError('El correo electronico ya esta registrado');
    }

    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }

    return User.create(data);
  },
  /**
   * Updates an active Beefood user.
   * Hashes the password if updated and validates references and email uniqueness.
   *
   * @param id - User identifier to update.
   * @param input - Datos recibidos desde GraphQL para actualizar un usuario.
   * @returns The updated user document.
   * @throws ConflictError si el usuario no existe.
   */
  async update(id: string, input: unknown) {
    const data = validateUpdateUserInput(input);
    if (data.parentId) {
      await requireDocument(User, data.parentId, 'Parent user');
    }
    if (data.documentTypeId) {
      await requireDocument(DocumentType, data.documentTypeId, 'Document type');
    }

    if (data.email) {
      const duplicate = await User.findOne(activeQuery({ email: data.email, _id: { $ne: id } })).exec();
      if (duplicate) {
        throw new ConflictError('El correo electronico ya esta en uso por otro usuario');
      }
    }

    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }

    const user = await User.findOneAndUpdate(activeQuery({ _id: id }), data, { new: true });
    if (!user) {
      throw new ConflictError('Usuario no encontrado');
    }
    return user;
  },
  /**
   * Soft-deletes an active Beefood user.
   *
   * @param id - User identifier to delete.
   * @returns The soft-deleted user document.
   * @throws ConflictError si el usuario no existe o ya fue eliminado.
   */
  async delete(id: string) {
    const user = await User.findOneAndUpdate(
      activeQuery({ _id: id }),
      { deleted_at: new Date() },
      { new: true }
    );
    if (!user) {
      throw new ConflictError('Usuario no encontrado o ya eliminado');
    }
    return user;
  },
};
