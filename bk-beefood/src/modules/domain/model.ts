/**
 * @file Domain model for enterprise deployment links.
 * @author Orliany Quezada
 */
import mongoose, { Schema } from 'mongoose';

export interface DomainDocument extends mongoose.Document {
  link?: string;
  dns?: string;
  status?: string;
  enterpriseId: mongoose.Types.ObjectId;
  deletedAt?: Date;
  createdAt: Date;
}

const domainSchema = new Schema(
  {
    link: { type: String, trim: true },
    dns: { type: String, trim: true },
    status: { type: String, trim: true },
    enterpriseId: { type: Schema.Types.ObjectId, ref: 'Enterprise', required: true, index: true },
    deleted_at: { type: Date, alias: 'deletedAt' },
  },
  { collection: 'domains', timestamps: { createdAt: true, updatedAt: false } },
);

export const Domain = mongoose.model<DomainDocument>('Domain', domainSchema);
