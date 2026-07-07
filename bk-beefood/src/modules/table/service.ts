/**
 * @file Table module service.
 * @author Orliany Quezada
 */
import { Enterprise } from '../enterprise/model';
import { ConflictError, NotFoundError } from '../shared/errors';
import { activeQuery, optionalFilters, requireDocument } from '../shared/service';
import { validateCreateTableInput, validateTableQrInput, validateUpdateTableInput } from './interface';
import { RestaurantTable } from './model';
import { buildMenuUrl, buildQrCodeUrl } from './qr';

export const tableService = {
  /**
   * Finds an active table by id.
   *
   * @param id - Table identifier received from GraphQL arguments.
   * @returns A query resolving to the table document or `null`.
   */
  findById(id: string) {
    return RestaurantTable.findOne(activeQuery({ _id: id })).exec();
  },
  /**
   * Lists active tables using an optional enterprise filter.
   *
   * @param filters - Optional filters accepted by the `tables` query.
   * @returns A query resolving to matching active table documents.
   */
  list(filters: { enterpriseId?: string }) {
    return RestaurantTable.find(activeQuery(optionalFilters(filters))).exec();
  },
  /**
   * Creates a table after validating the referenced enterprise.
   *
   * @param input - Datos recibidos desde GraphQL para crear una mesa.
   * @returns The created table document.
   * @throws ValidationError cuando la entrada no es valida o NotFoundError cuando la empresa no existe.
   */
  async create(input: unknown) {
    const data = validateCreateTableInput(input);
    await requireDocument(Enterprise, data.enterpriseId, 'Enterprise');
    return RestaurantTable.create(data);
  },
  async tableQr(input: unknown) {
    const data = validateTableQrInput(input);
    const table = await RestaurantTable.findOne(activeQuery({ _id: data.tableId }));
    if (!table) {
      throw new NotFoundError('Mesa no encontrada');
    }
    await requireDocument(Enterprise, table.enterpriseId, 'Enterprise');
    return {
      tableId: String(table._id),
      enterpriseId: String(table.enterpriseId),
      menuUrl: tableService.menuUrl(table),
      qrCode: tableService.qrCode(table),
    };
  },
  /**
   * Builds the public menu URL for a table.
   *
   * @param table - Table document used to read `enterpriseId` and `_id`.
   * @returns Absolute URL that renders the enterprise menu for that table.
   */
  menuUrl(table: { _id: unknown; enterpriseId: unknown }) {
    return buildMenuUrl(String(table.enterpriseId), String(table._id));
  },
  /**
   * Builds the QR code URL for a table.
   *
   * @param table - Table document used to derive the public menu URL.
   * @returns QR image URL encoding the table public menu URL.
   */
  qrCode(table: { _id: unknown; enterpriseId: unknown }) {
    return buildQrCodeUrl(tableService.menuUrl(table));
  },
  /**
   * Updates an active table.
   *
   * @param id - Table identifier to update.
   * @param input - Datos recibidos desde GraphQL para actualizar una mesa.
   * @returns The updated table document.
   * @throws ConflictError si la mesa no existe.
   */
  async update(id: string, input: unknown) {
    const data = validateUpdateTableInput(input);
    if (data.enterpriseId) {
      await requireDocument(Enterprise, data.enterpriseId, 'Enterprise');
    }
    const table = await RestaurantTable.findOneAndUpdate(activeQuery({ _id: id }), data, { new: true });
    if (!table) {
      throw new ConflictError('Mesa no encontrada');
    }
    return table;
  },
  /**
   * Soft-deletes an active table.
   *
   * @param id - Table identifier to delete.
   * @returns The soft-deleted table document.
   * @throws ConflictError si la mesa no existe o ya fue eliminada.
   */
  async delete(id: string) {
    const table = await RestaurantTable.findOneAndUpdate(
      activeQuery({ _id: id }),
      { deleted_at: new Date() },
      { new: true }
    );
    if (!table) {
      throw new ConflictError('Mesa no encontrada o ya eliminada');
    }
    return table;
  },
};
