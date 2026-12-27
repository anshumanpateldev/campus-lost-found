
const express = require("express");
const Item = require("../models/Item");
const authMiddleware = require("../middleware/authMiddleware");
const Claim = require('../models/Claim');

const router = express.Router();

// ==================================================
// 1. CREATE LOST OR FOUND ITEM
// Requires student authentication
// ==================================================
router.post("/", authMiddleware, async (req, res) => {
  try {
    const newItem = new Item({
      ...req.body,
      reportedBy: req.user.id,
    });

    const savedItem = await newItem.save();

    res.status(201).json({
      success: true,
      message: "Item reported successfully!",
      item: savedItem,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to report item.",
      error: error.message,
    });
  }
});



 // ==================================================
 // 2. RESOLVE ITEM
 // Requires an accepted claim or found response
 // Only item owner can resolve the item
 // ==================================================

router.patch("/:id/resolve", authMiddleware, async (req, res) => {
  try {
    const { requestId, note = "" } = req.body;

    if (!requestId) {
      return res.status(400).json({
        success: false,
        message: "Accepted request ID is required.",
      });
    }

    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found.",
      });
    }

    // Verify original item owner
    if (item.reportedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Only the item owner can resolve it.",
      });
    }

    if (item.status !== "Active") {
      return res.status(400).json({
        success: false,
        message: "This item is already resolved.",
      });
    }

    // Find an accepted request for this item
    const acceptedRequest = await Claim.findOne({
      _id: requestId,
      item: item._id,
      itemOwner: req.user.id,
      status: "Accepted",
      requestType: item.type === "Found"
        ? "Claim"
        : "FoundResponse",
    });

    if (!acceptedRequest) {
      return res.status(400).json({
        success: false,
        message: "No matching accepted request found.",
      });
    }

    // Determine registered students involved in handover
    if (item.type === "Found") {
      item.resolutionDetails.foundBy = item.reportedBy;
      item.resolutionDetails.returnedTo = acceptedRequest.requestedBy;
    } else {
      item.resolutionDetails.foundBy = acceptedRequest.requestedBy;
      item.resolutionDetails.returnedTo = item.reportedBy;
    }

    item.resolutionDetails.resolvedAt = new Date();
    item.resolutionDetails.note = note.trim();
    item.status = "Resolved";

    await item.save();

    const resolvedItem = await Item.findById(item._id)
      .populate("resolutionDetails.foundBy", "fullName department")
      .populate("resolutionDetails.returnedTo", "fullName department");

    res.status(200).json({
      success: true,
      message: "Item resolved successfully!",
      item: resolvedItem,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to resolve item.",
      error: error.message,
    });
  }
});

// ==================================================
// 3. GET LOGGED-IN STUDENT'S ITEMS
// Supports Lost/Found and Active/Resolved filters
// ==================================================
router.get("/my-items", authMiddleware, async (req, res) => {
  try {
    const filter = {
      reportedBy: req.user.id,
    };

    // Filter items by type: Lost or Found
    if (req.query.type) {
      const type = req.query.type.toLowerCase();

      if (!["lost", "found"].includes(type)) {
        return res.status(400).json({
          success: false,
          message: "Type must be Lost or Found.",
        });
      }

      filter.type = type === "lost" ? "Lost" : "Found";
    }

    // Filter items by status: Active or Resolved
    if (req.query.status) {
      const status = req.query.status.toLowerCase();

      if (!["active", "resolved"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Status must be Active or Resolved.",
        });
      }

      filter.status = status === "active" ? "Active" : "Resolved";
    }

    const items = await Item.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: items.length,
      items,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch your items.",
      error: error.message,
    });
  }
});

// ==================================================
// 4. GET SINGLE ITEM WITH REPORTER AND RESOLUTION DETAILS
// Public API
// ==================================================

router.get("/:id", async (req, res) => {
  try {
    const item = await Item.findById(req.params.id)
      .populate("reportedBy", "fullName department")
      .populate(
        "resolutionDetails.foundBy",
        "fullName department"
      )
      .populate(
        "resolutionDetails.returnedTo",
        "fullName department"
      );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found.",
      });
    }

    res.status(200).json({
      success: true,
      item,
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid item ID.",
      error: error.message,
    });
  }
});

// ==================================================
// 5. GET ALL ITEMS
// Supports Lost and Found filter
// Public API
// ==================================================
router.get("/", async (req, res) => {
  try {
    const filter = {};

    if (req.query.type) {
      const type = req.query.type.toLowerCase();

      if (!["lost", "found"].includes(type)) {
        return res.status(400).json({
          success: false,
          message: "Type must be Lost or Found.",
        });
      }

      filter.type = type === "lost" ? "Lost" : "Found";
    }

    const items = await Item.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: items.length,
      items,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch items.",
      error: error.message,
    });
  }
});

// ==================================================
// 6. DELETE ITEM BY ID
// Requires authentication
// ==================================================
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const deletedItem = await Item.findByIdAndDelete(req.params.id);

    if (!deletedItem) {
      return res.status(404).json({
        success: false,
        message: "Item not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Item deleted successfully!",
      item: deletedItem,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to delete item.",
      error: error.message,
    });
  }
});

// Export item routes
module.exports = router;
