"use client";

import { useEffect, useRef } from "react";
import { languages, nameIn, type Language, type Section } from "@/lib/program";
import type { Output } from "@/lib/output";
import { OutputPanel } from "./output-panel";
import { LanguageSwitch, useProgram } from "./programs";

export const LINE = 1.5; // the height of a line in rem, the same as leading-6

export type Variables = Record<string, number | string | null>;

// All files of the lesson, and the one that is shown. `room` is the length of the longest one.
export type Files = { names: string[]; current: number; room?: number };

type CodePanelProps = {
  lines: string[]; // in JavaScript
  section?: Section; // when only one method of the program is shown
  activeLine?: number | [first: number, last: number];
  files?: Files; // when the code has a file name
  variables?: Variables;
  allVariables?: Variables[]; // of every step, to keep room for the most
  output?: Output;
  shownOutput?: number; // how many of its lines are there so far
};

const keywords: Record<Language, string> = {
  javascript:
    "function return const let if else for while of in new break continue class constructor this null true false throw typeof",
  python:
    "def return if elif else for while in not and or is None True False break continue class self lambda import from pass",
  java:
    "return if else for while new break continue class this null true false int long boolean char void final",
  cpp: "return if else for while new delete break continue class struct public private this nullptr true false int long bool char void const auto",
};

// What a file of a code tour has besides plain JavaScript. A tag counts as a called function.
const moduleWords = "async await import export default from of as type interface extends try catch finally yield undefined keyof infer readonly satisfies";
const queryWords =
  "SELECT FROM WHERE INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE INDEX ON JOIN LEFT INNER GROUP BY ORDER HAVING LIMIT AS AND OR NOT NULL IN PRIMARY KEY REFERENCES UNIQUE BEGIN COMMIT ROLLBACK DESC ASC COUNT SUM AVG MAX MIN INTEGER TEXT REAL EXPLAIN QUERY PLAN WITH OVER PARTITION CASE WHEN THEN ELSE END UNION OFFSET IS EXISTS DISTINCT FOREIGN PRAGMA";

// A comment, a text, a keyword, a number or the name of a called function.
function tokensOf(language: Language, file?: string) {
  const isQuery = file?.endsWith(".sql");
  if (file?.endsWith(".html")) return /(<!--.*?-->)|("[^"]*")|(<!doctype)|\b(\d+)\b(?![^<]*>)|(?<![<\w])([a-z-]+)(?==")|((?<=<\/?)[a-z][\w-]*)/gi;
  if (file?.endsWith(".css")) return /(\/\*.*?\*\/)|("[^"]*")|(@[a-z-]+)|(?<![\w#-])(\d+(?:\.\d+)?(?:px|rem|ms|s|%)?)|([a-z-]+)(?=:\s)|(^[.#]?[a-z][\w-]*(?= ?[{,]))/gi;
  const words = isQuery ? queryWords : file ? `${keywords.javascript} ${moduleWords}` : keywords[language];
  const comment = isQuery ? "--" : language === "python" || file?.endsWith(".sh") || file?.startsWith(".env") ? "#" : file ? String.raw`(?<!:)//` : "//";
  return new RegExp(
    String.raw`(${comment}.*)|("[^"]*"|'[^']*'|` +
      "`[^`]*`" +
      String.raw`)|\b(${words.replaceAll(" ", "|")})\b|\b(\d+)\b|([A-Za-z_$][\w$]*)(?=\()` +
      (file ? String.raw`|((?<=<\/?)[A-Za-z][\w.]*)` : ""),
    "g",
  );
}
const colours = ["text-stage-muted", "text-done", "text-pointer", "text-active", "text-[#f2c4b4]", "text-active"];

function highlight(line: string, tokens: RegExp) {
  const parts = [];
  let end = 0;
  for (const match of line.matchAll(tokens)) {
    const kind = match.slice(1).findIndex((group) => group !== undefined);
    parts.push(line.slice(end, match.index));
    parts.push(
      <span key={match.index} className={colours[kind]}>
        {match[0]}
      </span>,
    );
    end = match.index + match[0].length;
  }
  return [...parts, line.slice(end)];
}

