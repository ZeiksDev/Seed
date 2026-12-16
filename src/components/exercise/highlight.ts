// Realce de sintaxe leve, 100% local e só visual (nunca interpreta nem executa código).
// Suficiente para excertos curtos de Luau, JavaScript e Python; HTML/CSS/texto ficam simples.

/**
 * Marcador de lacuna — igual a BLANK_TOKEN de `@/lib/exercises/schema` (repetido aqui para não levar
 * o zod para o browser; o teste de tipo em ./lesson-view.ts garante que não divergem).
 */
export const BLANK_TOKEN = "___";

export type TokenKind = "plain" | "keyword" | "string" | "comment" | "number" | "builtin" | "function" | "tag" | "attr" | "punct";
export type Token = { kind: TokenKind; text: string };

type LanguageSpec = {
  keywords: Set<string>;
  builtins: Set<string>;
  lineComment: string | null;
  blockComment?: [string, string];
};

const words = (s: string) => new Set(s.split(/\s+/).filter(Boolean));

const LANGUAGES: Record<string, LanguageSpec> = {
  luau: {
    keywords: words(
      "and break continue do else elseif end false for function if in local nil not or repeat return then true until while type export",
    ),
    builtins: words(
      "game workspace script print warn error typeof type pairs ipairs next tostring tonumber math string table task wait Instance Vector3 Vector2 CFrame Color3 UDim2 UDim Enum Players RunService ReplicatedStorage ServerScriptService ServerStorage StarterGui StarterPlayer UserInputService TweenService self require pcall setmetatable getmetatable os",
    ),
    lineComment: "--",
    blockComment: ["--[[", "]]"],
  },
  javascript: {
    keywords: words(
      "async await break case catch class const continue default delete do else export extends false finally for from function if import in instanceof let new null of return switch this throw true try typeof undefined var void while yield",
    ),
    builtins: words("console document window Math JSON Array Object String Number Promise setTimeout parseInt parseFloat Date Map Set"),
    lineComment: "//",
    blockComment: ["/*", "*/"],
  },
  python: {
    keywords: words(
      "and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield",
    ),
    builtins: words("print len range input int str float list dict set tuple sum min max abs sorted enumerate zip open type isinstance self"),
    lineComment: "#",
  },
  css: { keywords: words(""), builtins: words(""), lineComment: null, blockComment: ["/*", "*/"] },
  html: { keywords: words(""), builtins: words(""), lineComment: null, blockComment: ["<!--", "-->"] },
};

