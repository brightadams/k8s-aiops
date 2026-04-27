import mongoose from 'mongoose';

const AgentJobSchema = new mongoose.Schema({
  jobId: {
    type: Number,
    required: true,
    unique: true,
  },
  timestamp: {
    type: Date,
    required: true,
    default: Date.now,
  },
  timeCompleted: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['success', 'failed', 'incident', 'running'],
    required: true,
    default: 'running',
  },
  action: {
    type: String,
    enum: ['auto_scaled', 'manual_required', 'none', 'failed', 'investigating'],
    required: true,
  },
  incident: {
    type: String,
    enum: ['HighCPU', 'CrashLoopBackOff', 'MemoryLeak', 'NetworkLatency', null],
    default: null,
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical', null],
    default: null,
  },
  description: {
    type: String,
    required: true,
  },
  actionRequired: {
    type: Boolean,
    default: false,
  },
  completed: {
    type: Boolean,
    default: false,
  },
  details: {
    analysis: {
      has_issue: Boolean,
      issue_type: String,
      severity: String,
      can_auto_fix: Boolean,
      brief_description: String,
      recommended_action: String,
    },
    resource_usage: {
      cpu_percent: Number,
      memory_percent: Number,
      pod_restarts: Number,
    },
    action_taken: {
      type: mongoose.Schema.Types.Mixed,
    },
    ticket_id: String,
    runbooks_used: [String],
    commands_generated: [String],
    verification_steps: [String],
  },
  errorMessage: {
    type: String,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

AgentJobSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

export default mongoose.models.AgentJob || mongoose.model('Agent_Job', AgentJobSchema);