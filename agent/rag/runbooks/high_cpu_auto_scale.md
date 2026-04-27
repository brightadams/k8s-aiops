# High CPU Auto-Scale Runbook

        ## Symptoms
        - CPU usage > 80% for 5 minutes
        - Increased response latency
        - Pod throttling events

        ## Diagnosis
        ```bash
        kubectl top pods
        kubectl describe hpa
        ## Resolution (Auto)
        kubectl scale deployment <name> --replicas=<new_count>
        ## Resolution (Manual)
        Increase resource limits

        Optimize application code

        Add more nodes to cluster
        