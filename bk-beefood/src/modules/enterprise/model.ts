/**
 * @file Enterprise model and relationships for the Beefood domain.
 * @author Orliany Quezada
 */
import mongoose, { Schema } from 'mongoose';

export interface EnterpriseDocument extends mongoose.Document {
  documentNumber?: string;
  banner?: string;
  email?: string;
  logo?: string;
  name: string;
  phone?: string;
  slogan?: string;
  status?: boolean;
  deletedAt?: Date;
  addressId?: mongoose.Types.ObjectId;
  templateId?: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const enterpriseSchema = new Schema(
  {
    document_number: { type: String, trim: true, alias: 'documentNumber' },
    banner: { type: String, trim: true },
    email: { type: String, lowercase: true, trim: true },
    logo: { type: String, trim: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, trim: true },
    slogan: { type: String, trim: true },
    status: { type: Boolean, default: true },
    deleted_at: { type: Date, alias: 'deletedAt' },
    address_id: { type: Schema.Types.ObjectId, ref: 'Address', alias: 'addressId' },
    template_id: { type: Schema.Types.ObjectId, ref: 'Template', alias: 'templateId' },
    user_id: { type: Schema.Types.ObjectId, ref: 'User', alias: 'userId' },
  },
  { collection: 'enterprises', timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } },
);

export const Enterprise = mongoose.model<EnterpriseDocument>('Enterprise', enterpriseSchema);
