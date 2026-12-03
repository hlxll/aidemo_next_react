from pydantic import BaseModel
class ManBase(BaseModel):
    name: str
    age: int