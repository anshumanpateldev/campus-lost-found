
const express = require('express');

const Claim = require('../models/Claim');
const Item = require('../models/Item');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// ==================================================
// 1. SEND CLAIM OR FOUND RESPONSE
// Only logged-in students can send requests
// ==================================================

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { itemId, message, requestType = 'Claim' } = req.body;

    if (!itemId || !message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Item ID and message are required.'
      });
    }

    if (!['Claim', 'FoundResponse'].includes(requestType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid request type.'
      });
    }

    const item = await Item.findById(itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found.'
      });
    }

    if (item.status !== 'Active') {
      return res.status(400).json({
        success: false,
        message: 'This item is no longer active.'
      });
    }

    // Validate request type against item type
    if (
      (requestType === 'Claim' && item.type !== 'Found') ||
      (requestType === 'FoundResponse' && item.type !== 'Lost')
    ) {
      return res.status(400).json({
        success: false,
        message: 'Request type does not match item type.'
      });
    }

    // Prevent students from responding to their own items
    if (item.reportedBy.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot send a request for your own item.'
      });
    }

    // Check for duplicate pending request
    const existingRequest = await Claim.findOne({
      item: itemId,
      requestedBy: req.user.id,
      requestType,
      status: 'Pending'
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: 'You already have a pending request for this item.'
      });
    }

    const claim = await Claim.create({
      item: itemId,
      requestedBy: req.user.id,
      itemOwner: item.reportedBy,
      requestType,
      message: message.trim()
    });

    res.status(201).json({
      success: true,
      message: requestType === 'Claim'
        ? 'Claim request sent successfully!'
        : 'Found response sent successfully!',
      claim
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to send request.',
      error: error.message
    });
  }
});

// ==================================================
// 2. GET RECEIVED CLAIM AND FOUND REQUESTS
// Requests received by logged-in student
// ==================================================

router.get('/received', authMiddleware, async (req, res) => {
  try {
    const claims = await Claim.find({
      itemOwner: req.user.id
    })
      .populate('item', 'title image type location status')
      .populate('requestedBy', 'fullName email enrollmentNumber department')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: claims.length,
      claims
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch received requests.',
      error: error.message
    });
  }
});


// ==================================================
// 3. GET SENT REQUESTS
// Requests sent by logged-in student
// ==================================================

router.get('/sent', authMiddleware, async (req, res) => {
  try {
    const claims = await Claim.find({
      requestedBy: req.user.id
    })
      .populate('item', 'title image type location')
      .populate('itemOwner', 'fullName email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: claims.length,
      claims
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch sent requests.',
      error: error.message
    });
  }
});

// ==================================================
// 4. ACCEPT OR REJECT REQUEST
// Only item owner can update request status
// ==================================================

router.patch('/:id/status', authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;

    if (!['Accepted', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be Accepted or Rejected.'
      });
    }

    const claim = await Claim.findById(req.params.id);

    if (!claim) {
      return res.status(404).json({
        success: false,
        message: 'Request not found.'
      });
    }

    if (claim.itemOwner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You are not allowed to update this request.'
      });
    }

    if (claim.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: 'This request has already been processed.'
      });
    }

    claim.status = status;
    await claim.save();

    res.status(200).json({
      success: true,
      message: `Request ${status.toLowerCase()} successfully!`,
      claim
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update request.',
      error: error.message
    });
  }
});

module.exports = router;
