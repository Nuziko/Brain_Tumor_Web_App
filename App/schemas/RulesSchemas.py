from pydantic import BaseModel
from uuid import UUID
from datetime import datetime

class Rule(BaseModel):
    rule_id:int
    rule_description:str


class RuleOut(Rule):
    id: UUID 
    created_at: datetime 