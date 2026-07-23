const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    issuer: { type: String, required: true },
    dateIssued: { type: Date, required: true },
    fileUrl: { type: String }, // link/path to uploaded certificate image or PDF
    hash: { type: String, required: true }, // SHA-256 hash of certificate data
    onChain: { type: Boolean, default: false },
    txHash: { type: String } // blockchain transaction hash once verified on-chain
  },
  { timestamps: true }
);

module.exports = mongoose.model('Certificate', certificateSchema);
