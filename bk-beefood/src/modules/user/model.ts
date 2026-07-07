/**
 * @file User model for the Beefood domain.
 * @author Orliany Quezada
 */
import mongoose, { Schema } from 'mongoose';

export interface UserDocument extends mongoose.Document {
  beessyncUserId?: mongoose.Types.ObjectId;
  firstName: string;
  lastName?: string;
  email: string;
  password?: string;
  deletedAt?: Date;
  parentId?: mongoose.Types.ObjectId;
  roleId?: mongoose.Types.ObjectId;
  documentTypeId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema(
  {
    first_name: { type: String, required: true, trim: true, alias: 'firstName' },
    last_name: { type: String, trim: true, alias: 'lastName' },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String },
    parent_id: { type: Schema.Types.ObjectId, ref: 'User', alias: 'parentId' },
    role_id: { type: Schema.Types.ObjectId, alias: 'roleId' },
    document_type_id: { type: Schema.Types.ObjectId, ref: 'DocumentType', alias: 'documentTypeId' },
    beessync_user_id: { type: Schema.Types.ObjectId, alias: 'beessyncUserId' },
    deleted_at: { type: Date, alias: 'deletedAt' },
  },
  { collection: 'users', timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } },
);

export const User = mongoose.model<UserDocument>('User', userSchema);
