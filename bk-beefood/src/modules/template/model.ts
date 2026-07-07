/**
 * @file Template model for enterprise visual templates.
 * @author Orliany Quezada
 */
import mongoose, { Schema } from 'mongoose';

export interface TemplateDocument extends mongoose.Document {
  name: string;
  description?: string;
  status?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const templateSchema = new Schema<TemplateDocument>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    status: { type: Boolean, default: true },
  },
  { collection: 'templates', timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } },
);

export const Template = mongoose.model<TemplateDocument>('Template', templateSchema);
