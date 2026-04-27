import mongoose from 'mongoose';

const TicketSchema = new mongoose.Schema({
  ticket_id: {
    type: String,
    required: true,
    unique: true,
  },
  title: {
    type: String,
    required: true,
  },
  issue_type: {
    type: String,
    required: true,
  },
  action_taken: {
    type: String,
    required: true,
  },
  requires_approval: {
    type: Boolean,
    default: false,
  },
  status: {
    type: String,
    enum: ['open', 'pending_approval', 'resolved', 'closed'],
    default: 'open',
  },
  details: mongoose.Schema.Types.Mixed,
  platform: {
    type: String,
    default: 'slack_mock',
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Ticket || mongoose.model('Ticket', TicketSchema);