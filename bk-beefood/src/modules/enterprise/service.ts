/**
 * @file Enterprise module service.
 * @author Orliany Quezada
 */
import { Address } from '../address/model';
import { Template } from '../template/model';
import { User } from '../user/model';
import { NotFoundError } from '../shared/errors';
import { activeQuery, requireDocument } from '../shared/service';
import { validateCreateEnterpriseInput, validateUpdateEnterpriseInput } from './interface';
import { Enterprise } from './model';

export const enterpriseService = {
  /**
   * Finds an active enterprise by id.
   *
   * @param id - Enterprise identifier received from GraphQL arguments.
   * @returns A query resolving to the enterprise document or `null`.
   */
  findById(id: string) {
    return Enterprise.findOne(activeQuery({ _id: id })).exec();
  },
  /**
   * Lists active enterprises ordered by creation date.
   *
   * @returns A query resolving to active enterprise documents, newest first.
   */
  list() {
    return Enterprise.find(activeQuery()).sort({ createdAt: -1 }).exec();
  },
  /**
   * Creates an enterprise using only the fields present in the ER diagram.
   *
   * @param input - Datos recibidos desde GraphQL para crear una empresa.
   * @returns The created enterprise document.
   * @throws ValidationError cuando la entrada no es valida o NotFoundError cuando una relacion obligatoria no existe.
   */
  async create(input: unknown) {
    const data = validateCreateEnterpriseInput(input);
    await requireDocument(Address, data.addressId, 'Address');
    await requireDocument(Template, data.templateId, 'Template');
    await requireDocument(User, data.userId, 'User');
    return Enterprise.create(data);
  },
  /**
   * Updates an active enterprise using only the fields present in the ER diagram.
   *
   * @param id - Enterprise identifier to update.
   * @param input - Datos recibidos desde GraphQL para actualizar una empresa.
   * @returns The updated enterprise document.
   * @throws ValidationError cuando la entrada no es valida o NotFoundError cuando la empresa o una relacion obligatoria no existe.
   */
  async update(id: string, input: unknown) {
    const data = validateUpdateEnterpriseInput(input);
    await requireDocument(Address, data.addressId, 'Address');
    await requireDocument(Template, data.templateId, 'Template');
    await requireDocument(User, data.userId, 'User');
    const enterprise = await Enterprise.findOneAndUpdate(activeQuery({ _id: id }), data, { new: true });
    if (!enterprise) throw new NotFoundError('Empresa no encontrada');
    return enterprise;
  },
  /**
   * Soft-deletes an enterprise by setting the `deletedAt` diagram field.
   *
   * @param id - Enterprise identifier to delete.
   * @returns The soft-deleted enterprise document.
   * @throws GraphQLError when the enterprise does not exist or is already deleted.
   */
  async delete(id: string) {
    const enterprise = await Enterprise.findOneAndUpdate(
      activeQuery({ _id: id }),
      { deleted_at: new Date() },
      { new: true },
    );
    if (!enterprise) throw new NotFoundError('Empresa no encontrada');
    return enterprise;
  },
};
