import os
from langchain_community.vectorstores import Chroma
from langchain_openai import OpenAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from rank_bm25 import BM25Okapi
import json
from config import Config

class HybridRunbookRetriever:
    def __init__(self):
        self.embeddings = OpenAIEmbeddings()
        self.vectorstore = None
        self.bm25 = None
        self.runbooks_text = []
        self.runbooks_metadata = []
        self.load_runbooks()
    
    def load_runbooks(self):
        """Load markdown runbooks from directory"""
        runbooks_data = []
        
        # Sample runbooks if directory is empty (for demo)
        if not os.path.exists(Config.RUNBOOKS_PATH):
            self.create_sample_runbooks()
        
        for file in os.listdir(Config.RUNBOOKS_PATH):
            if file.endswith('.md'):
                with open(os.path.join(Config.RUNBOOKS_PATH, file), 'r') as f:
                    content = f.read()
                    runbooks_data.append({
                        'name': file,
                        'content': content,
                        'auto_scale': 'auto' in file.lower(),
                        'requires_approval': 'crash' in file.lower()
                    })
        
        # Prepare for BM25
        tokenized_runbooks = [r['content'].split() for r in runbooks_data]
        self.bm25 = BM25Okapi(tokenized_runbooks)
        self.runbooks_text = [r['content'] for r in runbooks_data]
        self.runbooks_metadata = runbooks_data
        
        # Create vector store
        text_splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50)
        documents = []
        for r in runbooks_data:
            chunks = text_splitter.split_text(r['content'])
            for chunk in chunks:
                documents.append({"text": chunk, "metadata": {"name": r['name'], "type": "runbook"}})
        
        if documents:
            self.vectorstore = Chroma.from_texts(
                [d['text'] for d in documents],
                self.embeddings,
                metadatas=[d['metadata'] for d in documents],
                persist_directory=Config.VECTOR_STORE_PATH
            )
    
    def create_sample_runbooks(self):
        """Create sample runbooks for demo"""
        os.makedirs(Config.RUNBOOKS_PATH, exist_ok=True)
        
        runbooks = {
             'high_cpu_auto_scale.md': """# High CPU Auto-Scale Runbook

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
        """,
        'crashloop_recovery.md': """# CrashLoopBackOff Recovery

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
        """
        }
        for name, content in runbooks.items():
            with open(os.path.join(Config.RUNBOOKS_PATH, name), 'w') as f:
                f.write(content)
    
    def hybrid_search(self, query, top_k=3):
        """Hybrid search using both vector and BM25"""

        ## Vector search
        vector_results = []
        if self.vectorstore:
            vector_results = self.vectorstore.similarity_search_with_score(query, k=top_k)

        ## BM25 search
        tokenized_query = query.split()
        bm25_scores = self.bm25.get_scores(tokenized_query)
        top_bm25_indices = sorted(range(len(bm25_scores)), key=lambda i: bm25_scores[i], reverse=True)[:top_k]

        ## Combine results (reciprocal rank fusion)
        combined = {}
        for rank, result in enumerate(vector_results):
            combined[result[0].metadata['name']] = combined.get(result[0].metadata['name'], 0) + 1/(rank+1)

        for rank, idx in enumerate(top_bm25_indices):
            name = self.runbooks_metadata[idx]['name']
            combined[name] = combined.get(name, 0) + 1/(rank+1)

            sorted_runbooks = sorted(combined.items(), key=lambda x: x[1], reverse=True)[:top_k]

            results = []
            for name, score in sorted_runbooks:
                for rb in self.runbooks_metadata:
                    if rb['name'] == name:
                        results.append(rb)
                        break

        return results
