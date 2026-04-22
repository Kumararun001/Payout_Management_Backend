const Vendor = require('../models/Vendor');

class VendorService {
  async getAllVendors() {
    try {
      return await Vendor.find();
    } catch (error) {
      throw new Error('Error fetching vendors');
    }
  }

  async createVendor(vendorData) {
    try {
      const vendor = new Vendor(vendorData);
      return await vendor.save();
    } catch (error) {
      if (error.name === 'ValidationError') {
        throw new Error('Validation error: ' + Object.values(error.errors).map(e => e.message).join(', '));
      }
      throw new Error('Error creating vendor');
    }
  }
}

module.exports = new VendorService();