
const mongoose = require('mongoose');

// ==================================================
// 1. ITEM SCHEMA
// Stores Lost and Found item information
// ==================================================

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    category: {
      type: String,
      required: true
    },

    location: {
      type: String,
      required: true
    },

    image: {
      type: String,
      default: ''
    },

    // Student who originally reported the item
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    itemDate: {
      type: Date,
      required: true
    },

    type: {
      type: String,
      enum: ['Lost', 'Found'],
      required: true
    },

    status: {
      type: String,
      enum: ['Active', 'Resolved'],
      default: 'Active'
    },

    // ==================================================
    // 2. ITEM RESOLUTION DETAILS
    // Stores registered students involved in handover
    // ==================================================

    resolutionDetails: {
      foundBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
      },

      returnedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
      },

      resolvedAt: {
        type: Date,
        default: null
      },

      note: {
        type: String,
        trim: true,
        default: ''
      }
    }
  },
  {
    timestamps: true
  }
);

// ==================================================
// 3. CREATE ITEM MODEL
// ==================================================

const Item = mongoose.model('Item', itemSchema);

module.exports = Item;
