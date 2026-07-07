/**
 * @file Address module service.
 * @author Orliany Quezada
 */
import { activeQuery, optionalFilters, requireNoReferences } from '../shared/service';
import { ConflictError } from '../shared/errors';
import { Enterprise } from '../enterprise/model';
import { validateCreateAddressInput, validateUpdateAddressInput } from './interface';
import { Address } from './model';

export const addressService = {
  /**
   * Finds an active address by id.
   *
   * @param id - Address identifier received from GraphQL arguments.
   * @returns A query resolving to the address document or `null`.
   */
  findById(id: string) {
    return Address.findOne(activeQuery({ _id: id })).exec();
  },
  /**
   * Lists active addresses using optional department and municipality filtering.
   *
   * @param filters - Optional filters accepted by the `addresses` query.
   * @returns A query resolving to matching active address documents.
   */
  list(filters: { departmentId?: string; municipalityId?: string }) {
    return Address.find(activeQuery(optionalFilters(filters))).exec();
  },
  /**
   * Creates an address with the same fields defined in the ER diagram.
   *
   * @param input - Datos recibidos desde GraphQL para crear una direccion.
   * @returns The created address document.
   * @throws ValidationError cuando la entrada no es valida.
   */
  async create(input: unknown) {
    const data = validateCreateAddressInput(input);
    if (data.address) {
      const duplicate = await Address.findOne(activeQuery({ address: data.address })).exec();
      if (duplicate) {
        throw new ConflictError('Ya existe una direccion con ese nombre');
      }
    }
    return Address.create(data);
  },
  /**
   * Updates an active address.
   *
   * @param id - Address identifier to update.
   * @param input - Datos recibidos desde GraphQL para actualizar una direccion.
   * @returns The updated address document.
   */
  async update(id: string, input: unknown) {
    const data = validateUpdateAddressInput(input);
    if (data.address) {
      const duplicate = await Address.findOne(activeQuery({ address: data.address, _id: { $ne: id } })).exec();
      if (duplicate) {
        throw new ConflictError('Ya existe una direccion con ese nombre');
      }
    }
    const address = await Address.findOneAndUpdate(activeQuery({ _id: id }), data, { new: true });
    if (!address) {
      throw new ConflictError('Direccion no encontrada');
    }
    return address;
  },
  /**
   * Soft-deletes an active address.
   *
   * @param id - Address identifier to delete.
   * @returns The soft-deleted address document.
   */
  async delete(id: string) {
    await requireNoReferences(Enterprise, { address_id: id }, 'empresas');
    const address = await Address.findOneAndUpdate(
      activeQuery({ _id: id }),
      { deleted_at: new Date() },
      { new: true }
    );
    if (!address) {
      throw new ConflictError('Direccion no encontrada o ya eliminada');
    }
    return address;
  },
};
