#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-var-requires, no-console -- Автономный CommonJS CLI. */
const fs = require("node:fs");
const path = require("node:path");

const projectRoot = path.resolve(__dirname, "../..");
const scopes = {
  bugfix: ".agents/bugfix",
  features: ".agents/features",
};
const usage = `Использование: node agent-workflow/scripts/archive-tasks.cjs [--days N] [--scope all|bugfix|features] [--apply]

Без --apply выполняется только предпросмотр. По умолчанию: 3 суток, scope all.
Архив создаётся внутри каждого источника в archive/.
Постановка features/<ID>.MD и каталог features/<ID>/ переносятся вместе.
Возраст определяется последним mtime всех файлов комплекта, не статусом задачи.
Пустые комплекты, символические ссылки и конфликты имён пропускаются.
Отсутствующие источники пропускаются. Содержимое документов не изменяется.`;

function statIfExists(filename) {
  try {
    return fs.lstatSync(filename);
  } catch (error) {
    if (error.code === "ENOENT") {
      return null;
    }
    throw error;
  }
}

function assertDirectory(directory) {
  const stat = statIfExists(directory);
  if (stat && (!stat.isDirectory() || stat.isSymbolicLink())) {
    throw new Error(`Ожидалась обычная папка: ${directory}`);
  }
}

function validateDirectories(root) {
  // Проверяем также родителей, чтобы источник не перенаправлялся через ссылку.
  for (const directory of [
    path.dirname(root),
    root,
    path.join(root, "archive"),
  ]) {
    assertDirectory(directory);
  }
}

function inspect(filename) {
  const stat = fs.lstatSync(filename);
  if (stat.isSymbolicLink()) {
    return { latest: -Infinity, unsupported: true };
  }
  if (stat.isFile()) {
    return { latest: stat.mtimeMs, unsupported: false };
  }
  if (!stat.isDirectory()) {
    return { latest: -Infinity, unsupported: true };
  }
  let latest = -Infinity;
  let unsupported = false;
  for (const name of fs.readdirSync(filename)) {
    const nested = inspect(path.join(filename, name));
    latest = Math.max(latest, nested.latest);
    unsupported ||= nested.unsupported;
  }
  return { latest, unsupported };
}

function parseArgs(args) {
  let days = 3;
  let scope = "all";
  let apply = false;
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === "--apply") {
      apply = true;
    } else if (arg === "--days") {
      const value = args[++index];
      if (
        !/^[1-9]\d*$/.test(value || "") ||
        !Number.isSafeInteger(Number(value))
      ) {
        throw new Error("--days требует положительное безопасное целое число.");
      }
      days = Number(value);
    } else if (arg === "--scope") {
      scope = args[++index];
      if (
        scope !== "all" &&
        !Object.prototype.hasOwnProperty.call(scopes, scope)
      ) {
        throw new Error("--scope: допустимы all, bugfix, features.");
      }
    } else {
      throw new Error(`Неизвестный аргумент: ${arg}`);
    }
  }
  return { days, scope, apply };
}

function collectGroups(root, scope) {
  const groups = new Map();
  for (const name of fs.readdirSync(root).sort()) {
    if (name === "archive") {
      continue;
    }
    const stat = fs.lstatSync(path.join(root, name));
    let key = name;
    if (scope === "features" && /\.md$/i.test(name)) {
      key = name.slice(0, -3);
    } else if (!stat.isDirectory() && !stat.isSymbolicLink()) {
      continue;
    }
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key).push(name);
  }
  return [...groups].map(([name, members]) => ({ name, members }));
}

