from rag.hybrid_search import HybridRunbookRetriever

class RAGAgent:
    def __init__(self, llm_client, mongo_client):
        self.llm = llm_client
        self.mongo = mongo_client
        self.retriever = HybridRunbookRetriever()
    
    def generate_solution(self, issue_type, issue_description, logs, events):
        """Use RAG to find runbooks and generate solution"""
        
        # Create search query
        query = f"{issue_type}: {issue_description}. Logs: {logs[:200]}"
        
        # Retrieve relevant runbooks
        relevant_runbooks = self.retriever.hybrid_search(query, top_k=2)
        
        # Generate fix using LLM
        solution = self.llm.generate_fix_from_runbooks(
            issue_type,
            issue_description,
            relevant_runbooks
        )
        
        # Store RAG action
        action_data = {
            "action_type": "rag_retrieval",
            "issue_type": issue_type,
            "runbooks_used": solution["runbooks_referenced"],
            "generated_commands": solution["commands"],
            "requires_approval": True
        }
        self.mongo.store_action(action_data)
        
        return {
            "requires_approval": True,
            "commands": solution["commands"],
            "reasoning": solution["reasoning"],
            "verification_steps": solution["verification_steps"],
            "runbooks_used": solution["runbooks_referenced"]
        }