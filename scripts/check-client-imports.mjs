#!/usr/bin/env node
// Verifica que ficheiros de servidor não importam *valores* (constantes, funções utilitárias)
// de módulos "use client". No servidor, esses imports são referências de cliente (proxies),
// não os valores reais — ex.: `nome.slice(0, LIMITE)` devolve "" sem qualquer erro.
//
// Permitido: componentes (PascalCase, ex.: `SeedEditor`) e imports só de tipos.
// Uso: node scripts/check-client-imports.mjs   (sai com código 1 se encontrar problemas)

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = join(root, "src");
const EXTENSIONS = [".ts", ".tsx", ".js", ".jsx", ".mjs"];

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (EXTENSIONS.some((ext) => full.endsWith(ext)) && !full.endsWith(".d.ts")) out.push(full);
  }
  return out;
}

const directiveCache = new Map();
/** True se o ficheiro começa pela diretiva "use client" (depois de comentários). */
function isClientModule(file) {
  if (directiveCache.has(file)) return directiveCache.get(file);
  const text = readFileSync(file, "utf8")
    .replace(/^﻿/, "")
    .replace(/^(?:\s|\/\/[^\n]*\n|\/\*[\s\S]*?\*\/)*/, "");
  const result = /^["']use client["']/.test(text);
  directiveCache.set(file, result);
  return result;
}

function resolveImport(fromFile, spec) {
  let base;
  if (spec.startsWith("@/")) base = join(srcDir, spec.slice(2));
  else if (spec.startsWith(".")) base = resolve(dirname(fromFile), spec);
  else return null;
  const candidates = [base, ...EXTENSIONS.map((e) => base + e), ...EXTENSIONS.map((e) => join(base, "index" + e))];
  return candidates.find((c) => existsSync(c) && statSync(c).isFile()) ?? null;
}

/** Componentes React (PascalCase com minúsculas) podem ser importados por Server Components. */
const isComponentName = (name) => /^[A-Z]/.test(name) && /[a-z]/.test(name) && !name.includes("_");

const IMPORT_RE = /^\s*import\s+(type\s+)?([\s\S]*?)\s+from\s+["']([^"']+)["']/gm;

const problems = [];
for (const file of walk(srcDir)) {
  if (isClientModule(file)) continue;
  const text = readFileSync(file, "utf8");
  for (const match of text.matchAll(IMPORT_RE)) {
    const [, typeOnly, clause, spec] = match;
    if (typeOnly) continue;
    const target = resolveImport(file, spec);
    if (!target || !isClientModule(target)) continue;

    const names = [];
    const braces = /\{([\s\S]*)\}/.exec(clause);
    if (braces) {
      for (const raw of braces[1].split(",")) {
        const part = raw.trim();
        if (!part || part.startsWith("type ")) continue;
        names.push(part.split(/\s+as\s+/).pop().trim());
      }
    }
    const outside = clause.replace(/\{[\s\S]*\}/, "").replace(/,/g, " ").trim();
    if (outside.startsWith("*")) names.push(outside);
    else if (outside) names.push(outside);

    for (const name of names) {
      if (isComponentName(name)) continue;
      problems.push(`${relative(root, file)}: "${name}" vem de ${spec} ("use client")`);
    }
  }
}

if (problems.length > 0) {
  console.error("Imports de valores de módulos \"use client\" em ficheiros de servidor:");
  for (const p of problems) console.error(`  - ${p}`);
  console.error("Move estes valores para um módulo partilhado (ex.: src/lib/…) e importa-os de lá.");
  process.exit(1);
}
console.log("OK: nenhum ficheiro de servidor importa valores de módulos \"use client\".");
