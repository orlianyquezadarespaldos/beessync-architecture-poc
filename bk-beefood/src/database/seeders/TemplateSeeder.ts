/**
 * @file Seeder del catalogo Template.
 * @author Orliany Quezada
 */
import { Template } from '../../modules/template/model';

export class TemplateSeeder {
  async run(): Promise<void> {
    const templates = [
      { name: 'Basica', description: 'Plantilla simple para menu digital', status: true },
      { name: 'Moderna', description: 'Plantilla visual para restaurantes activos', status: true },
      { name: 'Premium', description: 'Plantilla avanzada para empresas con catalogo amplio', status: true },
    ];
    for (const template of templates) {
      await Template.updateOne({ name: template.name }, { $set: template }, { upsert: true });
    }
  }
}
