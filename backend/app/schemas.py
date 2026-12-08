from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

Status = Literal["taken", "skipped"]


class MedicationCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=1, max_length=100)
    dosage: str = Field(min_length=1, max_length=50)
    time: str = Field(pattern=r"^([01]\d|2[0-3]):[0-5]\d$")


class Medication(MedicationCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int


class IntakeMark(BaseModel):
    day: date
    status: Status


class Intake(IntakeMark):
    id: int
    medication_id: int
    medication_name: str


class Stats(BaseModel):
    taken: int
    skipped: int
    adherence: int | None  # процент принятых, None пока нет отметок
