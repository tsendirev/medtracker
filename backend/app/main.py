from typing import List

from fastapi import Depends, FastAPI, HTTPException
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from app import models, schemas
from app.database import Base, engine, get_db
from app.stats import adherence

# Создаем таблицы в базе данных при запуске
Base.metadata.create_all(bind=engine)

# CORS не нужен: фронтенд обращается к API через прокси (/api)

# Явно указываем кодировку, чтобы браузер правильно показывал русские буквы
class UTF8JSONResponse(JSONResponse):
    media_type = "application/json; charset=utf-8"


app = FastAPI(title="МедТрекер API", default_response_class=UTF8JSONResponse)


def find_medication(medication_id: int, db: Session) -> models.Medication:
    medication = db.get(models.Medication, medication_id)
    if not medication:
        raise HTTPException(status_code=404, detail="Medication not found")
    return medication


def to_intake(intake: models.Intake) -> schemas.Intake:
    return schemas.Intake(
        id=intake.id,
        medication_id=intake.medication_id,
        medication_name=intake.medication.name,
        day=intake.day,
        status=intake.status,
    )


@app.get("/medications", response_model=List[schemas.Medication])
def get_medications(db: Session = Depends(get_db)):
    return db.query(models.Medication).order_by(models.Medication.time).all()


@app.post("/medications", response_model=schemas.Medication, status_code=201)
def create_medication(data: schemas.MedicationCreate, db: Session = Depends(get_db)):
    medication = models.Medication(**data.model_dump())
    db.add(medication)
    db.commit()
    db.refresh(medication)
    return medication


@app.delete("/medications/{medication_id}")
def delete_medication(medication_id: int, db: Session = Depends(get_db)):
    db.delete(find_medication(medication_id, db))
    db.commit()
    return {"ok": True}


# Отметить приём. Повторная отметка за тот же день заменяет прежнюю
@app.put("/medications/{medication_id}/intake", response_model=schemas.Intake)
def mark_intake(medication_id: int, data: schemas.IntakeMark, db: Session = Depends(get_db)):
    find_medication(medication_id, db)
    intake = (
        db.query(models.Intake)
        .filter_by(medication_id=medication_id, day=data.day)
        .first()
    )
    if not intake:
        intake = models.Intake(medication_id=medication_id, day=data.day)
        db.add(intake)
    intake.status = data.status
    db.commit()
    db.refresh(intake)
    return to_intake(intake)


@app.get("/intakes", response_model=List[schemas.Intake])
def get_intakes(db: Session = Depends(get_db)):
    intakes = db.query(models.Intake).order_by(models.Intake.day.desc(), models.Intake.id.desc()).all()
    return [to_intake(i) for i in intakes]


@app.get("/stats", response_model=schemas.Stats)
def get_stats(db: Session = Depends(get_db)):
    taken = db.query(models.Intake).filter_by(status="taken").count()
    skipped = db.query(models.Intake).filter_by(status="skipped").count()
    return schemas.Stats(taken=taken, skipped=skipped, adherence=adherence(taken, skipped))
