/**
 * @file Template module service.
 * @author Orliany Quezada
 */
import { Template } from './model';

export const templateService = {
  /**
   * Finds a template by id.
   *
   * @param id - Template identifier received from GraphQL arguments.
   * @returns A query resolving to the template document or `null`.
   */
  findById(id: string) {
    return Template.findById(id).exec();
  },
  /**
   * Lists templates ordered by creation date.
   *
   * @returns A query resolving to template documents, newest first.
   */
  list() {
    return Template.find().sort({ createdAt: -1 }).exec();
  },
};
