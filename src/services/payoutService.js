const Payout = require('../models/Payout');
const Vendor = require('../models/Vendor');
const PayoutAudit = require('../models/PayoutAudit');

class PayoutService {
  async getAllPayouts(user, filters = {}) {
    try {
      let query = {};
      if (user.role === 'OPS') {
        query.user = user.id;
      }
      if (filters.status) {
        query.status = filters.status;
      }
      if (filters.vendor) {
        const vendors = await Vendor.find({ name: new RegExp(filters.vendor, 'i') });
        const vendorIds = vendors.map(v => v._id);
        query.vendor_id = { $in: vendorIds };
      }
      const payouts = await Payout.find(query).populate('vendor_id').populate('user').sort({ createdAt: -1 }).skip((filters.page - 1) * filters.limit).limit(filters.limit);
      const total = await Payout.countDocuments(query);
      return { payouts, total, page: filters.page, limit: filters.limit };
    } catch (error) {
      throw new Error('Error fetching payouts');
    }
  }

  async getPayoutById(id, user) {
    try {
      let query = { _id: id };
      if (user.role === 'OPS') {
        query.user = user.id;
      }
      const payout = await Payout.findOne(query).populate('vendor_id').populate('user');
      if (!payout) throw new Error('Payout not found');
      const audits = await PayoutAudit.find({ payout_id: id }).populate('performed_by').sort({ timestamp: 1 });
      return { ...payout.toObject(), audit_logs: audits };
    } catch (error) {
      throw new Error('Error fetching payout');
    }
  }

  async createPayout(payoutData, user) {
    try {
      // Check if vendor exists
      const vendor = await Vendor.findById(payoutData.vendor_id);
      if (!vendor) throw new Error('Vendor not found');

      const payout = new Payout({ ...payoutData, user: user.id });
      const savedPayout = await payout.save();
      await this.logAction(savedPayout._id, 'CREATED', user.id);
      return savedPayout;
    } catch (error) {
      if (error.name === 'ValidationError') {
        throw new Error('Validation error: ' + Object.values(error.errors).map(e => e.message).join(', '));
      }
      throw error;
    }
  }

  async submitPayout(id, user) {
    return this.updateStatus(id, 'Submitted', user);
  }

  async approvePayout(id, user) {
    return this.updateStatus(id, 'Approved', user);
  }

  async rejectPayout(id, reason, user) {
    return this.updateStatus(id, 'Rejected', user, reason);
  }

  async logAction(payoutId, action, userId) {
    try {
      const audit = new PayoutAudit({
        payout_id: payoutId,
        action,
        performed_by: userId,
      });
      await audit.save();
    } catch (error) {
      console.error('Error logging audit:', error);
      // Don't throw, as audit failure shouldn't break main flow
    }
  }

  async updateStatus(id, newStatus, user, reason) {
    try {
      const allowedTransitions = {
        'Draft': { 'Submitted': 'OPS' },
        'Submitted': { 'Approved': 'FINANCE', 'Rejected': 'FINANCE' }
      };

      const payout = await Payout.findById(id);
      if (!payout) throw new Error('Payout not found');

      if (user.role === 'OPS' && payout.user.toString() !== user.id) {
        throw new Error('Unauthorized: Can only modify own payouts');
      }

      if (!allowedTransitions[payout.status] || !allowedTransitions[payout.status][newStatus]) {
        throw new Error(`Invalid transition from ${payout.status} to ${newStatus}`);
      }

      if (allowedTransitions[payout.status][newStatus] !== user.role) {
        throw new Error('Unauthorized role for this transition');
      }

      if (newStatus === 'Rejected' && !reason) {
        throw new Error('Reason required for rejection');
      }

      payout.status = newStatus;
      if (reason) payout.decision_reason = reason;
      const savedPayout = await payout.save();
      await this.logAction(id, newStatus.toUpperCase(), user.id);
      return savedPayout;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new PayoutService();