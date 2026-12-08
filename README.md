# МедТрекер

Учебный проект-монорепозиторий для контроля приёма лекарств.
Состоит из фронтенда (React, TypeScript, Vite), бэкенда (FastAPI) и БД PostgreSQL, запускаемых в Docker.

**Важно:** нужен файл `.env` с секретами. Создайте его из образца и задайте свой пароль
(лучше только латинские буквы и цифры):

```
cp .env.example .env
```

## Только development-стек

```
docker compose --profile dev up --build frontend-dev
```

Приложение: http://localhost:5173

## Только production-стек

```
docker compose --profile prod up --build frontend
```

Приложение: http://localhost:8080

Документация API (Swagger): http://localhost:8000/docs

## Остановка

```
docker compose --profile dev --profile prod down
```

## Если рассинхронизировались node_modules в контейнере и проекте

```
docker compose down frontend-dev
docker compose up --build -V frontend-dev
```

## Возможности

- добавление и удаление лекарств (название, дозировка, время);
- отметка «Принял» / «Пропустил» за сегодня;
- история приёма;
- процент соблюдения: принятые / все отмеченные (дни без отметки не учитываются).

## API

| Метод | Путь | Действие |
|---|---|---|
| GET | /medications | список лекарств |
| POST | /medications | добавить лекарство |
| DELETE | /medications/{id} | удалить лекарство и его историю |
| PUT | /medications/{id}/intake | отметить приём за день |
| GET | /intakes | история |
| GET | /stats | статистика |
