from fastapi import APIRouter

from src.api.router import router as rag_router



main_router = APIRouter()

main_router.include_router(rag_router)


