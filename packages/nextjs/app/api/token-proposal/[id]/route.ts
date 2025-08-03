import { NextRequest, NextResponse } from 'next/server';
import connectDB from '~~/lib/db';
import TokenProposal from '~~/models/TokenProposal';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();

    const { id } = params;

    const proposal = await TokenProposal.findById(id).select('-__v');

    if (!proposal) {
      return NextResponse.json(
        { error: 'Token proposal not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ proposal });

  } catch (error) {
    console.error('Error fetching token proposal:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();

    const { id } = params;
    const body = await request.json();
    const { status, upvotes, downvotes } = body;

    const proposal = await TokenProposal.findById(id);

    if (!proposal) {
      return NextResponse.json(
        { error: 'Token proposal not found' },
        { status: 404 }
      );
    }

    // Update allowed fields
    if (status && ['pending', 'approved', 'rejected', 'launched'].includes(status)) {
      proposal.status = status;
    }

    if (typeof upvotes === 'number') {
      proposal.upvotes = upvotes;
    }

    if (typeof downvotes === 'number') {
      proposal.downvotes = downvotes;
    }

    await proposal.save();

    return NextResponse.json({
      message: 'Token proposal updated successfully',
      proposal: {
        id: proposal._id,
        name: proposal.name,
        symbol: proposal.symbol,
        status: proposal.status,
        upvotes: proposal.upvotes,
        downvotes: proposal.downvotes,
        updatedAt: proposal.updatedAt,
      }
    });

  } catch (error) {
    console.error('Error updating token proposal:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();

    const { id } = params;

    const proposal = await TokenProposal.findByIdAndDelete(id);

    if (!proposal) {
      return NextResponse.json(
        { error: 'Token proposal not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: 'Token proposal deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting token proposal:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 