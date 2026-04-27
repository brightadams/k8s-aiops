# CrashLoopBackOff Recovery

        ## Symptoms
        Pod status: CrashLoopBackOff

        High restart count

        Application fails to start

        ## Diagnosis
        kubectl logs <pod> --previous
        kubectl describe pod <pod>
        kubectl get events | grep -i backoff
        ## Common Causes & Fixes
        ### OOMKilled
        kubectl set resources deployment/<name> --limits memory=1Gi --requests memory=768Mi
        ### ConfigMap Missing
        kubectl create configmap <name> --from-file=<file>
        ### Verification
        kubectl get pods -w
        kubectl logs <new-pod>
        