/**
 * @file Seeder del catalogo Municipality con datos de Colombia.
 * @author Orliany Quezada
 */
import { Department } from '../../modules/department/model';
import { Municipality } from '../../modules/municipality/model';

const municipalitiesByDepartment: Record<string, string[]> = {
  Amazonas: ['Leticia', 'Puerto Narino'],
  Antioquia: ['Medellin', 'Bello', 'Envigado', 'Itagui', 'Rionegro'],
  Arauca: ['Arauca', 'Saravena', 'Tame'],
  Atlantico: ['Barranquilla', 'Soledad', 'Malambo'],
  Bolivar: ['Cartagena', 'Magangue', 'Turbaco'],
  Boyaca: ['Tunja', 'Duitama', 'Sogamoso'],
  Caldas: ['Manizales', 'La Dorada', 'Chinchina'],
  Caqueta: ['Florencia', 'San Vicente del Caguan'],
  Casanare: ['Yopal', 'Aguazul', 'Villanueva'],
  Cauca: ['Popayan', 'Santander de Quilichao'],
  Cesar: ['Valledupar', 'Aguachica'],
  Choco: ['Quibdo', 'Istmina'],
  Cordoba: ['Monteria', 'Lorica', 'Sahagun'],
  Cundinamarca: ['Bogota', 'Soacha', 'Chia', 'Zipaquira', 'Facatativa'],
  Guainia: ['Inirida'],
  Guaviare: ['San Jose del Guaviare'],
  Huila: ['Neiva', 'Pitalito', 'Garzon'],
  'La Guajira': ['Riohacha', 'Maicao'],
  Magdalena: ['Santa Marta', 'Cienaga'],
  Meta: ['Villavicencio', 'Acacias'],
  Narino: ['Pasto', 'Ipiales', 'Tumaco'],
  'Norte de Santander': ['Cucuta', 'Ocaña', 'Pamplona'],
  Putumayo: ['Mocoa', 'Puerto Asis'],
  Quindio: ['Armenia', 'Calarca'],
  Risaralda: ['Pereira', 'Dosquebradas', 'Santa Rosa de Cabal'],
  'San Andres y Providencia': ['San Andres', 'Providencia'],
  Santander: ['Bucaramanga', 'Floridablanca', 'Giron', 'Piedecuesta'],
  Sucre: ['Sincelejo', 'Corozal'],
  Tolima: ['Ibague', 'Espinal'],
  'Valle del Cauca': ['Cali', 'Palmira', 'Buenaventura', 'Tulua'],
  Vaupes: ['Mitu'],
  Vichada: ['Puerto Carreno'],
};

export class MunicipalitySeeder {
  async run(): Promise<void> {
    for (const [departmentName, municipalities] of Object.entries(municipalitiesByDepartment)) {
      const department = await Department.findOne({ name: departmentName });
      if (!department) {
        continue;
      }
      for (const name of municipalities) {
        await Municipality.updateOne(
          { name, department_id: department._id },
          { $set: { name, department_id: department._id } },
          { upsert: true },
        );
      }
    }
  }
}
