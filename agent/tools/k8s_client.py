import random
from datetime import datetime
from config import Config

class K8sClient:
    def __init__(self):
        self.mode = Config.K8S_MODE
        self.scenarios = {
            'healthy': {
                'logs': "All pods running normally. No errors detected.",
                'events': "Normal scheduling events",
                'cpu_usage': 45,
                'memory_usage': 52,
                'pod_restarts': 0
            },
            'high_cpu': {
                'logs': "High CPU usage detected in nginx pods",
                'events': "Throttling events on nginx-deployment",
                'cpu_usage': 85,
                'memory_usage': 60,
                'pod_restarts': 0,
                'deployment': 'nginx-deployment',
                'current_replicas': 2
            },
            'crashloop': {
                'logs': "OOMKilled: Container exceeded memory limit",
                'events': "BackOff: CrashLoopBackOff for api-server",
                'cpu_usage': 30,
                'memory_usage': 95,
                'pod_restarts': 12,
                'deployment': 'api-server',
                'current_replicas': 3
            },
            'network_issue': {
                'logs': "Connection timeout to database",
                'events': "Network latency spikes detected",
                'cpu_usage': 60,
                'memory_usage': 55,
                'pod_restarts': 3
            }
        }
        self.current_scenario = 'healthy'
    
    def set_scenario(self, scenario):
        """For demo - manually trigger different scenarios"""
        if scenario in self.scenarios:
            self.current_scenario = scenario
    
    def get_pod_logs(self, namespace='default'):
        """Get logs from pods"""
        scenario = self.scenarios[self.current_scenario]
        return scenario['logs']
    
    def get_events(self, namespace='default'):
        """Get K8s events"""
        scenario = self.scenarios[self.current_scenario]
        return scenario['events']
    
    def get_resource_usage(self):
        """Get CPU/Memory usage"""
        scenario = self.scenarios[self.current_scenario]
        return {
            'cpu_percent': scenario['cpu_usage'],
            'memory_percent': scenario['memory_usage'],
            'pod_restarts': scenario.get('pod_restarts', 0)
        }
    
    def scale_deployment(self, deployment_name, namespace, replicas):
        """Scale a deployment"""
        print(f"[K8S] Scaling {deployment_name} to {replicas} replicas")
        return {
            'success': True,
            'deployment': deployment_name,
            'old_replicas': self.scenarios[self.current_scenario].get('current_replicas', 2),
            'new_replicas': replicas
        }
    
    def get_deployment_info(self, deployment_name, namespace='default'):
        """Get deployment details"""
        scenario = self.scenarios.get(self.current_scenario, {})
        return {
            'name': deployment_name,
            'current_replicas': scenario.get('current_replicas', 2),
            'desired_replicas': scenario.get('current_replicas', 2),
            'cpu_usage': scenario.get('cpu_usage', 50)
        }