export function CodePanel({ lines: javascript, section, activeLine: activeLines, files, variables = {}, allVariables = [variables], output, shownOutput }: CodePanelProps) {
  const { language, program, hasChoice } = useProgram(section);
  const [activeLine, lastLine] = [activeLines ?? []].flat();
  const lines = program?.lines ?? javascript;
  const active = activeLine ? (program ? program.marks[activeLine] : [activeLine, lastLine ?? activeLine]) : undefined;
  const tokens = tokensOf(language, files?.names[files.current]);
  const note = languages.find(({ id }) => id === language);
  const rename = (name: string) => (program ? nameIn(language, program, name) : name);
  const box = useRef<HTMLPreElement>(null);

  // A long program scrolls in its own place, so bring the line that runs into view.
  useEffect(() => {
    const pre = box.current;
    const line = pre?.querySelector("[data-active]");
    if (!pre || !line || pre.scrollHeight <= pre.clientHeight) return;
    const [seen, own] = [pre.getBoundingClientRect(), line.getBoundingClientRect()];
    if (own.top >= seen.top + own.height && own.bottom <= seen.bottom - own.height) return;
    pre.scrollTop += own.top - seen.top - seen.height / 3;
  }, [activeLine, lines]);

  const size = (some: Variables) => Object.entries(some).join("").length;
  const most = allVariables.toSorted((a, b) => size(b) - size(a)).slice(0, 3);
  return (
    <section aria-label="Code" className="flex min-h-0 min-w-0 flex-1 flex-col bg-stage-deep text-stage-ink">
      {hasChoice && <LanguageSwitch language={language} />}
      {files && <FileNames {...files} />}
      {/* The output comes right after the last line, even when the panel is much taller than the code. */}
      <pre ref={box} className={`min-h-20 overflow-auto py-4 font-mono leading-6 ${files ? "text-[0.8125rem]" : "text-sm"} ${output ? "" : "flex-1"}`}>
        <code className="relative block w-max min-w-full" style={{ minHeight: files?.room && `${files.room * LINE}rem` }}>
          {active ? (
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 border-l-4 border-active bg-active/20 motion-safe:transition-[transform,height] motion-safe:duration-[calc(300ms*var(--pace,1))]"
              style={{
                transform: `translateY(${(active[0] - 1) * LINE}rem)`,
                height: `${(active[1] - active[0] + 1) * LINE}rem`,
              }}
            />
          ) : null}
          {lines.map((line, index) => (
            <span
              key={index}
              data-active={(active && index + 1 >= active[0] && index + 1 <= active[1]) || undefined}
              className="relative block min-h-6 pr-5 pl-3"
            >
              <span aria-hidden="true" className="mr-4 inline-block w-6 text-right text-stage-line select-none">
                {index + 1}
              </span>
              {highlight(line, tokens)}
            </span>
          ))}
        </code>
      </pre>
      {activeLine === undefined && note && "note" in note && hasChoice && (
        <p className="px-5 pb-5 text-stage-muted">{note.note}</p>
      )}
      {output && <OutputPanel output={output} shown={shownOutput} language={language} />}
      {most.length > 0 && size(most[0]) > 0 && (
        <div className="grid border-t-2 border-stage *:col-start-1 *:row-start-1">
          <VariableList variables={variables} rename={rename} />
          {/* Hidden, so the panel does not grow when more variables appear. */}
          {most.map((some, i) => (
            <div key={i} aria-hidden="true" className="invisible">
              <VariableList variables={some} rename={rename} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function FileNames({ names, current }: Files) {
  return (
    <ul className="flex flex-wrap gap-x-1 border-b-2 border-stage px-3 font-mono text-[0.8125rem]">
      {names.map((name, i) => (
        <li key={name} aria-current={(names.length > 1 && i === current) || undefined} className={`border-b-2 px-2 leading-10 ${i === current ? "text-stage-ink" : "text-stage-muted"} ${names.length > 1 && i === current ? "border-active" : "border-transparent"}`}>
          {name}
        </li>
      ))}
    </ul>
  );
}

function VariableList({ variables, rename }: { variables: Variables; rename: (name: string) => string }) {
  return (
    <dl className="flex flex-wrap gap-x-7 gap-y-3 px-5 py-4">
      {Object.entries(variables).map(([name, value]) => (
        <div key={name}>
          <dt className="font-mono text-sm text-stage-muted">{rename(name)}</dt>
          <dd key={String(value)} className="pop text-xl font-bold tabular-nums">
            {value ?? "none"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
