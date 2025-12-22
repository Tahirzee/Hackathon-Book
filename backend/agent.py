import os
import logging
from typing import Dict, Any

try:
    import openai
except Exception:
    openai = None

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class RAGAgent:
    def __init__(self):
        self.openai_key = os.environ.get("OPENAI_API_KEY")
        if self.openai_key and openai:
            openai.api_key = self.openai_key
            logger.info("OpenAI API key loaded for RAGAgent")
        else:
            if not openai:
                logger.warning("openai package not installed; agent will use stub responses")
            else:
                logger.warning("OPENAI_API_KEY not set; agent will use stub responses")

    def query_agent(self, query: str) -> Dict[str, Any]:
        """
        Process a query and return a simple response structure.
        If OpenAI key is available, call the API; otherwise return a placeholder.
        """
        if self.openai_key and openai:
            try:
                messages = [
                    {"role": "system", "content": "You are a helpful assistant for the ROS 2 documentation."},
                    {"role": "user", "content": query},
                ]
                resp = openai.ChatCompletion.create(
                    model="gpt-3.5-turbo",
                    messages=messages,
                    max_tokens=600,
                )
                answer = resp.choices[0].message.content
                return {"answer": answer, "sources": [], "matched_chunks": [], "status": "success"}
            except Exception as e:
                logger.exception("OpenAI API error")
                return {"answer": "", "error": str(e), "status": "error"}

        # Fallback stub
        stub = f"(stub) I received your query: {query}. Set OPENAI_API_KEY to get real answers."
        return {"answer": stub, "sources": [], "matched_chunks": [], "status": "success"}
