from src.classes.llm_manager import AsyncLlmManager
from functools import lru_cache

_llm_manager = AsyncLlmManager()

@lru_cache(maxsize=1)
def get_llm_manager() -> AsyncLlmManager:
    return _llm_manager


