// Run from the repository root with an installed TypeScript 6 compiler.
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const ts = require(process.env.TS_COMPILER || require.resolve("typescript", { paths: [process.cwd()] }));
if (ts.versionMajorMinor !== "6.0") throw Error("TypeScript 6.0.x required");

const paths = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "-z"],
  { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).split("\0");
const skip = /(^|[/.])(__tests__|tests?|testing|spec|fixtures?|mocks?|generated|__generated__|vendor|external|dist|node_modules|dto|raw|wire|requests?)([/.]|$)/i;
const files = [...new Set(paths)].sort().filter(p =>
  /(^|\/)src\/.*\.[cm]?tsx?$/.test(p) && !/\.d\.[cm]?ts$/.test(p) && !skip.test(p) &&
  fs.existsSync(p) && fs.lstatSync(p).isFile() &&
  !/@generated|auto-generated/i.test(fs.readFileSync(p, "utf8").slice(0, 512)));
const program = ts.createProgram(files, {
  strict: true, noEmit: true, types: [], module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler, jsx: ts.JsxEmit.Preserve,
  target: ts.ScriptTarget.ESNext
});
const checker = program.getTypeChecker();
const primitives = [checker.getStringType(), checker.getNumberType(), checker.getBooleanType(),
  checker.getBigIntType(), checker.getESSymbolType()];
const stats = { files: files.length, fields: 0, primitive: 0, opaque: 0, optional: 0,
  ids: 0, primitiveIds: 0, assertions: 0, nonNull: 0, literalUnions: 0 };

function countShape(node) {
  if (ts.isParenthesizedTypeNode(node)) return countShape(node.type);
  if (ts.isUnionTypeNode(node) || ts.isIntersectionTypeNode(node)) {
    if (ts.isUnionTypeNode(node) && node.types.every(ts.isTypeLiteralNode) &&
        node.types[0].members.some(m => ts.isPropertySignature(m) && node.types.every(t =>
          t.members.some(n => ts.isPropertySignature(n) && n.name.getText() === m.name.getText() &&
            n.type && ts.isLiteralTypeNode(n.type))))) stats.literalUnions++;
    node.types.forEach(countShape);
    return;
  }
  if (!ts.isInterfaceDeclaration(node) && !ts.isTypeLiteralNode(node)) return;
  for (const m of node.members) {
    if (!ts.isPropertySignature(m) || !m.type || ts.isFunctionTypeNode(m.type)) continue;
    if (ts.isComputedPropertyName(m.name) || /^__brand/i.test(m.name.getText())) continue;
    const type = checker.getTypeFromTypeNode(m.type);
    const opaque = !!(type.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown));
    const raw = opaque || primitives.some(p => checker.isTypeAssignableTo(p, type));
    const id = /^(id|.*(?:Id|ID|_id))$/.test(m.name.getText());
    stats.fields++;
    if (opaque) stats.opaque++;
    if (raw) stats.primitive++;
    if (m.questionToken) stats.optional++;
    if (id) stats.ids++;
    if (id && raw) stats.primitiveIds++;
  }
}

function visit(node) {
  if (ts.isAsExpression(node) && node.type.getText() !== "const") stats.assertions++;
  if (ts.isNonNullExpression(node)) stats.nonNull++;
  if ((ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) &&
      !/^(Raw|Wire|External)|(?:Dto|DTO|Request|Input|Payload|Body|Params|Query|Response)$/.test(node.name?.text ?? "")) {
    countShape(node.type ?? node);
  }
  ts.forEachChild(node, visit);
}
for (const path of files) {
  const source = program.getSourceFile(path);
  if (!source || program.getSyntacticDiagnostics(source).length) throw Error(path);
  visit(source);
}
if (!stats.fields) throw Error("No eligible fields");
const result = { compiler: ts.version, ...stats, percent: 100 * stats.primitive / stats.fields };
if (process.argv[2]) {
  const [raw, total] = process.argv[2].split("/").map(Number);
  if (!/^\d+\/\d+$/.test(process.argv[2]) || !total || raw > total) throw Error("Expected primitive/fields");
  result.deltaPoints = 100 * (stats.primitive * total - raw * stats.fields) / (stats.fields * total);
}
console.log(JSON.stringify(result));
