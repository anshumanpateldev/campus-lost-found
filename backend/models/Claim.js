
const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true
    },

    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    itemOwner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    requestType: {
      type: String,
      enum: ['Claim', 'FoundResponse'],
      default: 'Claim',
      required: true
    },

    // Message written by the student submitting the request
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500
    },

    // Message written by the item owner while accepting/rejecting
    responseMessage: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ''
    },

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

const Claim = mongoose.model('Claim', claimSchema);

module.exports = Claim;