const IDENT = /^[A-Za-z_][A-Za-z0-9_]*/;
const NUMBER = /^(?:0x[0-9a-fA-F]+|\d+(?:\.\d+)?(?:e[+-]?\d+)?)/;
const PUNCT = /^[()[\]{}.,;:=+\-*/<>~%^#&|!?]+/;

function pushToken(out: Token[], kind: TokenKind, text: string) {
  if (!text) return;
  const last = out[out.length - 1];
  if (last && last.kind === kind) last.text += text;
  else out.push({ kind, text });
}

function tokenizeHtmlLine(line: string): Token[] {
  const out: Token[] = [];
  const re = /(<!--.*?-->)|(<\/?[A-Za-z][\w-]*)|(\s[\w-]+)(?==)|("[^"]*"|'[^']*')|(\/?>)/g;
  let last = 0;
  for (const m of line.matchAll(re)) {
    const i = m.index ?? 0;
    pushToken(out, "plain", line.slice(last, i));
    if (m[1]) pushToken(out, "comment", m[1]);
    else if (m[2]) pushToken(out, "tag", m[2]);
    else if (m[3]) pushToken(out, "attr", m[3]);
    else if (m[4]) pushToken(out, "string", m[4]);
    else if (m[5]) pushToken(out, "tag", m[5]);
    last = i + m[0].length;
  }
  pushToken(out, "plain", line.slice(last));
  return out;
}

function tokenizeCssLine(line: string): Token[] {
  const out: Token[] = [];
  const re = /(\/\*.*?\*\/)|([\w-]+)(?=\s*:)|("[^"]*"|'[^']*')|(#[0-9a-fA-F]{3,8}\b|\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|s|ms)?)/g;
  let last = 0;
  for (const m of line.matchAll(re)) {
    const i = m.index ?? 0;
    pushToken(out, "plain", line.slice(last, i));
    if (m[1]) pushToken(out, "comment", m[1]);
    else if (m[2]) pushToken(out, "attr", m[2]);
    else if (m[3]) pushToken(out, "string", m[3]);
    else if (m[4]) pushToken(out, "number", m[4]);
    last = i + m[0].length;
  }
  pushToken(out, "plain", line.slice(last));
  return out;
}

/**
 * Divide o código em linhas de tokens. Estado de comentário de bloco é levado de linha para linha.
 * Linguagens desconhecidas (ou "text") devolvem texto simples.
 */
export function highlightLines(code: string, language: string | null | undefined): Token[][] {
  const lines = code.replace(/\r\n?/g, "\n").split("\n");
  const lang = language ?? "text";
  if (lang === "html") return lines.map(tokenizeHtmlLine);
  if (lang === "css") return lines.map(tokenizeCssLine);
  const spec = LANGUAGES[lang];
  if (!spec) return lines.map((line) => (line ? [{ kind: "plain" as const, text: line }] : []));

  let inBlock = false;
  return lines.map((line) => {
    const out: Token[] = [];
    let i = 0;
    while (i < line.length) {
      const rest = line.slice(i);
      if (inBlock && spec.blockComment) {
        const end = rest.indexOf(spec.blockComment[1]);
        if (end === -1) {
          pushToken(out, "comment", rest);
          i = line.length;
        } else {
          pushToken(out, "comment", rest.slice(0, end + spec.blockComment[1].length));
          i += end + spec.blockComment[1].length;
          inBlock = false;
        }
        continue;
      }
      if (spec.blockComment && rest.startsWith(spec.blockComment[0])) {
        inBlock = true;
        pushToken(out, "comment", spec.blockComment[0]);
        i += spec.blockComment[0].length;
        continue;
      }
      if (spec.lineComment && rest.startsWith(spec.lineComment)) {
        pushToken(out, "comment", rest);
        break;
      }
      const ch = rest[0]!;
      if (ch === '"' || ch === "'" || ch === "`") {
        let j = 1;
        while (j < rest.length && rest[j] !== ch) j += rest[j] === "\\" ? 2 : 1;
        pushToken(out, "string", rest.slice(0, j + 1));
        i += j + 1;
        continue;
      }
      const num = NUMBER.exec(rest);
      if (num && !/[A-Za-z_]/.test(line[i - 1] ?? "")) {
        pushToken(out, "number", num[0]);
        i += num[0].length;
        continue;
      }
      const ident = IDENT.exec(rest);
      if (ident) {
        const word = ident[0];
        const after = rest.slice(word.length).trimStart();
        const prevChar = line.slice(0, i).trimEnd().slice(-1);
        let kind: TokenKind = "plain";
        if (spec.keywords.has(word)) kind = "keyword";
        else if (spec.builtins.has(word) && prevChar !== "." && prevChar !== ":") kind = "builtin";
        else if (after.startsWith("(")) kind = "function";
        pushToken(out, kind, word);
        i += word.length;
        continue;
      }
      const punct = PUNCT.exec(rest);
      if (punct) {
        // Não engolir o início de um comentário (ex.: "--" em Luau, "//" em JS).
        const cut = spec.lineComment ? punct[0].indexOf(spec.lineComment) : -1;
        const text = cut > 0 ? punct[0].slice(0, cut) : cut === 0 ? punct[0].slice(0, 1) : punct[0];
        pushToken(out, "punct", text);
        i += text.length;
        continue;
      }
      pushToken(out, "plain", ch);
      i += 1;
    }
    return out;
  });
}

/** Classes de cor por tipo de token (contraste AA sobre fundo branco). */
export const TOKEN_CLASS: Record<TokenKind, string> = {
  plain: "text-ink",
  keyword: "text-lilac-ink font-semibold",
  string: "text-peach-ink",
  comment: "text-muted italic",
  number: "text-sky-ink",
  builtin: "text-teal-ink",
  function: "text-leaf-dark",
  tag: "text-lilac-ink",
  attr: "text-sky-ink",
  punct: "text-ink-soft",
};

/** Nome de ficheiro simulado para o separador do editor. */
export function fileNameFor(language: string | null | undefined) {
  switch (language) {
    case "luau":
      return "Script.luau";
    case "javascript":
      return "script.js";
    case "python":
      return "main.py";
    case "html":
      return "index.html";
    case "css":
      return "estilos.css";
    default:
      return "notas.txt";
  }
}

/** Título e comando do terminal simulado, por linguagem. */
export function terminalLabelFor(language: string | null | undefined): { title: string; command: string | null } {
  switch (language) {
    case "luau":
      return { title: "Output", command: null };
    case "javascript":
      return { title: "Terminal", command: "node script.js" };
    case "python":
      return { title: "Terminal", command: "python main.py" };
    default:
      return { title: "Resultado", command: null };
  }
}

export type DiffLine = { kind: "same" | "add" | "del"; text: string };

/** Diferença linha a linha (LCS) entre o código original e o corrigido. */
export function diffLines(before: string, after: string): DiffLine[] {
  const a = before.replace(/\r\n?/g, "\n").split("\n");
  const b = after.replace(/\r\n?/g, "\n").split("\n");
  const n = a.length;
  const m = b.length;
  const lcs: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      lcs[i]![j] = a[i] === b[j] ? lcs[i + 1]![j + 1]! + 1 : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!);
    }
  }
  const out: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      out.push({ kind: "same", text: a[i]! });
      i++;
      j++;
    } else if (lcs[i + 1]![j]! >= lcs[i]![j + 1]!) {
      out.push({ kind: "del", text: a[i]! });
      i++;
    } else {
      out.push({ kind: "add", text: b[j]! });
      j++;
    }
  }
  while (i < n) out.push({ kind: "del", text: a[i++]! });
  while (j < m) out.push({ kind: "add", text: b[j++]! });
  return out;
}
