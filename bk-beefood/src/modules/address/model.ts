/**
 * @file Address model for enterprise location data.
 * @author Orliany Quezada
 */
import mongoose, { Schema } from 'mongoose';

export interface AddressDocument extends mongoose.Document {
  address?: string;
  zipCode?: string;
  departmentId?: mongoose.Types.ObjectId;
  municipalityId?: mongoose.Types.ObjectId;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const addressSchema = new Schema(
  {
    address: { type: String, trim: true },
    zip_code: { type: String, trim: true, alias: 'zipCode' },
    department_id: { type: Schema.Types.ObjectId, alias: 'departmentId' },
    municipality_id: { type: Schema.Types.ObjectId, alias: 'municipalityId' },
    deleted_at: { type: Date, alias: 'deletedAt' },
  },
  { collection: 'addresses', timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } },
);

addressSchema.index({ address: 1 }, { unique: true, sparse: true });

export const Address = mongoose.model<AddressDocument>('Address', addressSchema);
