const express = require("express");
const Item = require("../models/Item");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Create Lost or Found Item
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

// Update Item Status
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
      { new: true, runValidators: true },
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

// Get Items Reported by Logged-in Student
router.get("/my-items", authMiddleware, async (req, res) => {
  try {
    const items = await Item.find({
      reportedBy: req.user.id,
    }).sort({ createdAt: -1 });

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

// Get Single Item by ID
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

// Get All Items with Optional Filter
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

// Delete Item by ID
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

module.exports = router;
