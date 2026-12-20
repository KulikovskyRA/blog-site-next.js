# PostgreSQL и Prisma для блога на Next.js

Инструкция рассчитана на существующий проект Next.js с App Router, Windows, PowerShell, локальный PostgreSQL 18.x и Prisma ORM 8. В проекте страница публикаций находится в `app/posts/page.tsx`.

PostgreSQL хранит данные. Prisma ORM даёт серверному коду Next.js доступ к базе. Prisma Studio открывает те же таблицы в браузере.

## 1. Установите PostgreSQL

1. Скачайте последнюю сборку PostgreSQL **18.x** со [страницы загрузки для Windows](https://www.postgresql.org/download/windows/). Выберите интерактивный установщик EDB.
2. Оставьте компоненты **PostgreSQL Server** и **Command Line Tools**. **pgAdmin 4** можно установить для управления базой через графический интерфейс. Stack Builder для этих шагов не требуется.
3. Придумайте и сохраните пароль администратора `postgres`.
4. Оставьте порт `5432`, если он свободен. Если установили другой порт, используйте его в SQL Shell и в `DATABASE_URL`.

Установщик запускает PostgreSQL как службу Windows. SQL Shell и pgAdmin можно закрывать после работы.

## 2. Создайте пользователя и базу

В меню **Пуск** найдите **SQL Shell (psql)**. Для первоначальной настройки войдите под администратором.

| Приглашение                    | Что ввести                   |
| ------------------------------ | ---------------------------- |
| `Server [localhost]:`          | Enter                        |
| `Database [postgres]:`         | Enter                        |
| `Port [5432]:`                 | Enter, если порт стандартный |
| `Username [postgres]:`         | Enter                        |
| Пароль пользователя `postgres` | Пароль из установщика        |

При вводе пароля символы скрыты. После входа появится `postgres=#`. Вводите только команды из блоков кода, без самого приглашения.

Создайте роль приложения:

```sql
CREATE ROLE blog_user WITH LOGIN;
или
CREATE ROLE blog_user WITH LOGIN PASSWORD 'REPLACE_WITH_YOUR_PASSWORD';
```

Если роль уже существует, переходите к установке пароля. Это также исправит ситуацию, когда роль была создана с буквальным паролем-заглушкой из старого примера.

```text
\password blog_user
```

Введите новый пароль дважды. Затем создайте базу:

```sql
CREATE DATABASE blog OWNER blog_user;
```

Успех обозначается сообщением `CREATE DATABASE`. Если база уже создана и принадлежит `blog_user`, переходите дальше. Команда `\q` закрывает SQL Shell.

## 3. Добавьте Prisma ORM 8 в проект

Откройте **PowerShell** в папке блога, где лежит `package.json`. Проверьте Node.js. Для этой инструкции подходит Node.js 24.11 или новее в ветке 24 LTS. [Требования Prisma](https://www.prisma.io/docs/orm/supported-versions)

```powershell
node -v
npx prisma@latest orm init --yes --target postgres --authoring psl --write-env
```

Команда устанавливает зависимости в существующий Next.js-проект. `--target postgres` выбирает PostgreSQL, `--authoring psl` выбирает формат `.prisma`, а `--write-env` создаёт `.env`, если его ещё нет. Глобальная установка не нужна. Если этот шаг уже успешно выполнен, переходите к настройке подключения. [Гайд Prisma для существующего приложения](https://www.prisma.io/docs/prisma-orm/quickstart/existing-app/postgresql)

Откройте **`.env` в корне проекта** и задайте:

```dotenv
DATABASE_URL="postgresql://blog_user:YOUR_PASSWORD@localhost:5432/blog"
```

Замените `YOUR_PASSWORD` на пароль роли `blog_user`. Специальные символы пароля в URL нужно закодировать. Например, `@` становится `%40`, а `#` — `%23`. В SQL Shell используется исходный пароль. Храните `.env` вне Git, а `DATABASE_URL` используйте только на сервере. [Формат строки подключения](https://www.prisma.io/docs/orm/reference/connection-urls)

## 4. Опишите модель и создайте таблицу

Сохраните в `src/prisma/contract.prisma` модель, которую использует блог:

```prisma
// use prisma-8

model Post {
  id    Int     @id @default(autoincrement())
  title String
  body  String?
}
```

Сохраните первую строку `// use prisma-8`. В PowerShell из корня проекта выполните:

```powershell
npx prisma contract emit
npx prisma db init
```

`contract emit` обновляет файлы контракта и типы, которые импортирует `src/prisma/db.ts`. `db init` создаёт таблицу `Post` в **пустой** базе из `DATABASE_URL`. Если ваша таблица уже создана, проверьте её в следующем шаге. Для изменения существующей структуры используйте миграцию.

## 5. Добавьте тестовый пост и проверьте сайт

### Войдите в базу под пользователем приложения

Если PowerShell пишет, что `psql` не найден, откройте **Пуск → SQL Shell (psql)**. Это отдельное окно, которое запускает установленный клиент PostgreSQL. В новом окне заполните приглашения так:

| Приглашение                     | Что ввести                               |
| ------------------------------- | ---------------------------------------- |
| `Server [localhost]:`           | Нажмите Enter                            |
| `Database [postgres]:`          | Введите `blog` и нажмите Enter           |
| `Port [5432]:`                  | Нажмите Enter или введите свой порт      |
| `Username [postgres]:`          | Введите `blog_user` и нажмите Enter      |
| Пароль пользователя `blog_user` | Введите пароль из шага 2 и нажмите Enter |

Если уже видите `postgres=#`, переключитесь на нужную базу прямо в этом окне. Команда выполняется в SQL Shell, без точки с запятой.

```text
\connect blog blog_user
```

Если появится запрос пароля, введите исходный пароль `blog_user`. После подключения приглашение обычно выглядит как `blog=>`. Проверить базу и роль можно запросом:

```sql
SELECT current_database(), current_user;
```

Ожидаемый результат — `blog | blog_user`. Если видите `postgres | postgres`, сначала выполните переключение выше. Предупреждение о кодовой странице относится к отображению символов. Для тестовой записи ниже используется английский текст.

### Вставьте запись

В SQL Shell можно сначала выполнить `\d "Post"`, чтобы проверить столбцы. Для текущей модели это `id`, `title` и `body`. Если видите старые столбцы `slug` или `content`, проверьте, что подключились к нужной базе, и примените миграцию для изменения схемы.

Скопируйте весь блок. Это **одна SQL-команда на трёх строках**. В конце первых двух строк слеши не нужны. Если вводите построчно, приглашение `blog->` означает, что SQL Shell ждёт продолжения. Команда выполняется после точки с запятой и Enter.

```sql
INSERT INTO "Post" ("title", "body")
VALUES ('First post', 'This post is stored in PostgreSQL.')
RETURNING "id", "title", "body";
```

В ответе появится добавленная строка с новым `id`. Поле `body` необязательно, а `id` назначается автоматически. Повторный запуск этой вставки создаст ещё одну запись.

### Прочитайте запись на странице Next.js

В серверном файле `app/posts/page.tsx` используйте следующий импорт и запрос. Если страница уже оформлена, перенесите запрос в неё и выводите `post.body`.

```tsx
import { db } from "../../src/prisma/db";

export const dynamic = "force-dynamic";

export default async function PostsPage() {
  const posts = await db.orm.public.Post.all();

  return (
    <main>
      <h1>Публикации</h1>
      {posts.map((post) => (
        <article key={post.id}>
          <h2>{post.title}</h2>
          {post.body && <p>{post.body}</p>}
        </article>
      ))}
    </main>
  );
}
```

Если страница находится в `src/app/posts/page.tsx`, замените путь импорта на `../../prisma/db`. Для импорта используйте имя `db`, которое экспортирует сгенерированный файл. Если редактор указывает на отсутствующие файлы контракта, запустите `npx prisma contract emit` из корня проекта. Если для интерфейса нужен `"use client"`, оставьте запрос в серверной странице и передайте данные клиентскому компоненту. [Чтение данных в Prisma 8](https://www.prisma.io/docs/orm/fundamentals/reading-data)

Запустите в корне проекта:

```powershell
npm run dev
```

Откройте [http://localhost:3000/posts](http://localhost:3000/posts). Если видите **First post**, страница прочитала запись из PostgreSQL через Prisma.

## 6. Запустите Prisma Studio

Prisma Studio показывает таблицы в браузере. В текущей связке Studio поставляется с CLI Prisma 7, а приложение использует Prisma ORM 8. Если запустить Studio там, где CLI обнаружит конфиг проекта, возможна ошибка `Failed to parse syntax of config file`. Запускайте её из временной папки Windows. [Инструкция Prisma Studio для ORM 8](https://www.prisma.io/docs/studio/getting-started)

1. Откройте отдельную вкладку **PowerShell**, не SQL Shell.
2. Перейдите во временную папку и проверьте путь:

   ```powershell
   Set-Location -LiteralPath $env:TEMP
   Get-Location
   ```

3. Скопируйте значение `DATABASE_URL` из файла `.env` блога без внешних кавычек и подставьте его в команду. Studio из временной папки не читает `.env` проекта.

   ```powershell
   npx prisma@7.10.1 studio --url 'postgresql://blog_user:YOUR_PASSWORD@localhost:5432/blog'
   ```

   Если `npx` предлагает загрузить пакет, ответьте `y`. Эта команда запускает Studio отдельно от зависимостей блога. Ошибка разбора конфига не требует правки `prisma.config.ts`.

4. Откройте адрес из терминала, обычно [http://localhost:5555](http://localhost:5555).
5. Выберите схему **public**, затем таблицу **Post**. Чтобы добавить запись, нажмите **Insert row**, заполните `title` и при желании `body`, затем сохраните. Оставьте `id` для автоназначения.
6. Чтобы остановить Studio, нажмите **Ctrl+C** в её терминале.

## Когда нужно изменить модель

После изменения `src/prisma/contract.prisma` выполните из корня проекта:

```powershell
npx prisma contract emit (Команда обновит contract.json и contract.d.ts)
npx prisma migration plan --name update_post (Prisma создаст файлы миграции и снимок нового контракта.)
(npx prisma migration check и npx prisma db migrate --show для проверки)
npx prisma db migrate
```

Перед применением просмотрите предложенные изменения, особенно если они удаляют столбцы с данными. Храните файлы миграций в Git. [Миграции Prisma 8](https://www.prisma.io/docs/orm/migrations/generating-a-migration)

Открытие проекта:

1. Запустите сайт
   Откройте PowerShell в папке блога и выполните:

   ```
   cd 'C:\PROJECTS\blog-site-next.js'
   npm run dev
   ```

   Откройте http://localhost:3000/posts. PostgreSQL обычно уже работает как служба Windows. Если сайт сообщает, что база недоступна, откройте Пуск → Службы и проверьте, запущена ли служба PostgreSQL. Записи, которые вы уже добавили, хранятся в базе между запусками.

2. Если нужна Prisma Studio, откройте вторую вкладку PowerShell
   Оставьте npm run dev работать в первой вкладке. Во второй выполните:

   ```
   Set-Location -LiteralPath $env:TEMP
   npx prisma@7.10.1 studio --url 'postgresql://blog_user:YOUR_PASSWORD@localhost:5432/blog' //!_ИЛИ_//!  npx prisma@7.10.1 studio --url 'postgresql://blog_user:postgres@localhost:5432/blog' --browser none
   ```
