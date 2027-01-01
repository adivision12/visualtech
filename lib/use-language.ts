import { languages, type Language } from "./program";
import { createSavedChoice } from "./saved-choice";

export const { choose: chooseLanguage, useChoice: useLanguage } = createSavedChoice<Language>(
  "visualtech:language",
  (saved) => languages.find(({ id }) => id === saved)?.id,
  "javascript",
);
