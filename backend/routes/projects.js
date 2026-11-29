const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const User = require('../models/User');
const auth = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

// Configure multer storage for project media & documents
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

// Get all projects (Discovery Dashboard)
router.get('/', async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('founderId', 'name email role skills')
      .populate('investments.investorId', 'name email role')
      .sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: error.message, message: error.message });
  }
});

// Get investable projects (Investor Dashboard)
router.get('/investable', async (req, res) => {
  try {
    const projects = await Project.find({ fundingGoal: { $gt: 0 } })
      .populate('founderId', 'name email role skills')
      .populate('investments.investorId', 'name email role')
      .sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: error.message, message: error.message });
  }
});

// Get single project by ID
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('founderId', 'name email role skills')
      .populate('investments.investorId', 'name email role');
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json(project);
  } catch (error) {
    res.status(500).json({ error: error.message, message: error.message });
  }
});

// Create a new project pitch (Protected Route)
router.post('/', auth, upload.fields([
  { name: 'images', maxCount: 10 },
  { name: 'document', maxCount: 1 }
]), async (req, res) => {
  try {
    const { title, description, elevatorPitch, requirements, stage, traction } = req.body;
    const fundingGoal = Number(req.body.fundingGoal) || 0;

    let techStack = [];
    if (req.body.techStack) {
      if (Array.isArray(req.body.techStack)) {
        techStack = req.body.techStack;
      } else if (typeof req.body.techStack === 'string') {
        try {
          const parsed = JSON.parse(req.body.techStack);
          techStack = Array.isArray(parsed) ? parsed : [req.body.techStack];
        } catch (e) {
          techStack = req.body.techStack.split(',').map(s => s.trim()).filter(Boolean);
        }
      }
    }

    const images = [];
    if (req.files && req.files['images']) {
      req.files['images'].forEach(file => {
        images.push(`http://localhost:5000/uploads/${file.filename}`);
      });
    }

    let documentUrl = '';
    let documentName = '';
    if (req.files && req.files['document'] && req.files['document'][0]) {
      const docFile = req.files['document'][0];
      documentUrl = `http://localhost:5000/uploads/${docFile.filename}`;
      documentName = docFile.originalname;
    }

    const newProject = new Project({
      title,
      description,
      elevatorPitch: elevatorPitch || '',
      techStack,
      requirements: requirements || '',
      stage: stage || 'Concept',
      fundingGoal,
      traction: traction || '',
      images,
      documentUrl,
      documentName,
      founderId: req.user.id
    });

    const savedProject = await newProject.save();

    // Safely promote user to Student Founder if they are Student or Collaborator
    await User.findByIdAndUpdate(
      req.user.id,
      { $set: { role: 'Student Founder' } },
      { new: true }
    );

    await savedProject.populate('founderId', 'name email role');
    res.status(201).json(savedProject);
  } catch (error) {
    console.error('Error creating project:', error);
    res.status(500).json({ error: error.message, message: error.message });
  }
});

// Investor submits investment proposal (Protected Route)
router.post('/:id/invest', auth, async (req, res) => {
  try {
    const { amount, note } = req.body;
    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) {
      return res.status(400).json({ message: 'Valid investment amount is required' });
    }

    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    project.investments.push({
      investorId: req.user.id,
      amount: numAmount,
      note: note || '',
      status: 'Pending'
    });

    await project.save();
    await project.populate('founderId', 'name email role');
    await project.populate('investments.investorId', 'name email role');

    res.status(201).json({ message: 'Investment proposed successfully', project });
  } catch (error) {
    res.status(500).json({ error: error.message, message: error.message });
  }
});

// Founder accepts or rejects investment proposal (Protected Route)
router.put('/:id/investments/:investmentId', auth, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Accepted', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be Accepted or Rejected' });
    }

    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    // Check if requester is the founder of this project
    if (project.founderId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only the founder can accept or reject investments' });
    }

    const investment = project.investments.id(req.params.investmentId);
    if (!investment) {
      return res.status(404).json({ message: 'Investment not found' });
    }

    investment.status = status;

    // Recalculate raised funds from all accepted investments
    const totalAccepted = project.investments
      .filter(inv => inv.status === 'Accepted')
      .reduce((sum, inv) => sum + (inv.amount || 0), 0);

    project.raised = totalAccepted;

    await project.save();
    await project.populate('founderId', 'name email role');
    await project.populate('investments.investorId', 'name email role');

    res.json({ message: `Investment ${status.toLowerCase()} successfully`, project });
  } catch (error) {
    res.status(500).json({ error: error.message, message: error.message });
  }
});

// Delete a project (Protected Route)
router.delete('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    
    if (project.founderId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this project' });
    }

    await Project.findByIdAndDelete(req.params.id);
    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message, message: error.message });
  }
});

module.exports = router;