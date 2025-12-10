from sqlmodel import SQLModel,Field,Column,DateTime,func
from uuid import uuid4,UUID

from datetime import datetime



class Rule(SQLModel, table=True):
    __tablename__ = "rules"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    rule_id:int=Field(unique=True,nullable=False)
    rule_description:str=Field(unique=True)
    created_at: datetime = Field(
        sa_column=Column(DateTime(timezone=True), server_default=func.now())
    )