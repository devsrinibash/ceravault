const express = require('express');
const crypto = require('crypto');
const Certificate = require('../models/Certificate');
const auth = require('../middleware/auth');

const router = express.Router();

// Helper: generate SHA-256 hash of certificate data
function generateHash({ title, issuer, dateIssued, userId }) {
  const raw = `${title}|${issuer}|${dateIssued}|${userId}`;
  return crypto.createHash('sha256').update(raw).digest('hex');
}

// POST /api/certificates - create a new certificate
router.post('/', auth, async (req, res) => {
  try {
    const { title, issuer, dateIssued, fileUrl } = req.body;

    const hash = generateHash({ title, issuer, dateIssued, userId: req.userId });

    const certificate = await Certificate.create({
      user: req.userId,
      title,
      issuer,
      dateIssued,
      fileUrl,
      hash
    });

    res.status(201).json(certificate);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/certificates - get all certificates for logged-in user
router.get('/', auth, async (req, res) => {
  try {
    const certificates = await Certificate.find({ user: req.userId }).sort({ createdAt: -1 });
    res.json(certificates);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// DELETE /api/certificates/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const cert = await Certificate.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!cert) return res.status(404).json({ message: 'Certificate not found' });
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PATCH /api/certificates/:id/onchain - mark as verified on-chain after tx confirms
router.patch('/:id/onchain', auth, async (req, res) => {
  try {
    const { txHash } = req.body;
    const cert = await Certificate.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { onChain: true, txHash },
      { new: true }
    );
    if (!cert) return res.status(404).json({ message: 'Certificate not found' });
    res.json(cert);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/certificates/verify/:id - public verification endpoint (no auth needed)
router.get('/verify/:id', async (req, res) => {
  try {
    const cert = await Certificate.findById(req.params.id);
    if (!cert) return res.status(404).json({ verified: false, message: 'Certificate not found' });

    res.json({
      verified: cert.onChain,
      title: cert.title,
      issuer: cert.issuer,
      dateIssued: cert.dateIssued,
      hash: cert.hash,
      txHash: cert.txHash || null
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
