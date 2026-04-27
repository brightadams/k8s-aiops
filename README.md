# AIOps Kubernetes Agent

An intelligent AI-powered operations agent for Kubernetes that autonomously monitors cluster health, detects incidents, executes auto-scaling, and provides human-in-the-loop intervention for complex issues using RAG (Retrieval-Augmented Generation) and LLMs.

## 🚀 Overview

This AIOps agent runs inside or outside your Kubernetes cluster every 15 minutes to:

- Collect and analyze pod logs, events, and resource metrics
- Detect anomalies using LLM-powered analysis
- Automatically scale deployments during traffic spikes (no human intervention)
- Use RAG to retrieve relevant runbooks for complex incidents
- Generate kubectl commands and solutions for human operators
- Create tickets (Slack/ServiceNow) with full reasoning and runbook references
- Store all actions and decisions in MongoDB for audit and observability

## 📦 Tech Stack

| Component       | Technology                           |
| --------------- | ------------------------------------ |
| Agent Framework | LangGraph                            |
| LLM             | OpenAI GPT-3.5/4                     |
| Vector Database | ChromaDB                             |
| Hybrid Search   | BM25 + Vector Similarity             |
| Backend API     | Next.js API Routes                   |
| Database        | MongoDB                              |
| Frontend        | Next.js + TailwindCSS                |
| Container       | Docker                               |
| Orchestration   | Kubernetes / Docker Compose          |
| K8s Client      | Kubernetes Python Client (mock/real) |

## 📋 Prerequisites

- Node.js 18+
- Python 3.11+
- MongoDB (local or Atlas)
- OpenAI API key
- Docker (optional)
- Kubernetes cluster (optional for mock mode)

## 🔧 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/aiops-agent.git
cd aiops-agent
```

### 2. Build Docker Images

Build the Docker images for both the dashboard and agent components:

```bash
# Build the agent Docker image
docker build -t aiops-agent ./agent

# Build the dashboard Docker image
docker build -t aiops-dashboard ./dashboard
```
