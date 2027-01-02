import { join } from "node:path";
import ts from "typescript";

// Asks the real TypeScript compiler about the program of a lesson.

const options: ts.CompilerOptions = {
  strict: true,
  noEmit: true,
  skipLibCheck: true,
  target: ts.ScriptTarget.ESNext,
  module: ts.ModuleKind.Preserve,
  moduleDetection: ts.ModuleDetectionKind.Force,
  allowImportingTsExtensions: true,
  jsx: ts.JsxEmit.ReactJSX,
  types: [],
};

export function checkTypes(folder: string, files: string[]) {
  const paths = files.filter((file) => /\.tsx?$/.test(file)).map((file) => join(folder, file));
  const program = ts.createProgram(paths, options);
  const checker = program.getTypeChecker();
  const sources = Object.fromEntries(files.map((file) => [file, program.getSourceFile(join(folder, file))]));
  const lineOf = (source: ts.SourceFile, position: number) => source.getLineAndCharacterOfPosition(position).line + 1;

  const errors = ts.getPreEmitDiagnostics(program).map(({ file, start = 0, messageText }) => ({
    file: file?.fileName.slice(folder.length + 1) ?? "",
    line: file ? lineOf(file, start) : 0,
    message: ts.flattenDiagnosticMessageText(messageText, "\n").split("\n")[0],
  }));

  // All types that an editor shows for a name on these lines.
  function typesOf(file: string, [first, last]: [number, number], name: string) {
    const source = sources[file];
    const found = new Set<string>();
    const visit = (node: ts.Node) => {
      if (ts.isIdentifier(node) && node.text === name) {
        const line = lineOf(source!, node.getStart());
        if (line >= first && line <= last) {
          const isTypeName = ts.isTypeAliasDeclaration(node.parent) || ts.isInterfaceDeclaration(node.parent);
          const type = isTypeName ? checker.getDeclaredTypeOfSymbol(checker.getSymbolAtLocation(node)!) : checker.getTypeAtLocation(node);
          const flags = ts.TypeFormatFlags.NoTruncation | (isTypeName ? ts.TypeFormatFlags.InTypeAlias : 0);
          found.add(checker.typeToString(type, undefined, flags));
        }
      }
      ts.forEachChild(node, visit);
    };
    if (source) visit(source);
    return [...found];
  }
  return { errors, typesOf };
}
