import { connectToDB } from '../../../utils/database';
import Ticket from '../../../models/Ticket';
import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    await connectToDB();
    
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit')) || 100;
    
    const tickets = await Ticket.find()
      .sort({ created_at: -1 })
      .limit(limit);
    
    return NextResponse.json({ tickets });
  } catch (error) {
    console.error('Error fetching tickets:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tickets' },
      { status: 500 }
    );
  }
}