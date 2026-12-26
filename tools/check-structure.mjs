// Who may use what, and what the code may not contain (STANDARDS.md, sections 1 and 2). Part of "npm run check".
// It reads the syntax tree and not the letters, so comments may say anything.
import { globSync, readFileSync } from "node:fs";
import { join, posix } from "node:path";
import ts from "typescript";

const LAYERS = ["packages", "rules", "blocks", "cases"];
/** These bring everything together and may use all of the project, but nothing from outside. They may still be empty. */
const TOP = ["paths", "replays", "views", "predictions/de-pensions"];
const LONGEST_LINE = 160;
/** Each rule looks at one piece of code and gives the reason if it is broken there. */
const RULES = [
  { layers: [...LAYERS, "top"], breach: wrongImport },
  { layers: ["rules", "blocks", "cases"], breach: outsideWorld },
  { layers: ["rules", "blocks"], breach: amount },
  { layers: ["packages", "blocks"], breach: country },
];

/** Every code file except tests. A lower layer without code counts as a problem: nothing was checked there. */
export function checkStructure(root) {
  const files = globSync(`{${[...LAYERS, ...TOP]}}/**/*.{ts,mts,cts,js,mjs,cjs}`, { cwd: root }).filter((file) => !isTest(file)).sort();
  const empty = LAYERS.filter((layer) => !files.some((file) => layerOf(file) === layer));
  const problems = files.flatMap((file) => problemsIn(file, readFileSync(join(root, file), "utf8")));
  return { problems: [...empty.map((layer) => `${layer}/ holds no code, so nothing was checked there`), ...problems], note: `${files.length} files` };
}

/** Everything wrong with one file. `file` is its path from the root, and the first part of that path decides which rules hold. */
export function problemsIn(file, text) {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  if (source.parseDiagnostics.length > 0) return [`${file} is not valid TypeScript, so nothing was checked there`];
  const rules = RULES.filter(({ layers }) => layers.includes(layerOf(file))), problems = new Set();
  const look = (node) => {
    const line = source.getLineAndCharacterOfPosition(node.getStart()).line + 1;
    for (const { breach } of rules) {
      const reason = breach(node, file);
      if (reason) problems.add(`${file}:${line} ${reason}`);
    }
    if (!linkOf(node, file)) ts.forEachChild(node, look); // an import is judged as a whole, by where it leads
  };
  look(source);
  for (const [i, { length }] of text.split(/\r?\n/).entries()) {
    if (length > LONGEST_LINE) problems.add(`${file}:${i + 1} is ${length} characters long, at most ${LONGEST_LINE}`);
  }
  return [...problems];
}

/** Lists of planted mistakes belong to the tests. No other code may import either of them, so nothing can hide there. */
const isTest = (file) => /\.test\.|\/mistakes\.ts$/.test(file);
const isTop = (file) => TOP.some((folder) => file.startsWith(`${folder}/`));
const layerOf = (file) => (isTop(file) ? "top" : file.split("/")[0]);
/** What belongs together: blocks/people, packages/money, cases/de, rules/de/pension. */
const ownFolder = (file) => posix.dirname(file).split("/").slice(0, layerOf(file) === "rules" ? 3 : 2).join("/");

const ownCountry = (file) => file.split("/").slice(0, 2).join("/");

function wrongImport(node, file) {
  const link = linkOf(node, file);
  if (!link || mayImport(file, link)) return undefined;
  return `may not import ${link.to}${mayImport(file, { ...link, onlyTypes: true }) ? ', only its types with "import type"' : ""}`;
}

/**
 * Blocks get the rules and the results of other blocks handed to them. So of these they may name the types and nothing else. A case puts the parts together for
 * one country: it reads files and uses blocks and the law of its own country. Paths are handed to it.
 */
