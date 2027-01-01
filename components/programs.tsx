"use client";

import { createContext, useContext, type ReactNode } from "react";
import { languages, sectionOf, type Language, type Program, type Programs, type Section } from "@/lib/program";
import { chooseLanguage, useLanguage } from "@/lib/use-language";

const ProgramsContext = createContext<Programs | null>(null);

// Gives every code panel of a lesson the same program in the other languages.
export function ProgramsProvider({ programs, children }: { programs: Programs; children: ReactNode }) {
  return <ProgramsContext value={programs}>{children}</ProgramsContext>;
}

// The program in the learner's language. `null` means: show the JavaScript.
export function useProgram(section?: Section) {
  const programs = useContext(ProgramsContext);
  const chosen = useLanguage();
  const language: Language = programs ? chosen : "javascript";
  const whole = language === "javascript" ? null : programs![language];
  const program: Program | null = whole && section !== undefined ? sectionOf(whole, section) : whole;
  return { language, program, hasChoice: programs !== null };
}

export function LanguageSwitch({ language }: { language: Language }) {
  return (
    <div role="group" aria-label="Programming language" className="flex flex-wrap gap-1 border-b-2 border-stage p-2">
      {languages.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === language}
          onClick={() => chooseLanguage(id)}
          className="min-h-10 rounded-lg px-3 font-semibold text-stage-muted hover:text-stage-ink aria-pressed:bg-stage-ink aria-pressed:text-stage"
        >
          {label}
        </button>
      ))}
    </div>
  );
}
