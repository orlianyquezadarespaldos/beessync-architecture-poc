/**
 * @file Domain module service.
 * @author Orliany Quezada
 */
import { Enterprise } from '../enterprise/model';
import { ConflictError } from '../shared/errors';
import { activeQuery, requireDocument } from '../shared/service';
import { validateCreateDomainInput, validateUpdateDomainInput } from './interface';
import { Domain } from './model';

export const domainService = {
  /**
   * Finds a domain by id.
   *
   * @param id - Domain identifier received from GraphQL arguments.
   * @returns A query resolving to the domain document or `null`.
   */
  findById(id: string) {
    return Domain.findOne(activeQuery({ _id: id })).exec();
  },
  /**
   * Lists domains, optionally scoped to an enterprise.
   *
   * @param enterpriseId - Optional enterprise id used to filter domains.
   * @returns A query resolving to domain documents ordered by newest first.
   */
  list(enterpriseId?: string) {
    return Domain.find(activeQuery(enterpriseId ? { enterprise_id: enterpriseId } : {})).sort({ createdAt: -1 }).exec();
  },
  /**
   * Creates a domain after validating its enterprise relation.
   *
   * @param input - Datos recibidos desde GraphQL para crear un dominio.
   * @returns The created domain document.
   * @throws ValidationError cuando la entrada no es valida o NotFoundError cuando la empresa no existe.
   */
  async create(input: unknown) {
    const data = validateCreateDomainInput(input);
    await requireDocument(Enterprise, data.enterpriseId, 'Enterprise');
    return Domain.create(data);
  },
  /**
   * Updates an active domain.
   *
   * @param id - Domain identifier to update.
   * @param input - Datos recibidos desde GraphQL para actualizar un dominio.
   * @returns The updated domain document.
   */
  async update(id: string, input: unknown) {
    const data = validateUpdateDomainInput(input);
    if (data.enterpriseId) {
      await requireDocument(Enterprise, data.enterpriseId, 'Enterprise');
    }
    const domain = await Domain.findOneAndUpdate(activeQuery({ _id: id }), data, { new: true });
    if (!domain) {
      throw new ConflictError('Dominio no encontrado');
    }
    return domain;
  },
  /**
   * Soft-deletes an active domain.
   *
   * @param id - Domain identifier to delete.
   * @returns The soft-deleted domain document.
   */
  async delete(id: string) {
    const domain = await Domain.findOneAndUpdate(
      activeQuery({ _id: id }),
      { deleted_at: new Date() },
      { new: true }
    );
    if (!domain) {
      throw new ConflictError('Dominio no encontrado o ya eliminado');
    }
    return domain;
  },
};
