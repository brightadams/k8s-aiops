import { connectToDB } from '../../../utils/database';
import AgentAction from '../../../models/AgentAction';
import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    await connectToDB();
    
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit')) || 100;
    
    const actions = await AgentAction.find()
      .sort({ timestamp: -1 })
      .limit(limit);
    
    return NextResponse.json({ actions });
  } catch (error) {
    console.error('Error fetching actions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch actions' },
      { status: 500 }
    );
  }
}