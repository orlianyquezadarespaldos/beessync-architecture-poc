/**
 * @file Ejecutor principal de seeders de Beefood.
 * @author Orliany Quezada
 */
import { connectDatabase } from '../../config/database';
import { DocumentTypeSeeder } from './DocumentTypeSeeder';
import { TemplateSeeder } from './TemplateSeeder';
import { DepartmentSeeder } from './DepartmentSeeder';
import { MunicipalitySeeder } from './MunicipalitySeeder';
import mongoose from 'mongoose';

export class DatabaseSeeder {
  async run(): Promise<void> {
    await new DocumentTypeSeeder().run();
    await new TemplateSeeder().run();
    await new DepartmentSeeder().run();
    await new MunicipalitySeeder().run();
  }
}

if (require.main === module) {
  connectDatabase()
    .then(async () => {
      await new DatabaseSeeder().run();
      await mongoose.disconnect();
      console.log('Seeders ejecutados correctamente');
    })
    .catch(async (error) => {
      console.error('No se pudieron ejecutar los seeders', error);
      await mongoose.disconnect();
      process.exit(1);
    });
}
