/**
 * @file Seeder del catalogo DocumentType.
 * @author Orliany Quezada
 */
import { DocumentType } from '../../modules/documentType/model';

export class DocumentTypeSeeder {
  async run(): Promise<void> {
    const documents = ['Cedula de ciudadania', 'Cedula de extranjeria', 'NIT', 'Pasaporte'];
    for (const name of documents) {
      await DocumentType.updateOne({ name }, { $set: { name } }, { upsert: true });
    }
  }
}
