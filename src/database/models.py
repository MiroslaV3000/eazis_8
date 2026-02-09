from sqlalchemy import JSON, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from src.database.database import Base


class TextOrm(Base):
    __tablename__ = "text"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    title: Mapped[str] = mapped_column(Text)
    input_language: Mapped[str] = mapped_column(String(400))
    output_language: Mapped[str] = mapped_column(String(400))
    input_sentences_list: Mapped[list[str]] = mapped_column(JSON, nullable=True, default=list)
    output_sentences_list: Mapped[list[str]] = mapped_column(JSON, nullable=True, default=list)
    unique_word_translation: Mapped[str] = mapped_column(Text)

