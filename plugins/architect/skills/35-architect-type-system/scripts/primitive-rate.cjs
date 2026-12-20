const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const { resolve } = require("node:path");
const pathsForTS = [resolve(process.env.TS_ROOT || ".")];
const load = name => require(require.resolve(name, { paths: pathsForTS }));
const compiler = process.env.TS_COMPILER ? require(process.env.TS_COMPILER) : load("typescript");
const native = !compiler.createProgram;
const ts = native ? { ...load("typescript/sync"), ...load("typescript/ast") } : compiler;
const isProperty = ts.isPropertySignature ?? ts.isPropertySignatureDeclaration;
const isAngleCast = ts.isTypeAssertionExpression ?? ts.isTypeAssertion;

const paths = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "-z"],
  { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).split("\0");
const skip = /(^|[/.])(__tests__|tests?|testing|spec|fixtures?|mocks?|generated|__generated__|vendor|external|dist|node_modules|dto|raw|wire|requests?)([/.]|$)/i;
const files = [...new Set(paths)].sort().filter(p =>
  /(^|\/)src\/.*\.[cm]?tsx?$/.test(p) && !/\.d\.[cm]?ts$/.test(p) && !skip.test(p) &&
  fs.existsSync(p) && fs.lstatSync(p).isFile() &&
  !/@generated|auto-generated/i.test(fs.readFileSync(p, "utf8").slice(0, 512)));
const api = native ? new ts.API() : ts;
try {
  measure();
} finally {
  if (native) api.close();
}

function measure() {
  const program = api.createProgram(files.map(p => resolve(p)), {
    strict: true, noEmit: true, types: [], module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler, jsx: ts.JsxEmit.Preserve,
    target: ts.ScriptTarget.ESNext
  });
  const checker = native ? program.getProject().checker : program.getTypeChecker();
  const primitives = [checker.getStringType(), checker.getNumberType(), checker.getBooleanType(),
    checker.getBigIntType(), checker.getESSymbolType()];
  const stats = { files: files.length, fields: 0, primitive: 0, opaque: 0, optional: 0,
    ids: 0, primitiveIds: 0, assertions: 0, nonNull: 0, angleCasts: 0, boundary: 0, outside: 0, literalUnions: 0 };

  function countShape(node) {
    if (ts.isParenthesizedTypeNode(node)) return countShape(node.type);
    if (ts.isUnionTypeNode(node) || ts.isIntersectionTypeNode(node)) {
      if (ts.isUnionTypeNode(node) && node.types.every(ts.isTypeLiteralNode) &&
          node.types[0].members.some(m => isProperty(m) && node.types.every(t =>
            t.members.some(n => isProperty(n) && n.name.getText() === m.name.getText() &&
              n.type && ts.isLiteralTypeNode(n.type))))) stats.literalUnions++;
      node.types.forEach(countShape);
      return;
    }
    if (!ts.isInterfaceDeclaration(node) && !ts.isTypeLiteralNode(node)) return;
    for (const m of node.members) {
      if (!isProperty(m) || !m.type || ts.isFunctionTypeNode(m.type)) continue;
      if (ts.isComputedPropertyName(m.name) || /^__brand/i.test(m.name.getText())) continue;
      const type = checker.getTypeFromTypeNode(m.type);
      const opaque = !!(type.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown));
      const raw = opaque || primitives.some(p => checker.isTypeAssignableTo(p, type));
      const id = /^(id|.*(?:Id|ID|_id))$/.test(m.name.getText());
      stats.fields++;
      if (opaque) stats.opaque++;
      if (raw) stats.primitive++;
      if (m.questionToken || m.postfixToken?.kind === ts.SyntaxKind.QuestionToken) stats.optional++;
      if (id) stats.ids++;
      if (id && raw) stats.primitiveIds++;
    }
  }

  function visit(node, boundary = false) {
    if (ts.isFunctionLike(node) && node.body) {
      const marked = node.body.getFullText().trimStart().startsWith("/* @boundaryParse */");
      node.forEachChild(child => visit(child, marked && child === node.body));
      return;
    }
    let kind;
    if (ts.isNonNullExpression(node)) kind = "nonNull";
    else if (ts.isAsExpression(node) && node.type.getText() !== "const") kind = "assertions";
    else if (isAngleCast(node) && node.type.getText() !== "const") kind = "angleCasts";
    if (kind) {
      stats[kind]++;
      stats[boundary ? "boundary" : "outside"]++;
    }
    if ((ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) &&
        !/^(Raw|Wire|External)|(?:Dto|DTO|Request|Input|Payload|Body|Params|Query|Response)$/.test(node.name?.text ?? "")) {
      countShape(node.type ?? node);
    }
    node.forEachChild(child => visit(child, boundary));
  }
  for (const path of files) {
    const source = program.getSourceFile(resolve(path));
    if (!source || program.getSyntacticDiagnostics(native ? resolve(path) : source).length) throw Error(path);
    visit(source);
  }
  const result = { compiler: compiler.version, ...stats, percent: stats.fields ? 100 * stats.primitive / stats.fields : null };
  if (process.argv[2]) {
    const [raw, total] = process.argv[2].split("/").map(Number);
    if (!/^\d+\/\d+$/.test(process.argv[2]) || !total || raw > total) throw Error("Expected primitive/fields");
    result.deltaPoints = stats.fields
      ? 100 * (stats.primitive * total - raw * stats.fields) / (stats.fields * total)
      : null;
  }
  if (process.argv[3] !== undefined) {
    if (!/^\d+$/.test(process.argv[3])) throw Error("Expected outside count");
    result.deltaOutside = stats.outside - Number(process.argv[3]);
  }
  console.log(JSON.stringify(result));
}
