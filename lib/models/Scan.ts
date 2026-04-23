import mongoose from 'mongoose';

const ScanSchema = new mongoose.Schema({
  qrId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'QRCode',
    required: true,
  },
  shortId: {
    type: String,
    required: true,
    index: true,
  },
  visitorId: {
    type: String,
    required: true,
    index: true,
  },
  ipAddress: String,
  userAgent: String,
  country: String,
  city: String,
  latitude: Number,
  longitude: Number,
  referrer: String,
  timestamp: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

ScanSchema.index({ qrId: 1, timestamp: -1 });
ScanSchema.index({ shortId: 1, timestamp: -1 });

export default mongoose.models.Scan || mongoose.model('Scan', ScanSchema);
