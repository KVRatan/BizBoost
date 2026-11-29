const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const auth = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

// Configure multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// Get feed timeline
router.get('/', async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('authorId', 'name role')
      .populate('projectId', 'title')
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create a new update (Protected Route)
router.post('/', auth, upload.fields([{ name: 'images', maxCount: 10 }, { name: 'image', maxCount: 1 }]), async (req, res) => {
  try {
    const postData = {
      content: req.body.content,
      authorId: req.user.id
    };

    if (req.body.projectId) {
      postData.projectId = req.body.projectId;
    }

    const uploadedImages = [];
    if (req.files) {
      if (req.files['images']) {
        req.files['images'].forEach(file => {
          uploadedImages.push(`http://localhost:5000/uploads/${file.filename}`);
        });
      }
      if (req.files['image']) {
        req.files['image'].forEach(file => {
          uploadedImages.push(`http://localhost:5000/uploads/${file.filename}`);
        });
      }
    }

    if (uploadedImages.length > 0) {
      postData.images = uploadedImages;
      postData.imageUrl = uploadedImages[0];
    } else if (req.body.imageUrl) {
      postData.imageUrl = req.body.imageUrl;
      postData.images = [req.body.imageUrl];
    }

    const newPost = new Post(postData);
    const savedPost = await newPost.save();
    await savedPost.populate('authorId', 'name role');
    res.status(201).json(savedPost);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;