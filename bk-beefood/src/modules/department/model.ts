/**
 * @file Modelo del catalogo Department.
 * @author Orliany Quezada
 */
import mongoose, { Schema } from 'mongoose';

export interface DepartmentDocument extends mongoose.Document {
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

const departmentSchema = new Schema<DepartmentDocument>(
  {
    name: { type: String, required: true, unique: true, trim: true },
  },
  { collection: 'departments', timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } },
);

export const Department = mongoose.model<DepartmentDocument>('Department', departmentSchema);
