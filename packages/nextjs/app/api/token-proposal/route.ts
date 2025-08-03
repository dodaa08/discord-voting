import { NextRequest, NextResponse } from 'next/server';
import connectDB from '~~/lib/db';
import TokenProposal from '~~/models/TokenProposal';
import { isIPFSURL } from '~~/utils/ipfs';


export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const {
      name,
      symbol,
      description,
      imageUrl,
      socials,
      submittedBy,
      submittedByUsername,
    } = body;

    // Validate required fields
    if (!name || !symbol || !description || !imageUrl || !submittedBy || !submittedByUsername) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate URL format (accept both regular URLs and IPFS URLs)
   

    // Check if a proposal with the same name or symbol already exists
    const existingProposal = await TokenProposal.findOne({
      $or: [
        { name: { $regex: new RegExp(`^${name}$`, 'i') } },
        { symbol: { $regex: new RegExp(`^${symbol}$`, 'i') } }
      ]
    });

    if (existingProposal) {
      return NextResponse.json(
        { error: 'A proposal with this name or symbol already exists' },
        { status: 409 }
      );
    }

    // Create new token proposal
    const tokenProposal = new TokenProposal({
      name: name.trim(),
      symbol: symbol.trim().toUpperCase(),
      description: description.trim(),
      imageUrl,
      socials: {
        twitter: socials?.twitter?.trim() || '',
        telegram: socials?.telegram?.trim() || '',
        discord: socials?.discord?.trim() || '',
        website: socials?.website?.trim() || '',
      },
      submittedBy,
      submittedByUsername,
    });

    await tokenProposal.save();

    return NextResponse.json(
      { 
        message: 'Token proposal submitted successfully',
        proposalId: tokenProposal._id,
        proposal: {
          id: tokenProposal._id,
          name: tokenProposal.name,
          symbol: tokenProposal.symbol,
          status: tokenProposal.status,
          createdAt: tokenProposal.createdAt,
        }
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Error submitting token proposal:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');
    const submittedBy = searchParams.get('submittedBy');
    const limit = parseInt(searchParams.get('limit') || '20');
    const page = parseInt(searchParams.get('page') || '1');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    // Build query
    const query: any = {};
    
    if (status) {
      query.status = status;
    }
    
    if (submittedBy) {
      query.submittedBy = submittedBy;
    }
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { symbol: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    // Build sort object
    const sort: any = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const proposals = await TokenProposal.find(query)
      .sort(sort)
      .limit(limit)
      .skip((page - 1) * limit)
      .select('-__v')
      .lean();

    const total = await TokenProposal.countDocuments(query);

    // Calculate pagination info
    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    return NextResponse.json({
      proposals,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage,
        hasPrevPage,
      },
      filters: {
        status,
        search,
        submittedBy,
        sortBy,
        sortOrder,
      }
    });

  } catch (error) {
    console.error('Error fetching token proposals:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 