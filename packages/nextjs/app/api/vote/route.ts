import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../lib/db';
import Vote from "../../../models/Vote";
import TokenProposal from "../../../models/TokenProposal";

export async function POST(req: NextRequest) {
  await dbConnect();

  try {
    const { discordUserId, tokenId, voteType } = await req.json();

    if (![1, -1].includes(voteType)) {
      return NextResponse.json({ error: 'Invalid voteType' }, { status: 400 });
    }

    // Check if user already voted on this token
    const existingVote = await Vote.findOne({ discordUserId, tokenId });

    if (existingVote) {
      // Update vote if changed
      if (existingVote.voteType !== voteType) {
        const oldVoteType = existingVote.voteType;
        existingVote.voteType = voteType;
        await existingVote.save();

        // Update TokenProposal counts
        const tokenProposal = await TokenProposal.findById(tokenId);
        if (tokenProposal) {
          // Decrease old vote count
          if (oldVoteType === 1) {
            tokenProposal.upvotes = Math.max(0, tokenProposal.upvotes - 1);
          } else if (oldVoteType === -1) {
            tokenProposal.downvotes = Math.max(0, tokenProposal.downvotes - 1);
          }
          
          // Increase new vote count
          if (voteType === 1) {
            tokenProposal.upvotes += 1;
          } else if (voteType === -1) {
            tokenProposal.downvotes += 1;
          }
          
          await tokenProposal.save();
        }
      }

      return NextResponse.json({ message: 'Vote updated', vote: existingVote });
    }

    // New vote
    const vote = await Vote.create({ discordUserId, tokenId, voteType });
    
    // Update TokenProposal counts
    const tokenProposal = await TokenProposal.findById(tokenId);
    if (tokenProposal) {
      if (voteType === 1) {
        tokenProposal.upvotes += 1;
      } else if (voteType === -1) {
        tokenProposal.downvotes += 1;
      }
      await tokenProposal.save();
    }
    
    return NextResponse.json({ message: 'Vote recorded', vote }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Server error', details: error }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  await dbConnect();

  try {
    const { searchParams } = new URL(req.url);
    const tokenId = searchParams.get('tokenId');
    
    if (!tokenId) {
      return NextResponse.json({ error: 'tokenId is required' }, { status: 400 });
    }

    // Get vote counts for the token
    const upvotes = await Vote.countDocuments({ tokenId, voteType: 1 });
    const downvotes = await Vote.countDocuments({ tokenId, voteType: -1 });

    return NextResponse.json({ upvotes, downvotes });
  } catch (error) {
    return NextResponse.json({ error: 'Server error', details: error }, { status: 500 });
  }
} 