/**
 * @file Interfaces del catalogo Municipality.
 * @author Orliany Quezada
 */
export interface FindMunicipalityArgs {
  id: string;
}

export interface ListMunicipalitiesArgs {
  departmentId?: string;
}
