
const express = require('express');
const { Readable } = require('stream');

const cloudinary = require('../config/cloudinary');
const upload = require('../middleware/upload');

const router = express.Router();

router.post('/', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please select an image.'
      });
    }

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'campus-lost-found' },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      Readable.from(req.file.buffer).pipe(stream);
    });

    res.status(200).json({
      success: true,
      message: 'Image uploaded successfully!',
      imageUrl: result.secure_url
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Image upload failed.',
      error: error.message
    });
  }
});

module.exports = router;
