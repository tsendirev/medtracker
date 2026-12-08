import os

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# Адрес базы берётся из переменной окружения (её задаёт docker-compose)
SQLALCHEMY_DATABASE_URL = os.environ["DATABASE_URL"]

engine = create_engine(SQLALCHEMY_DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


# Зависимость: выдаёт сессию БД на время одного запроса
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