function evaluate(root, group, cutoff) {
  let latest = -Infinity;
  for (const member of group.members) {
    const source = path.join(root, member);
    if (!statIfExists(source)) {
      return { reason: "состав комплекта изменился" };
    }
    const info = inspect(source);
    if (info.unsupported) {
      return { reason: "содержит ссылки или специальные файлы" };
    }
    latest = Math.max(latest, info.latest);
    if (statIfExists(path.join(root, "archive", member))) {
      return { reason: "имя уже существует в архиве" };
    }
  }
  if (latest === -Infinity) {
    return { reason: "нет файлов" };
  }
  if (latest >= cutoff) {
    return { reason: "есть свежие файлы" };
  }
  return { latest };
}

function moveGroup(root, group) {
  const archive = path.join(root, "archive");
  fs.mkdirSync(archive, { recursive: true });
  const moved = [];
  try {
    for (const member of group.members) {
      const source = path.join(root, member);
      const destination = path.join(archive, member);
      if (statIfExists(destination)) {
        throw new Error(`Конфликт назначения: ${destination}`);
      }
      fs.renameSync(source, destination);
      moved.push(member);
    }
  } catch (error) {
    // При ошибке второго переноса возвращаем уже перенесённую часть комплекта.
    for (const member of moved.reverse()) {
      const source = path.join(root, member);
      if (statIfExists(source)) {
        throw new Error(
          `Не удалось вернуть ${member}: исходное имя занято. Причина: ${error.message}`
        );
      }
      fs.renameSync(path.join(archive, member), source);
    }
    throw error;
  }
}

function main() {
  const args = process.argv.slice(2);
  if (args.length === 1 && args[0] === "--help") {
    console.log(usage);
    return;
  }
  const { days, scope, apply } = parseArgs(args);
  const cutoff = Date.now() - days * 86400000;
  if (!Number.isFinite(new Date(cutoff).getTime())) {
    throw new Error("Слишком большое значение --days.");
  }
  const candidates = [];
  const selectedScopes = scope === "all" ? Object.keys(scopes) : [scope];
  // Сначала проверяем все источники, затем начинаем переносы.
  for (const selected of selectedScopes) {
    const root = path.join(projectRoot, scopes[selected]);
    validateDirectories(root);
    if (!statIfExists(root)) {
      console.log(`Пропущен источник: ${scopes[selected]} (отсутствует)`);
      continue;
    }
    for (const group of collectGroups(root, selected)) {
      const info = evaluate(root, group, cutoff);
      const label = `${scopes[selected]}/${group.name}`;
      if (info.reason) {
        console.log(`Пропущена: ${label}: ${info.reason}`);
      } else {
        candidates.push({ root, group, label, latest: info.latest, selected });
      }
    }
  }
  console.log(`Режим: ${apply ? "перенос" : "предпросмотр"}`);
  console.log(
    `Последнее изменение строго раньше: ${new Date(cutoff).toISOString()}`
  );
  let moved = 0;
  for (const candidate of candidates) {
    const { root, group, label, selected } = candidate;
    if (apply) {
      validateDirectories(root);
      const current = collectGroups(root, selected).find(
        (item) => item.name === group.name
      );
      if (
        !current ||
        JSON.stringify(current.members) !== JSON.stringify(group.members)
      ) {
        console.log(`Пропущена: ${label}: состав комплекта изменился`);
        continue;
      }
      const info = evaluate(root, group, cutoff);
      if (info.reason) {
        console.log(`Пропущена: ${label}: ${info.reason}`);
        continue;
      }
      moveGroup(root, group);
      moved += 1;
    }
    console.log(
      `${apply ? "Перенесён" : "К переносу"}: ${label} [${group.members.join(
        ", "
      )}] (${new Date(candidate.latest).toISOString()})`
    );
  }
  console.log(
    apply
      ? `Перенесено комплектов: ${moved}`
      : `Кандидатов: ${candidates.length}`
  );
  if (!apply) {
    console.log("Для переноса повторите команду с --apply.");
  }
}

try {
  main();
} catch (error) {
  console.error(
    `Ошибка: ${error.message}. Часть предыдущих комплектов могла быть перенесена.`
  );
  process.exitCode = 1;
}
