import mongoose from 'mongoose';

const AgentActionSchema = new mongoose.Schema({
  action_type: {
    type: String,
    enum: ['auto_scale', 'rag_retrieval', 'health_check', 'email_notification'],
    required: true,
  },
  deployment: String,
  old_replicas: Number,
  new_replicas: Number,
  reasoning: String,
  runbooks_used: [String],
  generated_commands: [String],
  requires_approval: {
    type: Boolean,
    default: false,
  },
  verification_data: mongoose.Schema.Types.Mixed,
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.AgentAction || mongoose.model('Agent_Action', AgentActionSchema);