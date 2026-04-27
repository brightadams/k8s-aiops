from pymongo import MongoClient
from datetime import datetime
from config import Config

class MongoDBClient:
    def __init__(self):
        self.client = MongoClient(Config.MONGODB_URI)
        self.db = self.client[Config.MONGODB_DB]
        self.jobs = self.db.agent_jobs
        self.actions = self.db.agent_actions
        self.tickets = self.db.tickets
    
    def store_job_result(self, job_data):
        """Store the result of each 15-min job run"""
        job_data['timestamp'] = datetime.utcnow()
        result = self.jobs.insert_one(job_data)
        return result.inserted_id
    
    def store_action(self, action_data):
        """Store every action the agent takes"""
        action_data['timestamp'] = datetime.utcnow()
        result = self.actions.insert_one(action_data)
        return result.inserted_id
    
    def store_ticket(self, ticket_data):
        """Store ticket information"""
        ticket_data['created_at'] = datetime.utcnow()
        result = self.tickets.insert_one(ticket_data)
        return result.inserted_id
    
    def get_recent_jobs(self, limit=100):
        """Get recent jobs for dashboard"""
        return list(self.jobs.find().sort('timestamp', -1).limit(limit))