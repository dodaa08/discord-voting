import mongoose from 'mongoose';

const TokenProposalSchema = new mongoose.Schema({
  // Basic token info
  name: {
    type: String,
    required: true,
    trim: true,
  },
  symbol: {
    type: String,
    required: true,
    trim: true,
    uppercase: true,
  },
  description: {
    type: String,
    required: true,
    minlength: 10,
  },
  imageUrl: {
    type: String,
    required: true,
    validate: {
      validator: function(v: string) {
        return /^https?:\/\/.+/.test(v);
      },
      message: 'Image URL must be a valid URL'
    }
  },
  
  // Social links
  socials: {
    twitter: {
      type: String,
      default: '',
    },
    telegram: {
      type: String,
      default: '',
    },
    discord: {
      type: String,
      default: '',
    },
    website: {
      type: String,
      default: '',
    },
  },
  
  
  
  // Submission info
  submittedBy: {
    type: String, // Discord user ID
    required: true,
  },
  submittedByUsername: {
    type: String,
    required: true,
  },
  
  // Status tracking
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'launched'],
    default: 'pending',
  },
  
  // Voting stats
  upvotes: {
    type: Number,
    default: 0,
  },
  downvotes: {
    type: Number,
    default: 0,
  },
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Index for efficient queries
TokenProposalSchema.index({ status: 1, createdAt: -1 });
TokenProposalSchema.index({ submittedBy: 1 });
TokenProposalSchema.index({ name: 1 });
TokenProposalSchema.index({ symbol: 1 });

// Update the updatedAt field on save
TokenProposalSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Avoid model overwrite issue in Next.js dev mode
export default mongoose.models.TokenProposal || mongoose.model('TokenProposal', TokenProposalSchema); 