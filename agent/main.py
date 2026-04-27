import schedule
import time
from agents.monitor_agent import AIOpsAgent
from config import Config
import sys

def run_agent_job():
    """Run the agent once"""
    agent = AIOpsAgent()
    
    # For demo, cycle through scenarios
    # In production, this would just check the actual cluster state
    scenarios = ['healthy', 'high_cpu', 'crashloop']
    scenario = scenarios[agent.job_counter % len(scenarios)]
    
    result = agent.run(scenario=scenario)
    
    print(f"\n[Summary] Job #{result['job_id']} completed")
    print(f"Status: {'Healthy' if result['action_taken'] is None else result['action_taken']}")
    if result.get('action_details'):
        print(f"Details: {result['action_details'].get('reasoning', 'See MongoDB for details')}")
    print(f"MongoDB ID: {result['mongodb_record_id']}")
    print(f"{'='*60}\n")

def run_continuously():
    """Run the agent every X minutes"""
    print(f"Starting AIOps Agent - Will run every {Config.CHECK_INTERVAL_MINUTES} minutes")
    print(f"Mode: {Config.K8S_MODE.upper()}")
    print(f"LLM Model: {Config.LLM_MODEL}")
    print(f"MongoDB: {Config.MONGODB_URI}")
    print(f"{'='*60}\n")
    
    # Run once immediately
    run_agent_job()
    
    # Schedule recurring runs
    schedule.every(Config.CHECK_INTERVAL_MINUTES).minutes.do(run_agent_job)
    
    while True:
        schedule.run_pending()
        time.sleep(1)

def run_once(scenario='healthy'):
    """Run a single job for testing"""
    agent = AIOpsAgent()
    result = agent.run(scenario=scenario)
    print(f"\nResult: {result}")
    return result

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--once":
        # Run once with optional scenario
        scenario = sys.argv[2] if len(sys.argv) > 2 else 'high_cpu'
        run_once(scenario)
    else:
        run_continuously()