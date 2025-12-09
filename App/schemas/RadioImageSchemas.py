from pydantic import BaseModel ,ConfigDict
from uuid import UUID
from datetime import datetime

class RadioImageBase(BaseModel):
    type:int

class RadioImageCreate(RadioImageBase):
    image:str
    image_public_id:str
    patient_id:UUID
    
class RadioImageOut(RadioImageBase):
    id:UUID
    image:str
    image_public_id:str
    created_at:datetime
    model_config = ConfigDict(from_attributes=True)
    
