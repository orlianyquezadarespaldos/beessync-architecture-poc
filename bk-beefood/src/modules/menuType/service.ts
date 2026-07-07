/**
 * @file MenuType module service.
 * @author Orliany Quezada
 */
import { Enterprise } from '../enterprise/model';
import { activeQuery, requireDocument } from '../shared/service';
import { validateCreateMenuTypeInput } from './interface';
import { MenuType } from './model';

export const menuTypeService = {
  /**
   * Finds an active menu type by id.
   *
   * @param id - Identificador del tipo de menú recibido desde argumentos GraphQL.
   * @returns A query resolving to the menu type document or `null`.
   */
  findById(id: string) {
    return MenuType.findOne(activeQuery({ _id: id })).exec();
  },
  /**
   * Lists active menu types, optionally scoped to an enterprise.
   *
   * @param enterpriseId - Optional enterprise id used to filter menu types.
   * @returns A query resolving to matching active menu type documents.
   */
  list(enterpriseId?: string) {
    return MenuType.find(activeQuery(enterpriseId ? { enterprise_id: enterpriseId } : {})).exec();
  },
  /**
   * Creates a menu type after validating its enterprise relation.
   *
   * @param input - Datos recibidos desde GraphQL para crear un tipo de menu.
   * @returns The created menu type document.
   * @throws ValidationError cuando la entrada no es valida o NotFoundError cuando la empresa no existe.
   */
  async create(input: unknown) {
    const data = validateCreateMenuTypeInput(input);
    await requireDocument(Enterprise, data.enterpriseId, 'Enterprise');
    return MenuType.create(data);
  },
};
