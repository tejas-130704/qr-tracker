import mongoose from 'mongoose';

const QRCodeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  originalUrl: {
    type: String,
    required: true,
    trim: true,
  },
  shortId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    minlength: 3,
  },
  totalScans: {
    type: Number,
    default: 0,
  },
  uniqueScans: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  expiresAt: {
    type: Date,
    default: null,
  },
  metadata: {
    title: String,
    description: String,
    tags: [String],
  },
});

QRCodeSchema.index({ userId: 1, createdAt: -1 });
QRCodeSchema.index({ createdAt: -1 });

export default mongoose.models.QRCode || mongoose.model('QRCode', QRCodeSchema);
