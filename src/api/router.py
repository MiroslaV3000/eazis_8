from fastapi import APIRouter, Depends, HTTPException
from src.project_objects import get_llm_manager
from src.classes.llm_manager import AsyncLlmManager
router = APIRouter(tags=["Текст сервис"])





@router.get("/search")
async def get_all_texts_preview(prompt: str, llm_manager: AsyncLlmManager = Depends(get_llm_manager)):
    try:
        return await llm_manager.make_request(prompt=prompt)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Ошибка при получении текстов: {str(e)}")

