import mongoose from 'mongoose';

const VoteSchema = new mongoose.Schema({
  discordUserId: {
    type: String,
    required: true,
  },
  tokenId: {
    type: String,
    required: true,
  },
  voteType: {
    type: Number,
    enum: [1, -1], // 1 for upvote, -1 for downvote
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Create a compound index to ensure one vote per user per token
VoteSchema.index({ discordUserId: 1, tokenId: 1 }, { unique: true });

// Avoid model overwrite issue in Next.js dev mode
export default mongoose.models.Vote || mongoose.model('Vote', VoteSchema);
