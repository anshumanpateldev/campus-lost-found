
const express = require("express");
const Item = require("../models/Item");
const authMiddleware = require("../middleware/authMiddleware");
const Claim = require("../models/Claim");
const User = require("../models/User");
const sendEmail = require("../services/emailService");

const router = express.Router();

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

// ==================================================
// 1. CREATE LOST OR FOUND ITEM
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
// 2. RESOLVE ITEM + FINAL EMAIL TO BOTH STUDENTS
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

    if (item.type === "Found") {
      item.resolutionDetails.foundBy = item.reportedBy;
      item.resolutionDetails.returnedTo = acceptedRequest.requestedBy;
    } else {
      item.resolutionDetails.foundBy = acceptedRequest.requestedBy;
      item.resolutionDetails.returnedTo = item.reportedBy;
    }

    item.resolutionDetails.resolvedAt = new Date();
    item.resolutionDetails.note =
      typeof note === "string" ? note.trim() : "";

    item.status = "Resolved";

    await item.save();

    // Send final email to both students
    try {
      const [owner, requester] = await Promise.all([
        User.findById(item.reportedBy),
        User.findById(acceptedRequest.requestedBy),
      ]);

      if (owner?.email && requester?.email) {
        const itemTitle = escapeHtml(item.title);
        const ownerName = escapeHtml(owner.fullName);
        const requesterName = escapeHtml(requester.fullName);
        const handoverNote = escapeHtml(
          item.resolutionDetails.note || "Item successfully handed over."
        );

        const htmlContent = `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;color:#172b4d;line-height:1.6">
            <h2 style="color:#176b87">Item Successfully Resolved - CampusFind</h2>
            <p>Hello,</p>
            <p>We are happy to inform you that the following item has been successfully returned and marked as resolved on CampusFind.</p>

            <h3>Item Details</h3>
            <p><strong>Item:</strong> ${itemTitle}</p>
            <p><strong>Type:</strong> ${escapeHtml(item.type)}</p>
            <p><strong>Category:</strong> ${escapeHtml(item.category)}</p>
            <p><strong>Location:</strong> ${escapeHtml(item.location)}</p>
            <p><strong>Item Date:</strong> ${item.itemDate ? new Date(item.itemDate).toLocaleDateString("en-IN") : "Not specified"}</p>

            <h3>Students Involved</h3>
            <p><strong>Original Reporter:</strong> ${ownerName}</p>
            <p><strong>Other Student:</strong> ${requesterName}</p>

            <h3>Handover Message</h3>
            <div style="background:#eff6fa;padding:16px;border-radius:8px;white-space:pre-wrap">
              ${handoverNote}
            </div>

            <p><strong>Status:</strong> Resolved</p>
            <p>Thank you for using CampusFind.</p>
          </div>
        `;

        const textContent = `
Item Successfully Resolved - CampusFind

The following item has been successfully returned and marked as resolved.

Item: ${item.title}
Type: ${item.type}
Category: ${item.category}
Location: ${item.location}

Original Reporter: ${owner.fullName}
Other Student: ${requester.fullName}

Handover Message:
${item.resolutionDetails.note || "Item successfully handed over."}

Status: Resolved

Thank you for using CampusFind.
        `;

        // Send independently so one failure does not prevent the other
        const emailResults = await Promise.allSettled([
          sendEmail({
            to: owner.email,
            subject: `Item Resolved - ${item.title}`,
            htmlContent,
            textContent,
          }),
          sendEmail({
            to: requester.email,
            subject: `Item Resolved - ${item.title}`,
            htmlContent,
            textContent,
          }),
        ]);

        emailResults.forEach((result) => {
          if (result.status === "rejected") {
            console.error("Final resolution email failed:", result.reason.message);
          }
        });
      }
    } catch (emailError) {
      console.error("Final resolution email error:", emailError.message);
    }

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
// ==================================================

router.get("/my-items", authMiddleware, async (req, res) => {
  try {
    const filter = {
      reportedBy: req.user.id,
    };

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
// 4. GET SINGLE ITEM
// ==================================================

router.get("/:id", async (req, res) => {
  try {
    const item = await Item.findById(req.params.id)
      .populate("reportedBy", "fullName department")
      .populate("resolutionDetails.foundBy", "fullName department")
      .populate("resolutionDetails.returnedTo", "fullName department");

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

module.exports = router;
