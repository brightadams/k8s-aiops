from langgraph.graph import StateGraph, END
from typing import TypedDict, Optional
from tools.k8s_client import K8sClient
from tools.llm_client import LLMClient
from tools.mongodb_client import MongoDBClient
from agents.scale_agent import ScaleAgent
from agents.rag_agent import RAGAgent
from agents.ticket_agent import TicketAgent

class AgentState(TypedDict):
    job_id: int
    logs: str
    events: str
    resource_usage: dict
    analysis: Optional[dict]
    issue_type: Optional[str]
    can_auto_fix: bool
    action_taken: Optional[str]
    action_details: Optional[dict]
    ticket_created: bool
    mongodb_record_id: Optional[str]
    error_message: Optional[str]

class AIOpsAgent:
    def __init__(self):
        self.k8s = K8sClient()
        self.llm = LLMClient()
        self.mongo = MongoDBClient()
        self.scale_agent = ScaleAgent(self.k8s, self.llm, self.mongo)
        self.rag_agent = RAGAgent(self.llm, self.mongo)
        self.ticket_agent = TicketAgent(self.mongo)
        self.job_counter = 0
        
        # Build the LangGraph workflow
        self.workflow = self.build_workflow()
    
    def build_workflow(self):
        workflow = StateGraph(AgentState)
        
        # Add nodes
        workflow.add_node("collect_data", self.collect_k8s_data)
        workflow.add_node("analyze_with_llm", self.analyze_with_llm)
        workflow.add_node("log_healthy", self.log_healthy_state)
        #workflow.add_node("classify_issue", self.classify_issue)
        workflow.add_node("auto_scale", self.auto_scale_handler)
        workflow.add_node("human_intervention", self.human_intervention_handler)
        workflow.add_node("create_ticket", self.create_ticket)
        workflow.add_node("log_error", self.log_error)
        
        # Define edges
        workflow.set_entry_point("collect_data")
        workflow.add_edge("collect_data", "analyze_with_llm")
        
        # Conditional routing after analysis
        workflow.add_conditional_edges(
            "analyze_with_llm",
            self.route_based_on_analysis,
            {
                "healthy": "log_healthy",
                "auto_fix": "auto_scale",
                "human_needed": "human_intervention",
                "error": "log_error"
            }
        )
        
        workflow.add_edge("log_healthy", END)
        workflow.add_edge("auto_scale", "create_ticket")
        workflow.add_edge("human_intervention", "create_ticket")
        workflow.add_edge("create_ticket", END)
        workflow.add_edge("log_error", END)
        
        return workflow.compile()
    
    def collect_k8s_data(self, state: AgentState):
        """Collect logs, events, and metrics from K8s"""
        print("[Agent] Collecting K8s data...")
        
        logs = self.k8s.get_pod_logs()
        events = self.k8s.get_events()
        resource_usage = self.k8s.get_resource_usage()
        
        return {
            **state,
            "logs": logs,
            "events": events,
            "resource_usage": resource_usage
        }
    
    def analyze_with_llm(self, state: AgentState):
        """Use LLM to analyze if something is wrong"""
        print("[Agent] Analyzing with LLM...")
        
        analysis = self.llm.analyze_logs(
            state["logs"],
            state["events"],
            state["resource_usage"]
        )
        
        return {
            **state,
            "analysis": analysis,
            "issue_type": analysis.get("issue_type"),
            "can_auto_fix": analysis.get("can_auto_fix", False)
        }
    
    def route_based_on_analysis(self, state: AgentState):
        """Determine next step based on LLM analysis"""
        if not state["analysis"]:
            return "error"
        
        if not state["analysis"]["has_issue"]:
            return "healthy"
        
        if state["analysis"]["can_auto_fix"] and state["analysis"]["recommended_action"] == "scale":
            return "auto_fix"
        
        return "human_needed"
    
    def log_healthy_state(self, state: AgentState):
        """Log healthy state to MongoDB"""
        print("[Agent] No issues detected. Logging healthy state...")
        
        job_result = {
            "jobId": state["job_id"],
            "status": "success",
            "action": "none",
            "incident": None,
            "description": state["analysis"]["brief_description"],
            "actionRequired": False,
            "completed": True,
            "details": {
                "analysis": state["analysis"],
                "resource_usage": state["resource_usage"]
            }
        }
        
        record_id = self.mongo.store_job_result(job_result)
        print(f"[Agent] Logged healthy state. MongoDB ID: {record_id}")
        
        return {**state, "mongodb_record_id": str(record_id)}
    
    def auto_scale_handler(self, state: AgentState):
        """Handle auto-scaling"""
        print("[Agent] Handling auto-scaling...")
        
        result = self.scale_agent.execute_scale(state["analysis"], state["resource_usage"])
        
        return {
            **state,
            "action_taken": "auto_scaled",
            "action_details": result
        }
    
    def human_intervention_handler(self, state: AgentState):
        """Handle issues requiring human intervention using RAG"""
        print("[Agent] Human intervention needed. Using RAG to find solutions...")
        
        result = self.rag_agent.generate_solution(
            state["analysis"]["issue_type"],
            state["analysis"]["brief_description"],
            state["logs"],
            state["events"]
        )
        
        return {
            **state,
            "action_taken": "human_intervention_needed",
            "action_details": result
        }
    
    def create_ticket(self, state: AgentState):
        """Create ticket for the action taken"""
        print("[Agent] Creating ticket...")
        
        ticket = self.ticket_agent.create_ticket(
            issue_type=state.get("issue_type", "unknown"),
            action_taken=state["action_taken"],
            action_details=state["action_details"],
            requires_approval=state["action_taken"] == "human_intervention_needed"
        )
        
        # Store the main job result
        job_result = {
            "jobId": state["job_id"],
            "status": "incident" if state["action_taken"] == "human_intervention_needed" else "success",
            "action": state["action_taken"],
            "incident": state.get("issue_type", "unknown").upper(),
            "description": state["analysis"]["brief_description"],
            "actionRequired": state["action_taken"] == "human_intervention_needed",
            "completed": True,
            "details": {
                "analysis": state["analysis"],
                "action_taken": state["action_details"],
                "ticket_id": ticket.get("ticket_id"),
                "resource_usage": state["resource_usage"]
            }
        }
        
        record_id = self.mongo.store_job_result(job_result)
        print(f"[Agent] Stored job result. MongoDB ID: {record_id}")
        print(f"[Agent] Ticket created: {ticket}")
        
        return {**state, "ticket_created": True, "mongodb_record_id": str(record_id)}
    
    def log_error(self, state: AgentState):
        """Log error state"""
        print("[Agent] Error occurred...")
        
        job_result = {
            "jobId": state["job_id"],
            "status": "failed",
            "action": "failed",
            "incident": None,
            "description": state.get("error_message", "Unknown error occurred"),
            "actionRequired": False,
            "completed": False
        }
        
        record_id = self.mongo.store_job_result(job_result)
        return {**state, "mongodb_record_id": str(record_id)}
    
    def run(self, scenario="healthy"):
        """Run the agent once"""
        self.job_counter += 1
        
        # For demo - allow scenario switching
        self.k8s.set_scenario(scenario)
        
        print(f"\n{'='*60}")
        print(f"[Agent] Running job #{self.job_counter} - Scenario: {scenario}")
        print(f"{'='*60}\n")
        
        initial_state = {
            "job_id": self.job_counter,
            "logs": "",
            "events": "",
            "resource_usage": {},
            "analysis": None,
            "issue_type": None,
            "can_auto_fix": False,
            "action_taken": None,
            "action_details": None,
            "ticket_created": False,
            "mongodb_record_id": None,
            "error_message": None
        }
        
        result = self.workflow.invoke(initial_state)
        return result