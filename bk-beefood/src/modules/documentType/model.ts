/**
 * @file DocumentType model for enterprise identity documents.
 * @author Orliany Quezada
 */
import mongoose, { Schema } from 'mongoose';

export interface DocumentTypeDocument extends mongoose.Document {
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

const documentTypeSchema = new Schema<DocumentTypeDocument>(
  {
    name: { type: String, required: true, trim: true },
  },
  { collection: 'document_types', timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } },
);

export const DocumentType = mongoose.model<DocumentTypeDocument>('DocumentType', documentTypeSchema);
