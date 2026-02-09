from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.api import main_router

app = FastAPI()
app.include_router(main_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],              # В продакшене замените на ["http://localhost:8080", "http://127.0.0.1:8080"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)