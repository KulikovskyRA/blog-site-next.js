<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## Правила проекта

Общайся и веди документацию на русском, идентификаторы кода не переводить. Комментарии в коде пиши кратко и на русском. Сохраняй исходное написание идентификаторов и названий API.

### Начало работы

Для планирования, продолжения задач, ревью, коммитов и архивирования открой [порядок работы](agent-workflow/INSTRUCTIONS.md) и выбери инструкцию по текущему запросу.

1. Проверь корень репозитория, текущую ветку и `git status`. Сохраняй чужие изменения.
2. Перед созданием локальных материалов задачи проверь, что каталог `.agents/` исключён из Git командой `git check-ignore -v --no-index .agents/.ignore-check`. В корневом `.gitignore` локальные материалы исключены правилом `/.agents/*`, а `.agents/skills/` доступен для общих навыков проекта. Если материалы уже отслеживаются, сообщи об этом.
3. Храни постановки, планы, контекст и отчёты вместе с материалами соответствующей задачи в `.agents/`, а исходные требования — в `.agents/documentation/`. Временные файлы размещай в `.agents/temp/<ID-задачи-или-сессии>/`. Сохраняй существующие материалы и не добавляй их в Git принудительно. В документах фиксируй сведения, необходимые для работы и проверки. На общие правила ссылайся, чтобы не дублировать их.

### Архитектура и интерфейс

- Соблюдай Feature-Sliced Design (FSD) без слоя `pages`. Для маршрутов, лейаутов и файлов состояний используй каталог `app/` Next.js App Router. Код слайсов размещай в `app-components/` по слоям проекта, как существующие `widgets`. Используй `features`, `entities` и `shared` по мере необходимости.
- Соблюдай направление зависимостей между слоями. Импортируй код слайса извне через его публичный `index.ts`. Внутри слайса используй прямые относительные импорты. Избегай циклических зависимостей через файлы реэкспорта.
- Новые компоненты и хуки размещай в отдельных каталогах с публичным `index.ts` из реэкспортов. Держи реализацию и связанные типы, стили и тесты рядом. Выделяй сегменты `ui`, `model`, `api` и `lib` по ответственности.
- Переиспользуй существующие компоненты и вспомогательные функции. Проверяй контракты и экспорты по коду и установленным версиям. Применяй правила в пределах текущей задачи и сохраняй существующую архитектуру в остальной части проекта.
- Для интерфейса используй Tailwind CSS. Переиспользуй существующие классы и токены темы, а общие стили и определения темы размещай в `app/globals.css`.

### Проверки и окружение

- Запускай существующие проверки, относящиеся к задаче. Новые модульные тесты добавляй по явному запросу. Сообщай, какие проверки не удалось выполнить и почему.
- Используй `npm run lint` для линтинга, `npm run dev` для локальной разработки, `npm run build` для сборки и `npm run start` для запуска собранного приложения. Для исправлений ESLint в конкретном файле используй `npx eslint --fix <путь-к-файлу>`.
- Используй `.env.example` как образец переменных окружения. Храни локальные значения и секреты вне Git и сохраняй пользовательские изменения в файлах окружения.
- Пиши инструкции и примеры с учётом macOS, Windows и Linux. Для команд, зависящих от платформы, указывай подходящие варианты.

### Ветки и коммиты

- Создавай ветку, выполняй коммит и отправляй изменения только по поручению. Для новой ветки используй `feature/<short_description>` или `bugfix/<short_description>`, добавляя идентификатор задачи, если он известен. Описание пиши на английском в `snake_case`. Проверь доступность имени и `git check-ref-format --branch`. Если база не задана, используй текущий `HEAD` и сообщи об этом.
- Создавай ветку командой `git switch --no-track -c <branch> <base>`. Настраивай upstream только на одноимённую удалённую ветку. Если её ещё нет, upstream можно настроить при первом разрешённом push.
- После создания ветки и перед коммитом или push проверяй `git branch -vv` и `git rev-parse --abbrev-ref --symbolic-full-name "@{upstream}"`. При несовпадении имён остановись и сообщи об этом. При первом разрешённом push используй `git push --set-upstream origin HEAD:refs/heads/<branch>` и затем проверь upstream.
- Предлагай сообщения коммитов в формате `<type>: <short English description>`. Добавляй идентификатор задачи после двоеточия, если он известен.

### Личные заметки владельца

Каталог `00-personal-docs/` предназначен для владельца проекта.
При обычной работе исключай его из поиска и сбора контекста.
Открывай файлы из него только по прямой просьбе пользователя.
