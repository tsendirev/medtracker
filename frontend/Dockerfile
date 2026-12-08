# Общая часть: установка зависимостей
FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm install

# Режим разработки
FROM deps AS dev
COPY . .
CMD ["npm", "run", "dev"]

# Сборка проекта
FROM deps AS build
COPY . .
RUN npm run build

# Продакшен: готовые файлы раздаёт Nginx
FROM nginx:alpine AS prod
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
