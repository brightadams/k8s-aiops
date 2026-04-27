class TicketAgent:
    def __init__(self, mongo_client):
        self.mongo = mongo_client
    
    def create_ticket(self, issue_type, action_taken, action_details, requires_approval):
        """Create a ticket (mock Slack/ServiceNow)"""
        
        ticket = {
            "ticket_id": f"INC-{hash(str(action_details)) % 10000:04d}",
            "title": f"{issue_type.upper()} Incident - Auto-generated",
            "issue_type": issue_type,
            "action_taken": action_taken,
            "requires_approval": requires_approval,
            "status": "pending_approval" if requires_approval else "resolved",
            "details": action_details,
            "platform": "slack_mock"  # or "servicenow"
        }
        
        # Store in MongoDB
        self.mongo.store_ticket(ticket)
        
        # Mock sending to Slack
        self.send_slack_notification(ticket)
        
        return ticket
    
    def send_slack_notification(self, ticket):
        """Mock Slack notification"""
        print(f"\n[SLACK NOTIFICATION]")
        print(f"Ticket: {ticket['ticket_id']}")
        print(f"Status: {ticket['status']}")
        if ticket['requires_approval']:
            print(f"⚠️ Action Required: Human approval needed")
            print(f"Commands to run: {ticket['details'].get('commands', [])}")
        print(f"{'='*40}\n")