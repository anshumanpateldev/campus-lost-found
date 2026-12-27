
const express = require("express");
const Item = require("../models/Item");
const authMiddleware = require("../middleware/authMiddleware");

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
// 2. UPDATE ITEM STATUS
// Requires authentication
// Allowed status: Active or Resolved
// ==================================================
router.patch("/:id/status", authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Active", "Resolved"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Active or Resolved.",
      });
    }

    const item = await Item.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Item status updated successfully!",
      item,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to update item status.",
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
// 4. GET SINGLE ITEM BY ID
// Public API
// ==================================================
router.get("/:id", async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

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
