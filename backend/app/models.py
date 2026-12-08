from sqlalchemy import Column, Date, DateTime, ForeignKey, Integer, String, UniqueConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from .database import Base


class Medication(Base):
    __tablename__ = "medications"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    dosage = Column(String(50), nullable=False)
    time = Column(String(5), nullable=False)  # время приёма в формате ЧЧ:ММ
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # При удалении лекарства удаляются и его отметки
    intakes = relationship("Intake", back_populates="medication", cascade="all, delete-orphan")


class Intake(Base):
    __tablename__ = "intakes"
    # Не больше одной отметки на лекарство в день
    __table_args__ = (UniqueConstraint("medication_id", "day"),)

    id = Column(Integer, primary_key=True, index=True)
    medication_id = Column(Integer, ForeignKey("medications.id", ondelete="CASCADE"), nullable=False)
    day = Column(Date, nullable=False)
    status = Column(String(10), nullable=False)  # taken или skipped

    medication = relationship("Medication", back_populates="intakes")
