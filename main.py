from fastapi import FastAPI,Request
from fastapi.middleware.cors import CORSMiddleware
from chatbot import workflow
from schemas import User,UserOutput
from langchain_core.messages import HumanMessage

app=FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["POST"],
    allow_headers=["Content-Type"],
)

@app.post('/chat',response_model=UserOutput)
def chat(user:User):

    

    user_input=user.user_input

    config={'configurable':{'thread_id':user.conversation_id}}
    result=workflow.invoke({'messages':[HumanMessage(content=user_input)]},config=config)

    conversation = []

    for message in result['messages']:
        conversation.append({
            'role': 'user' if message.type == 'human' else 'assistant',
            'content': message.content
        })

    return UserOutput(conversation=conversation)

