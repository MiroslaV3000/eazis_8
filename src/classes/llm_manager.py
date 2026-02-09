from openai import AsyncOpenAI
from dotenv import load_dotenv
import os

load_dotenv()

class AsyncLlmManager:
    def __init__(self):
        self.client = AsyncOpenAI(
            base_url="https://openrouter.ai/api/v1",
            api_key=os.getenv("OP_KEY"),
        )

    async def make_request(self, prompt: str, context: str = "") -> dict:
        completion = await self.client.chat.completions.create(
            extra_headers={},
            extra_body={},
            model="nvidia/nemotron-nano-9b-v2:free",
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": prompt
                        },
                        {
                            "type": "text",
                            "text": str(context)
                        },
                    ]
                }
            ]
        )
        print(completion.choices[0].message.content)
        return completion.choices[0].message.content

    async def close(self):
        """Закрыть клиент при завершении"""
        await self.client.close()