function mayImport(file, { to, onlyTypes }) {
  const from = (...folders) => folders.some((folder) => to.startsWith(`${folder}/`));
  if (isTest(to)) return false; // tests are not checked
  if (layerOf(file) === "top") return from(...LAYERS, ...TOP, "data") || to.startsWith("node:");
  if (layerOf(file) === "cases") return from("packages", "blocks", `rules/${file.split("/")[1]}`, ownFolder(file)) || to === "node:fs";
  if (layerOf(file) === "packages") return from("packages") || to.startsWith("node:");
  if (to.endsWith(".json")) return from(ownFolder(file));
  if (from("packages/money", ownFolder(file))) return true;
  if (layerOf(file) === "rules" && from("packages/lives")) return true; // the form in which a life is handed to the law of any country
  return layerOf(file) === "rules" ? from(ownCountry(file)) : onlyTypes && from("rules", "blocks");
}

/** Where an import, an "export from" or an import() leads, as a path from the root, and whether it takes only types. */
function linkOf(node, file) {
  const [address, onlyTypes] =
    ts.isImportDeclaration(node) ? [node.moduleSpecifier, node.importClause?.isTypeOnly]
    : ts.isExportDeclaration(node) ? [node.moduleSpecifier, node.isTypeOnly]
    : ts.isImportTypeNode(node) ? [node.argument.literal, true]
    : ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword ? [node.arguments[0], false]
    : [];
  if (!address) return undefined;
  const to = ts.isStringLiteralLike(address) ? address.text : "an address that nobody knows before running";
  return { to: to.startsWith(".") ? posix.join(posix.dirname(file), to) : to, onlyTypes };
}

/** Clock, dice, network and computer. "Math" has to stand before a dot, because `const { random } = Math` would hide the dice. */
const OUTSIDE = ["Date", "performance", "crypto", "fetch", "WebSocket", "process", "globalThis", "global", "eval"];
function outsideWorld(node) {
  if (!ts.isIdentifier(node) || isLabel(node)) return undefined;
  const dice = node.text === "Math" && !(ts.isPropertyAccessExpression(node.parent) && node.parent.name.text !== "random");
  return dice || OUTSIDE.includes(node.text) ? `uses ${dice ? "Math.random" : node.text}, but dates, draws and data have to be handed to it` : undefined;
}
/** A field may be called "process". But in { process } the name stands for the thing itself. */
const isLabel = (node) => [node.parent.name, node.parent.propertyName].includes(node) && !ts.isShorthandPropertyAssignment(node.parent);

function amount(node) {
  if (!ts.isNumericLiteral(node) && !ts.isBigIntLiteral(node)) return undefined;
  const written = node.getText(), isYear = /^(19\d\d|20\d\d|2100)$/.test(written); // 1900 is a year, 1_900 an amount
  if (isYear || Number(written.replace(/_|n$/g, "")) < 1000) return undefined;
  return `holds the amount ${written}, but numbers of laws are dated data in JSON (for rounding write 10 ** 4)`;
}

/** Node knows all countries. It lacks other words for them, and "de" as in folder names: add those of a country when its law comes in. */
const region = new Intl.DisplayNames(["en"], { type: "region", fallback: "none" });
const LETTERS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
const NAMES = LETTERS.flatMap((a) => LETTERS.map((b) => region.of(a + b))).filter((name) => name && name !== "Unknown Region");
const OTHER_NAMES = ["de", "deutschland", "german", "austrian", "danish", "dutch", "french", "swedish"];
const ANY_NAME = new RegExp(`\\b(${[...NAMES, ...OTHER_NAMES].map(RegExp.escape).join("|")})\\b`, "i");
const NOT_MEANT = ["AI", "ID"]; // Anguilla and Indonesia in that list

function country(node) {
  const text = ts.isSourceFile(node) ? node.fileName : (node.text ?? "");
  const code = /^[A-Z]{2}(?=-|$)/.exec(text)?.[0]; // the whole text or its start, as in "DE-W": NO_CHANGE has nothing to do with Norway
  if (code && region.of(code) && !NOT_MEANT.includes(code)) return `names a country: ${code} (${region.of(code)})`;
  const name = ANY_NAME.exec(text.replace(/([a-z])([A-Z])/g, "$1 $2").replaceAll("_", " "))?.[0];
  return name && `names a country: ${name}`;
}
