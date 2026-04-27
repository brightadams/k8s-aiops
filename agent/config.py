import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    # MongoDB
    MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
    MONGODB_DB = os.getenv("MONGODB_DB", "aiops_dashboard")
    
    # LLM
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
    LLM_MODEL = os.getenv("LLM_MODEL", "gpt-3.5-turbo")
    
    # K8s (use mock for demo)
    K8S_MODE = os.getenv("K8S_MODE", "mock")  # mock or real
    
    # Agent settings
    CHECK_INTERVAL_MINUTES = int(os.getenv("CHECK_INTERVAL", "15"))
    AUTO_SCALE_CPU_THRESHOLD = int(os.getenv("AUTO_SCALE_CPU_THRESHOLD", "80"))
    AUTO_SCALE_MEMORY_THRESHOLD = int(os.getenv("AUTO_SCALE_MEMORY_THRESHOLD", "90"))
    
    # RAG
    RUNBOOKS_PATH = os.getenv("RUNBOOKS_PATH", "./rag/runbooks")
    VECTOR_STORE_PATH = os.getenv("VECTOR_STORE_PATH", "./chroma_db")