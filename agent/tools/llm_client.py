from openai import OpenAI
from config import Config

class LLMClient:
    def __init__(self):
        self.client = OpenAI(api_key=Config.OPENAI_API_KEY)
        self.model = Config.LLM_MODEL
    
    def analyze_logs(self, logs, events, resource_usage):
        """Determine if something is wrong and classify the issue"""
        prompt = f"""
        You are a Kubernetes AIOps agent. Analyze the following logs and events.
        
        Logs: {logs}
        Events: {events}
        CPU Usage: {resource_usage['cpu_percent']}%
        Memory Usage: {resource_usage['memory_percent']}%
        Pod Restarts: {resource_usage['pod_restarts']}
        
        Respond in JSON format:
        {{
            "has_issue": true/false,
            "issue_type": "high_cpu" or "crashloop" or "memory_leak" or "network" or null,
            "severity": "low" or "medium" or "high" or "critical",
            "can_auto_fix": true/false (only true if issue is high_cpu and can scale),
            "brief_description": "Brief description of the issue",
            "recommended_action": "scale" or "human_intervention" or "none"
        }}
        
        Only return the JSON, no other text.
        """
        
        response = self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3
        )
        
        import json
        return json.loads(response.choices[0].message.content)
    
    def generate_scale_recommendation(self, deployment_info):
        """Generate scaling recommendation"""
        prompt = f"""
        Deployment: {deployment_info['name']}
        Current replicas: {deployment_info['current_replicas']}
        CPU Usage: {deployment_info['cpu_usage']}%
        
        Recommend new replica count and explain why.
        
        Respond in JSON:
        {{
            "new_replicas": number,
            "reasoning": "string explanation"
        }}
        """
        
        response = self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3
        )
        
        import json
        return json.loads(response.choices[0].message.content)
    
    def generate_fix_from_runbooks(self, issue_type, issue_description, runbooks):
        """Generate fix code from retrieved runbooks"""
        runbook_content = "\n\n".join([f"Runbook: {r['name']}\n{r['content']}" for r in runbooks])
        
        prompt = f"""
        Issue Type: {issue_type}
        Description: {issue_description}
        
        Relevant Runbooks/Documentation:
        {runbook_content}
        
        Based on the above runbooks, generate the exact kubectl commands needed to fix this issue.
        
        Respond in JSON:
        {{
            "commands": ["kubectl command 1", "kubectl command 2"],
            "reasoning": "Why these commands will fix the issue",
            "verification_steps": ["Step 1 to verify", "Step 2 to verify"],
            "runbooks_referenced": ["runbook1.md", "runbook2.md"]
        }}
        """
        
        response = self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.2
        )
        
        import json
        return json.loads(response.choices[0].message.content)