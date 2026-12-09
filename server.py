# server.py
import os
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from gigachat import GigaChat
from gigachat.models import Chat, Messages, MessagesRole

load_dotenv()

app = FastAPI()

# CORS — чтобы браузер мог обращаться к бэкенду
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_methods=["*"],
    allow_headers=["*"],
)

client = GigaChat(
    credentials=os.getenv("GIGACHAT_CREDENTIALS"),
    scope=os.getenv("GIGACHAT_SCOPE", "GIGACHAT_API_PERS"),
    model=os.getenv("GIGACHAT_MODEL", "GigaChat"),
    verify_ssl_certs=False,
)

class ChatRequest(BaseModel):
    message: str
    system_prompt: str = "Ты — дружелюбный AI-ассистент сайта «Космо-Обсерватория». Отвечай кратко, по-русски."

@app.post("/api/chat")
async def chat(req: ChatRequest):
    print("Models:", client.get_models())
    chat_obj = Chat(
        model=os.getenv("GIGACHAT_MODEL", "GigaChat"),
        messages=[
            Messages(role=MessagesRole.SYSTEM, content=req.system_prompt),
            Messages(role=MessagesRole.USER, content=req.message),
        ],
    )
    response = client.chat(chat_obj)
    reply = response.choices[0].message.content
    return {"reply": reply}


print("Models:", client.get_models())