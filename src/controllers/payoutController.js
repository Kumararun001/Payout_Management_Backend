const payoutService = require('../services/payoutService');

exports.getPayouts = async (req, res) => {
  try {
    const { status, vendor, page = 1, limit = 10 } = req.query;
    const result = await payoutService.getAllPayouts(req.user, { status, vendor, page: parseInt(page), limit: parseInt(limit) });
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPayoutById = async (req, res) => {
  try {
    const payout = await payoutService.getPayoutById(req.params.id, req.user);
    res.json(payout);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

exports.createPayout = async (req, res) => {
  try {
    const payout = await payoutService.createPayout(req.body, req.user);
    res.status(201).json(payout);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.submitPayout = async (req, res) => {
  try {
    const payout = await payoutService.submitPayout(req.params.id, req.user);
    res.json(payout);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.approvePayout = async (req, res) => {
  try {
    const payout = await payoutService.approvePayout(req.params.id, req.user);
    res.json(payout);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.rejectPayout = async (req, res) => {
  try {
    const { reason } = req.body;
    const payout = await payoutService.rejectPayout(req.params.id, reason, req.user);
    res.json(payout);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};