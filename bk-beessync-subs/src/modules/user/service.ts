/**
 * @file User module service.
 * @author Orliany Quezada
 */
import { User } from './model';

export const userService = {
  /**
   * Finds an auth user by MongoDB id.
   *
   * @param id - User identifier received from a JWT or route parameter.
   * @returns A query resolving to the user document or `null`.
   */
  findById: (id: string) => User.findById(id),
  /**
   * Lists auth users ordered by creation date.
   *
   * @returns A query resolving to all auth users, newest first.
   */
  list: () => User.find().sort({ createdAt: -1 }),
};
