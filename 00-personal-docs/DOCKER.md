# Запуск блога в Docker Desktop на Windows

Docker Compose запускает два контейнера. Сервис `app` обслуживает блог на Next.js, а сервис `db` запускает PostgreSQL 18. Docker Desktop использует WSL 2 для запуска этих Linux-контейнеров. Проект остаётся на диске Windows, и все команды в этом руководстве выполняются в PowerShell.

## 1. Проверь Docker Desktop

Открой Docker Desktop из меню «Пуск». В **Settings → General** проверь, что включён **Use the WSL 2 based engine**, затем выполни:

```powershell
wsl --version
docker version
docker compose version
docker run --rm hello-world
```

- `wsl --version` показывает версию WSL.
- `docker version` показывает сведения о клиенте и движке Docker. Если есть только секция `Client` и ошибка подключения, дождись запуска Docker Desktop.
- `docker compose version` проверяет наличие Compose.
- `docker run --rm hello-world` запускает тестовый контейнер и удаляет его после завершения.

Если хочешь открывать Docker только по необходимости, оставь выключенной настройку **Start Docker Desktop when you sign in to your computer**. Для полного выхода выбери **Quit Docker Desktop** в меню значка Docker рядом с часами.

## 2. Проверь файлы проекта

```powershell
Set-Location C:\PROJECTS\blog-site-next.js
Get-ChildItem -Force -Name
```

Файлы должны лежать рядом с `package.json` и `package-lock.json`. Проверь, что редактор не добавил расширение `.txt`.

| Файл                           | Для чего нужен                                                                                                                                                       |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Dockerfile](Dockerfile)       | Собирает образ блога из Linux-образа Node.js 24. Команды `RUN npm ci` и `RUN npm run build` выполняются при сборке, а `CMD` запускает Next.js при старте контейнера. |
| [.dockerignore](.dockerignore) | Исключает локальные зависимости, результаты сборки и файлы окружения из контекста Docker.                                                                            |
| `.env.docker`                  | Хранит пароль PostgreSQL для запуска через Compose. Файл исключён из Git.                                                                                            |
| [compose.yaml](compose.yaml)   | Описывает приложение, отдельный контейнер PostgreSQL, подключение между ними и том для данных.                                                                       |

### Заполни `.dockerignore` перед сборкой

Вставь в файл следующие строки. Правило `.env*` исключает из контекста сборки и обычный `.env`, и `.env.docker`. Compose прочитает `.env.docker` с диска при выполнении команды с флагом `--env-file`.

```dockerignore
node_modules
.next
out
coverage
.git
.agents
.env*
*.pem
*.tsbuildinfo
npm-debug.log*
```

### Укажи пароль в `.env.docker`

```dotenv
POSTGRES_PASSWORD=replace_with_your_random_password
```

Замени пример длинным случайным паролем из букв и цифр. Такой пароль можно подставить в адрес подключения без URL-кодирования. Если в твоём обычном `.env` указан адрес вида `postgresql://postgres:пароль@localhost:5432/имя_базы`, первое `postgres` после `://` — это имя пользователя. Для контейнера Compose создаёт своего пользователя `blog` и базу `blog`. Текущий `.env` можно оставить как есть.

Compose берёт один и тот же пароль из `.env.docker` для двух настроек:

- `POSTGRES_PASSWORD` задаёт пароль пользователя `blog` при первом запуске PostgreSQL на пустом томе.
- `DATABASE_URL` передаёт этот пароль приложению, чтобы оно подключилось к базе по адресу `db:5432`. Имя `db` доступно внутри сети Compose.

Если база уже создана, сохрани её первоначальный пароль в `.env.docker`. Изменение файла само по себе пароль существующего пользователя не меняет.

## 3. Собери и запусти проект

Оставь Docker Desktop запущенным. Выполняй команды из корня проекта по очереди. Если команда завершилась ошибкой, сначала разберись с ней.

### Проверь конфигурацию

```powershell
docker compose --env-file .env.docker config --quiet
```

При успехе обычно нет вывода. Флаг `--quiet` позволяет проверить конфигурацию без вывода строки подключения с паролем.

### Собери образ приложения

```powershell
docker compose --env-file .env.docker build app
```

Docker установит зависимости из `package-lock.json` и соберёт Next.js. Проект использует `next/font/google`, поэтому при сборке нужен сетевой доступ к Google Fonts.

### Запусти PostgreSQL

```powershell
docker compose --env-file .env.docker up -d --wait db
```

Флаг `-d` запускает контейнер в фоне, а `--wait` ждёт готовности базы к подключениям. Новая база будет пустой. Посты и учётные записи из уже существующей базы Windows автоматически в неё не переносятся.

### Примени миграции Prisma

```powershell
docker compose --env-file .env.docker run --rm app npx --no-install prisma db migrate --to '@contract' --no-advance-ref
```

Compose запускает одноразовый контейнер из образа блога и выполняет в нём команду Prisma 8. Миграции создают таблицы в запущенной базе. Флаг `--rm` удаляет одноразовый контейнер после завершения, а `--no-advance-ref` сохраняет ссылку миграций в репозитории без изменений.

### Запусти приложение

```powershell
docker compose --env-file .env.docker up -d app
docker compose --env-file .env.docker ps
```

В списке должны быть сервисы `app` и `db`. Открой [http://localhost:3000](http://localhost:3000). Для проверки работы с базой зарегистрируйся и создай пост.

Если порт занят, останови локальный `npm run dev` или измени проброс в `compose.yaml` на `"127.0.0.1:3001:3000"` и открой [http://localhost:3001](http://localhost:3001). Изменится порт, который использует браузер Windows. Внутри контейнера Next.js продолжит слушать порт `3000`.

## 4. Управляй запущенным проектом

| Действие                               | Команда в PowerShell                                      |
| -------------------------------------- | --------------------------------------------------------- |
| Запустить блог и базу снова            | `docker compose --env-file .env.docker up -d`             |
| Посмотреть состояние                   | `docker compose --env-file .env.docker ps`                |
| Смотреть логи блога                    | `docker compose --env-file .env.docker logs -f app`       |
| Посмотреть логи базы                   | `docker compose --env-file .env.docker logs db`           |
| Пересобрать блог после изменения кода  | `docker compose --env-file .env.docker up -d --build app` |
| Остановить проект с сохранением данных | `docker compose --env-file .env.docker down`              |

При просмотре логов `Ctrl+C` завершает просмотр. Если в проекте появились новые миграции, повтори команды сборки, миграции и запуска из шага 3. Данные базы хранятся в томе `postgres_data`. Команда `down -v` удаляет этот том вместе с постами и учётными записями.

## 5. Выход из docker

Если выбрать Quit Docker Desktop через значок Docker рядом с часами, движок Docker и его контейнеры остановятся. Просто закрыть окно крестиком недостаточно.

После выхода из Docker можешь проверить в PowerShell, остались ли запущенные среды:

```powershell
wsl --list --running
```

Если vmmemWSL всё ещё занимает память и ты сейчас не работаешь ни в одной среде WSL, выполни wsl --shutdown. Эта команда сразу остановит все запущенные среды WSL и их виртуальную машину.
