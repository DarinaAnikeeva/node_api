```markdown
# Node.js API

REST API для управления постами с ролевой моделью доступа (RBAC), JWT-аутентификацией, WebSockets (Socket.io) и интерактивной документацией Swagger

## 🛠 Стек технологий

* **Backend:** Node.js, Express
* **База данных:** PostgreSQL, Prisma ORM
* **Аутентификация:** JWT (Access + Refresh tokens в `httpOnly` cookie)
* **Realtime:** Socket.io
* **Документация:** Swagger (OpenAPI 3.0)
* **Тестирование:** Jest, Supertest
* **Инфраструктура:** Docker, Docker Compose

## ✨ Функциональность

* Полный CRUD для сущностей **Posts** и **Users**
* Связанные модели в БД: `User` ↔ `Post` ↔ `Tag`, `Post` ↔ `Comment`.
* Фильтрация, поиск и пагинация в GET-списках.
* Аутентификация: регистрация, логин, обновление токенов (access/refresh), выход.
* Ролевая модель доступа (RBAC) с тремя ролями: `USER`, `MODERATOR`, `ADMIN`.
* Проверка владельца ресурса (автор поста может редактировать/удалять только свои посты; модераторы и админы — любые).
* Валидация всех входных данных (Joi).
* Единообразная обработка ошибок и корректные HTTP-статусы.
* Realtime-уведомления через Socket.io (онлайн-пользователи, комнаты, сообщения).

## 📦 Установка и запуск (локально)

1. Клонируйте репозиторий:
   ```bash
   git clone <URL_репозитория>
   cd node_kt03
   ```

2. Установите зависимости:
   ```bash
   npm install
   ```

3. Создайте файл `.env` на основе `.env.example` и заполните переменные:
   ```env
   PORT=3000
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/node_db?schema=public
   JWT_ACCESS_SECRET=your-access-secret-min-32-chars
   JWT_REFRESH_SECRET=your-refresh-secret-min-32-chars
   SESSION_SECRET=your-session-secret
   CLIENT_URL=http://localhost:5173
   ```

4. Примените миграции к базе данных:
   ```bash
   npx prisma migrate dev
   ```

5. Запустите сервер:
   ```bash
   npm start
   ```

Приложение будет доступно по адресу: `http://localhost:3000`.

## 🐳 Запуск через Docker

Убедитесь, что Docker Desktop запущен. В корне проекта выполните:

```bash
docker-compose up --build
```

Docker Compose поднимет два контейнера:
* `app` — Node.js-приложение (порт `3000`).
* `db` — PostgreSQL 16 (порт `5432`).

Миграции Prisma применяются автоматически при старте контейнера `app`. Данные БД сохраняются в Docker volume `pgdata`.

Остановить окружение:
```bash
docker-compose down
```

Остановить и удалить данные БД (volume):
```bash
docker-compose down -v
```

## 📖 Документация API (Swagger)

После запуска проекта (локально или в Docker) интерактивная документация доступна по адресу:

👉 **`http://localhost:3000/api/docs`**

В Swagger UI можно:
* Просмотреть все эндпоинты с описанием параметров и схем ответов.
* Нажать **Authorize** и вставить `Bearer <accessToken>`, чтобы тестировать защищённые ручки прямо из браузера.

## 🔑 Основные эндпоинты

### Auth
| Метод | Путь | Описание |
|---|---|---|
| POST | `/auth/register` | Регистрация нового пользователя |
| POST | `/auth/login` | Вход (access token в теле, refresh — в cookie) |
| POST | `/auth/refresh` | Обновление access-токена по refresh-cookie |
| POST | `/auth/logout` | Выход (очистка refresh-cookie) |
| GET | `/auth/me` | Профиль текущего пользователя |

### Posts
| Метод | Путь | Описание |
|---|---|---|
| GET | `/api/posts` | Список постов (пагинация, фильтры `search`, `published`, `authorId`) |
| POST | `/api/posts` | Создать пост (требуется авторизация) |
| GET | `/api/posts/{id}` | Получить пост по ID |
| PATCH | `/api/posts/{id}` | Обновить пост (автор или MODERATOR/ADMIN) |
| DELETE | `/api/posts/{id}` | Удалить пост (автор или MODERATOR/ADMIN) |
| PATCH | `/api/posts/{id}/publish` | Опубликовать пост (MODERATOR/ADMIN) |

### Users
| Метод | Путь | Описание |
|---|---|---|
| GET | `/api/users` | Список пользователей (MODERATOR/ADMIN) |
| POST | `/api/users` | Создать пользователя (админская ручка) |
| GET | `/api/users/{id}` | Получить пользователя по ID |
| PATCH | `/api/users/{id}` | Обновить пользователя |
| DELETE | `/api/users/{id}` | Удалить пользователя |

### Admin
| Метод | Путь | Описание |
|---|---|---|
| GET | `/admin/users` | Все пользователи (только ADMIN) |
| PATCH | `/admin/users/{id}/role` | Изменить роль пользователя (только ADMIN) |
| DELETE | `/admin/users/{id}` | Удалить пользователя (только ADMIN) |
| GET | `/admin/roles` | Список ролей и их прав (только ADMIN) |

## 🧪 Тестирование

Проект покрыт тестами (Jest + Supertest). Запуск:

```bash
npm test
```

Запуск в режиме watch:
```bash
npm run test:watch
```

Запуск с отчётом о покрытии:
```bash
npm run test:coverage
```

Тесты покрывают:
* Регистрацию и логин.
* CRUD-операции с аутентификацией.
* Проверку прав доступа (RBAC).

## 🗂 Структура проекта

```
node_kt03/
├── prisma/                 # Схема Prisma и миграции
│   ├── schema.prisma
│   └── migrations/
├── src/
│   ├── __tests__/          # Jest-тесты (unit + integration)
│   ├── config/             # Конфиги (jwt, permissions, swagger)
│   ├── middleware/         # auth, rbac, validate, errorHandler
│   ├── routes/             # Express-роуты (auth, posts, users, admin)
│   ├── service/            # Бизнес-логика (posts, users)
│   ├── utils/              # Вспомогательные функции (jwt)
│   ├── app.js              # Инициализация Express
│   ├── server.js           # Запуск HTTP-сервера
│   └── socket.js           # Логика Socket.io
├── docs/
│   └── swagger.yaml        # OpenAPI-спецификация
├── Dockerfile
├── docker-compose.yml
├── .env.example
├── package.json
└── README.md
```

## 🌐 Деплой

Приложение развёрнуто на платформе Railway:

* **Публичный URL:** `https://<your-project>.up.railway.app`
* **Swagger UI:** `https://<your-project>.up.railway.app/api/docs`

> ⚠️ Замени `<your-project>` на реальный URL после деплоя.

