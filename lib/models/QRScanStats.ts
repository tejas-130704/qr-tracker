import mongoose from 'mongoose';

const QRScanStatsSchema = new mongoose.Schema({
  qr_id: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  total_count: {
    type: Number,
    default: 0,
  },
  unique_devices: {
    type: [String],
    default: [],
  },
}, { timestamps: true });

export default mongoose.models.QRScanStats || mongoose.model('QRScanStats', QRScanStatsSchema);
