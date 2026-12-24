from pydantic import BaseModel,Field

class User(BaseModel):
    user_input:str=Field(description="input from the user")
    conversation_id: str = Field(default="123", description="ID for this conversation")

class UserOutput(BaseModel):
    conversation:list[dict]