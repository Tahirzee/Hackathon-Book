import os
import logging
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional

from agent import RAGAgent

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="RAG Agent API",
    description="API for RAG Agent with document retrieval and question answering",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class QueryRequest(BaseModel):
    query: str


class MatchedChunk(BaseModel):
    content: str
    source: Optional[str]
    position: Optional[int]
    similarity_score: Optional[float]


class QueryResponse(BaseModel):
    answer: str
    sources: List[str] = []
    matched_chunks: List[MatchedChunk] = []
    error: Optional[str] = None
    status: str = "success"


class HealthResponse(BaseModel):
    status: str
    message: str


rag_agent: Optional[RAGAgent] = None


@app.on_event("startup")
async def startup_event():
    global rag_agent
    logger.info("Initializing RAG Agent...")
    try:
        rag_agent = RAGAgent()
        logger.info("RAG Agent initialized successfully")
    except Exception as e:
        logger.error(f"Failed to initialize RAG Agent: {e}")
        rag_agent = None


@app.get("/health", response_model=HealthResponse)
async def health_check():
    return HealthResponse(status="healthy", message="RAG Agent API is running")


@app.post("/ask", response_model=QueryResponse)
async def ask_rag(request: QueryRequest):
    if not request.query or not request.query.strip():
        raise HTTPException(status_code=400, detail="Missing query")

    if rag_agent is None:
        raise HTTPException(status_code=503, detail="Agent not initialized")

    try:
        result = rag_agent.query_agent(request.query)
        return QueryResponse(
            answer=result.get("answer", ""),
            sources=result.get("sources", []),
            matched_chunks=result.get("matched_chunks", []),
            status=result.get("status", "success"),
        )
    except Exception as e:
        logger.exception("Error processing query")
        return QueryResponse(answer="", error=str(e), status="error")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=int(os.environ.get("PORT", 8000)))
