
const express = require('express');

const Claim = require('../models/Claim');
const Item = require('../models/Item');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');
const sendEmail = require('../services/emailService');

const router = express.Router();

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

const formatDate = (date) => {
  if (!date) return 'Not specified';
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? 'Not specified'
    : parsed.toLocaleDateString('en-IN');
};

// ==================================================
// 1. SEND CLAIM OR FOUND RESPONSE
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

    if (
      (requestType === 'Claim' && item.type !== 'Found') ||
      (requestType === 'FoundResponse' && item.type !== 'Lost')
    ) {
      return res.status(400).json({
        success: false,
        message: 'Request type does not match item type.'
      });
    }

    if (item.reportedBy.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot send a request for your own item.'
      });
    }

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

    // Save request before attempting email
    const claim = await Claim.create({
      item: itemId,
      requestedBy: req.user.id,
      itemOwner: item.reportedBy,
      requestType,
      message: message.trim()
    });

    // Notify item owner for BOTH request types
    try {
      const [owner, requester] = await Promise.all([
        User.findById(item.reportedBy),
        User.findById(req.user.id)
      ]);

      if (owner?.email && requester) {
        const itemDetails = `
          <h3>Item Details</h3>
          <p><strong>Item:</strong> ${escapeHtml(item.title)}</p>
          <p><strong>Type:</strong> ${escapeHtml(item.type)}</p>
          <p><strong>Category:</strong> ${escapeHtml(item.category)}</p>
          <p><strong>Location:</strong> ${escapeHtml(item.location)}</p>
          <p><strong>Item Date:</strong> ${formatDate(item.itemDate)}</p>
          <p><strong>Description:</strong> ${escapeHtml(item.description)}</p>
        `;

        const htmlContent = `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;color:#172b4d;line-height:1.6">
            <h2 style="color:#176b87">New ${escapeHtml(requestType)} Request - CampusFind</h2>
            <p>Hello ${escapeHtml(owner.fullName)},</p>
            <p>You have received a new ${escapeHtml(requestType)} request on CampusFind.</p>
            ${itemDetails}
            <h3>Student Details</h3>
            <p><strong>Name:</strong> ${escapeHtml(requester.fullName)}</p>
            <p><strong>Email:</strong> ${escapeHtml(requester.email)}</p>
            <p><strong>Enrollment:</strong> ${escapeHtml(requester.enrollmentNumber || 'Not provided')}</p>
            <p><strong>Department:</strong> ${escapeHtml(requester.department || 'Not provided')}</p>
            <h3>Student's Message</h3>
            <div style="background:#eff6fa;padding:16px;border-radius:8px;white-space:pre-wrap">${escapeHtml(message.trim())}</div>
            <p><strong>For more details:</strong> Please log in to your CampusFind account.</p>
          </div>
        `;

        await sendEmail({
          to: owner.email,
          subject: `New ${requestType} Request - ${item.title}`,
          htmlContent,
          textContent: `Hello ${owner.fullName},\n\nYou have received a new ${requestType} request.\n\nItem: ${item.title}\nType: ${item.type}\nLocation: ${item.location}\n\nStudent: ${requester.fullName}\nEmail: ${requester.email}\nMessage: ${message.trim()}\n\nFor more details: Please log in to your CampusFind account.`
        });
      }
    } catch (emailError) {
      console.error('New request email failed:', emailError.message);
    }

    return res.status(201).json({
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
// 2. GET RECEIVED REQUESTS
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
// ==================================================

router.get('/sent', authMiddleware, async (req, res) => {
  try {
    const claims = await Claim.find({
      requestedBy: req.user.id
    })
      .populate('item', 'title image type location status')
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
// 4. ACCEPT OR REJECT REQUEST + EMAIL REQUESTER
// ==================================================

router.patch('/:id/status', authMiddleware, async (req, res) => {
  try {
    const { status, responseMessage } = req.body;

    if (!['Accepted', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be Accepted or Rejected.'
      });
    }

    if (
      typeof responseMessage !== 'string' ||
      !responseMessage.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a response message.'
      });
    }

    if (responseMessage.trim().length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Response message cannot exceed 500 characters.'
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

    const item = await Item.findById(claim.item);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Related item not found.'
      });
    }

    claim.status = status;
    claim.responseMessage = responseMessage.trim();
    await claim.save();

    // Email requester after status is saved
    try {
      const [owner, requester] = await Promise.all([
        User.findById(claim.itemOwner),
        User.findById(claim.requestedBy)
      ]);

      if (requester?.email && owner) {
        const htmlContent = `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;color:#172b4d;line-height:1.6">
            <h2 style="color:#176b87">Request ${escapeHtml(status)} - CampusFind</h2>
            <p>Hello ${escapeHtml(requester.fullName)},</p>
            <p>Your ${escapeHtml(claim.requestType)} request has been <strong>${escapeHtml(status)}</strong> by the student who reported the item.</p>
            <h3>Item Details</h3>
            <p><strong>Item:</strong> ${escapeHtml(item.title)}</p>
            <p><strong>Type:</strong> ${escapeHtml(item.type)}</p>
            <p><strong>Location:</strong> ${escapeHtml(item.location)}</p>
            <p><strong>Reported by:</strong> ${escapeHtml(owner.fullName)}</p>
            <h3>Owner's Message</h3>
            <div style="background:#eff6fa;padding:16px;border-radius:8px;white-space:pre-wrap">${escapeHtml(claim.responseMessage)}</div>
            <p><strong>For more details:</strong> Please log in to your CampusFind account.</p>
          </div>
        `;

        await sendEmail({
          to: requester.email,
          subject: `Your CampusFind Request - ${status}`,
          htmlContent,
          textContent: `Hello ${requester.fullName},\n\nYour ${claim.requestType} request for ${item.title} has been ${status} by ${owner.fullName}.\n\nOwner's message:\n${claim.responseMessage}\n\nFor more details: Please log in to your CampusFind account.`
        });
      }
    } catch (emailError) {
      console.error('Request status email failed:', emailError.message);
    }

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
