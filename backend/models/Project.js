const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  elevatorPitch: { type: String }, 
  techStack: [{ type: String }],
  requirements: { type: String },
  status: { type: String, default: 'Recruiting' },
  
  // Media & Pitch Materials
  images: [{ type: String }],
  documentUrl: { type: String },
  documentName: { type: String },

  // Investor specific fields
  stage: { type: String, default: 'Concept' },
  fundingGoal: { type: Number, default: 0 },
  raised: { type: Number, default: 0 },
  traction: { type: String },
  investments: [{
    investorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    amount: { type: Number, required: true },
    note: { type: String },
    status: { type: String, enum: ['Pending', 'Accepted', 'Rejected'], default: 'Pending' },
    createdAt: { type: Date, default: Date.now }
  }],
  
  founderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Project', projectSchema);