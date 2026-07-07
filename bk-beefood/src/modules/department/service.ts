/**
 * @file Servicio del catalogo Department.
 * @author Orliany Quezada
 */
import { Department } from './model';

async function findById(id: string) {
  return Department.findById(id).exec();
}

async function list() {
  return Department.find().sort({ name: 1 }).exec();
}

export const departmentService = {
  findById,
  list,
};
