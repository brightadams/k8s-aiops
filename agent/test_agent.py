#!/usr/bin/env python3
"""
Quick test script to verify all components
"""

def test_imports():
    print("Testing imports...")
    try:
        from agents.monitor_agent import AIOpsAgent
        from tools.k8s_client import K8sClient
        from tools.llm_client import LLMClient
        from tools.mongodb_client import MongoDBClient
        from rag.hybrid_search import HybridRunbookRetriever
        print("✓ All imports successful")
        return True
    except Exception as e:
        print(f"✗ Import failed: {e}")
        return False

def test_k8s_mock():
    print("\nTesting K8s mock client...")
    from tools.k8s_client import K8sClient
    client = K8sClient()
    client.set_scenario('high_cpu')
    logs = client.get_pod_logs()
    usage = client.get_resource_usage()
    print(f"✓ Logs: {logs[:50]}...")
    print(f"✓ CPU: {usage['cpu_percent']}%")
    return True

def test_rag():
    print("\nTesting RAG system...")
    from rag.hybrid_search import HybridRunbookRetriever
    retriever = HybridRunbookRetriever()
    results = retriever.hybrid_search("high cpu scaling", top_k=2)
    print(f"✓ Retrieved {len(results)} runbooks")
    for r in results:
        print(f"  - {r['name']}")
    return True

def test_full_agent():
    print("\nTesting full agent (one run)...")
    import sys
    sys.argv = ['main.py', '--once', 'high_cpu']
    from main import run_once
    result = run_once('high_cpu')
    print(f"✓ Agent completed job #{result['job_id']}")
    print(f"  Action taken: {result['action_taken']}")
    print(f"  MongoDB ID: {result['mongodb_record_id']}")
    return True

if __name__ == "__main__":
    print("="*60)
    print("Testing AIOps Agent Components")
    print("="*60)
    
    tests = [
        test_imports,
        test_k8s_mock,
        test_rag,
        test_full_agent
    ]
    
    for test in tests:
        try:
            test()
        except Exception as e:
            print(f"✗ Test failed: {e}")
    
    print("\n" + "="*60)
    print("Testing complete!")