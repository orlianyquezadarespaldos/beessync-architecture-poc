/**
 * @file Seeder del catalogo Department con datos de Colombia.
 * @author Orliany Quezada
 */
import { Department } from '../../modules/department/model';

export const colombiaDepartments = [
  'Amazonas',
  'Antioquia',
  'Arauca',
  'Atlantico',
  'Bolivar',
  'Boyaca',
  'Caldas',
  'Caqueta',
  'Casanare',
  'Cauca',
  'Cesar',
  'Choco',
  'Cordoba',
  'Cundinamarca',
  'Guainia',
  'Guaviare',
  'Huila',
  'La Guajira',
  'Magdalena',
  'Meta',
  'Narino',
  'Norte de Santander',
  'Putumayo',
  'Quindio',
  'Risaralda',
  'San Andres y Providencia',
  'Santander',
  'Sucre',
  'Tolima',
  'Valle del Cauca',
  'Vaupes',
  'Vichada',
];

export class DepartmentSeeder {
  async run(): Promise<void> {
    for (const name of colombiaDepartments) {
      await Department.updateOne({ name }, { $set: { name } }, { upsert: true });
    }
  }
}
