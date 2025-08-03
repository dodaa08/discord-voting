import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../lib/db';
import Vote from "../../../models/Vote";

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
        existingVote.voteType = voteType;
        await existingVote.save();
      }

      return NextResponse.json({ message: 'Vote updated', vote: existingVote });
    }

    // New vote
    const vote = await Vote.create({ discordUserId, tokenId, voteType });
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