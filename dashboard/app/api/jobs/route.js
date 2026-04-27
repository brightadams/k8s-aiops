import { connectToDB } from '../../../utils/database';
import AgentJob from '../../../models/AgentJob';
import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    await connectToDB();
    
    const { searchParams } = new URL(request.url);
    const filter = searchParams.get('filter') || 'all';
    const limit = parseInt(searchParams.get('limit')) || 100;
    const page = parseInt(searchParams.get('page')) || 1;
    const skip = (page - 1) * limit;
    
    let query = {};
    
    switch(filter) {
      case 'incidents':
        query = { incident: { $ne: null }, status: 'incident' };
        break;
      case 'auto_scaled':
        query = { action: 'auto_scaled' };
        break;
      case 'manual_required':
        query = { action: 'manual_required' };
        break;
      case 'failed':
        query = { status: 'failed' };
        break;
      case 'success':
        query = { status: 'success' };
        break;
      default:
        query = {};
    }
    
    const jobs = await AgentJob.find(query)
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await AgentJob.countDocuments(query);
    
    const stats = {
      total: await AgentJob.countDocuments(),
      incidents: await AgentJob.countDocuments({ incident: { $ne: null } }),
      autoScaled: await AgentJob.countDocuments({ action: 'auto_scaled' }),
      manualRequired: await AgentJob.countDocuments({ action: 'manual_required' }),
      failed: await AgentJob.countDocuments({ status: 'failed' }),
      success: await AgentJob.countDocuments({ status: 'success' }),
      running: await AgentJob.countDocuments({ status: 'running' }),
    };
    
    stats.successRate = stats.total > 0 
      ? ((stats.success / stats.total) * 100).toFixed(1)
      : 0;
    
    return NextResponse.json({
      success: true,
      jobs,
      stats,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
        hasMore: skip + limit < total,
      },
    });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch jobs' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await connectToDatabase();
    const body = await request.json();
    
    const existingJob = await AgentJob.findOne({ jobId: body.jobId });
    if (existingJob) {
      return NextResponse.json(
        { success: false, error: `Job with jobId ${body.jobId} already exists` },
        { status: 409 }
      );
    }
    
    const job = new AgentJob(body);
    await job.save();
    
    return NextResponse.json({
      success: true,
      job,
      message: 'Job created successfully',
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating job:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create job' },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    await connectToDatabase();
    const { jobId, ...updateData } = await request.json();
    
    const job = await AgentJob.findOneAndUpdate(
      { jobId: jobId },
      { ...updateData, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    
    if (!job) {
      return NextResponse.json(
        { success: false, error: 'Job not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      job,
      message: 'Job updated successfully',
    });
  } catch (error) {
    console.error('Error updating job:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update job' },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const jobId = searchParams.get('jobId');
    
    if (!jobId) {
      return NextResponse.json(
        { success: false, error: 'jobId is required' },
        { status: 400 }
      );
    }
    
    const result = await AgentJob.deleteOne({ jobId: parseInt(jobId) });
    
    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Job not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      message: 'Job deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting job:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete job' },
      { status: 500 }
    );
  }
}