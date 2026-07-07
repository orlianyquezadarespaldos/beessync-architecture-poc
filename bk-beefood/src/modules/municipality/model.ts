/**
 * @file Modelo del catalogo Municipality.
 * @author Orliany Quezada
 */
import mongoose, { Schema } from 'mongoose';

export interface MunicipalityDocument extends mongoose.Document {
  name: string;
  departmentId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const municipalitySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    department_id: { type: Schema.Types.ObjectId, ref: 'Department', required: true, index: true, alias: 'departmentId' },
  },
  { collection: 'municipalities', timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } },
);

municipalitySchema.index({ name: 1, department_id: 1 }, { unique: true });

export const Municipality = mongoose.model<MunicipalityDocument>('Municipality', municipalitySchema);
