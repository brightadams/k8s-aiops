class ScaleAgent:
    def __init__(self, k8s_client, llm_client, mongo_client):
        self.k8s = k8s_client
        self.llm = llm_client
        self.mongo = mongo_client
    
    def execute_scale(self, analysis, resource_usage):
        """Execute auto-scaling"""
        # Get deployment info
        deployment_name = "nginx-deployment"  # In real impl, extract from logs
        deployment_info = self.k8s.get_deployment_info(deployment_name)
        
        # Get scaling recommendation from LLM
        recommendation = self.llm.generate_scale_recommendation(deployment_info)
        
        # Execute scale
        scale_result = self.k8s.scale_deployment(
            deployment_name,
            "default",
            recommendation["new_replicas"]
        )
        
        # Store action in MongoDB
        action_data = {
            "job_id": None,  # Will be set by parent
            "action_type": "auto_scale",
            "deployment": deployment_name,
            "old_replicas": scale_result["old_replicas"],
            "new_replicas": scale_result["new_replicas"],
            "reasoning": recommendation["reasoning"],
            "success": True
        }
        self.mongo.store_action(action_data)
        
        return {
            "action": "auto_scale",
            "details": scale_result,
            "reasoning": recommendation["reasoning"]
        }