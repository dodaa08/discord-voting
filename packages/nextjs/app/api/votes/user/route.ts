import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../../lib/db';
import Vote from "../../../../models/Vote";

export async function GET(req: NextRequest) {
  await dbConnect();

  try {
    const { searchParams } = new URL(req.url);
    const discordUserId = searchParams.get('discordUserId');
    
    if (!discordUserId) {
      return NextResponse.json({ error: 'discordUserId is required' }, { status: 400 });
    }

    // Get all votes for the user
    const userVotes = await Vote.find({ discordUserId });
    
    // Convert to a map for easy lookup
    const votesMap = userVotes.reduce((acc: Record<string, number>, vote: any) => {
      acc[vote.tokenId] = vote.voteType;
      return acc;
    }, {});

    return NextResponse.json({ votes: votesMap });
  } catch (error) {
    return NextResponse.json({ error: 'Server error', details: error }, { status: 500 });
  }
} 