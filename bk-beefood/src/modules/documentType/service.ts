/**
 * @file DocumentType module service.
 * @author Orliany Quezada
 */
import { activeQuery } from '../shared/service';
import { DocumentType } from './model';

export const documentTypeService = {
  /**
   * Finds an active document type by id.
   *
   * @param id - Document type identifier received from GraphQL arguments.
   * @returns A query resolving to the document type or `null`.
   */
  findById(id: string) {
    return DocumentType.findOne(activeQuery({ _id: id })).exec();
  },
  /**
   * Lists active document types ordered by creation date.
   *
   * @returns A query resolving to active document type documents, newest first.
   */
  list() {
    return DocumentType.find(activeQuery()).sort({ createdAt: -1 }).exec();
  },
};
