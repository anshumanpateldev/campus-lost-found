
const mongoose = require('mongoose');

// ==================================================
// 1. CLAIM AND FOUND RESPONSE SCHEMA
// Supports both Lost and Found item requests
// ==================================================

const claimSchema = new mongoose.Schema(
  {
    // Item related to the request
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true
    },

    // Student who submitted the request
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    // Student who originally reported the item
    itemOwner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    // Type of request
    requestType: {
      type: String,
      enum: ['Claim', 'FoundResponse'],
      default: 'Claim',
      required: true
    },

    // Message from the student
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500
    },

    // Request status
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected'],
      default: 'Pending'
    }
  },
  {
    timestamps: true
  }
);

// ==================================================
// 2. CREATE CLAIM MODEL
// ==================================================

const Claim = mongoose.model('Claim', claimSchema);

module.exports = Claim;
