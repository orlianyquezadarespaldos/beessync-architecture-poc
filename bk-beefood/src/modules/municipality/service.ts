/**
 * @file Servicio del catalogo Municipality.
 * @author Orliany Quezada
 */
import { optionalFilters } from '../shared/service';
import { ListMunicipalitiesArgs } from './interface';
import { Municipality } from './model';

async function findById(id: string) {
  return Municipality.findById(id).exec();
}

async function list(filters: ListMunicipalitiesArgs = {}) {
  return Municipality.find(optionalFilters(filters as Record<string, unknown>)).sort({ name: 1 }).exec();
}

export const municipalityService = {
  findById,
  list,
};
