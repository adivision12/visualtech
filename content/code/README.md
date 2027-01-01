# The code of the DSA lessons

One file per lesson and language, named after the last part of the lesson's URL. The JavaScript version
comes first: the animation follows its lines, and the other languages are compared with its answers.

The linked list files hold two methods without their class, because the page shows one at a time. An
editor may underline them.

## Marks

The animation knows which **JavaScript** line each step is about. A mark at the end of a line says which
JavaScript line does the same. Learners never see the marks.

    if values[i] > largest:  # @4
        largest = values[i]  # @4

- Lines with the same mark light up together. They must follow each other.
- Mark only lines the animation highlights. `npm test` lists missing and extra marks.
- After changing the JavaScript of a lesson, check the numbers in the other three files. The animation finds
  its lines by their text, so `npm test` also says when a line it needs is gone.

## Other names

The table below the code shows variables. If one has another name in a language, say so in the first line:

    # names: sum=total max=largest

Python writes `leftMax` as `left_max` without being told. Use other names where the JavaScript name is a
word of the language, such as `from` or `sum` in Python.

## Style

- Write what an experienced developer of that language would write, but keep the steps of the animation.
- Return the same answer as the JavaScript version.
- Java and C++ show functions without imports. A note below the code says what to add.
- Use `long` where an answer grows fast.

## Checking

    npm test                                   # marks and names, a few seconds
    npm run test:code                          # runs everything in every language
    LESSONS=two-sum,gcd npm run test:code      # only some lessons

`test:code` needs Python 3, a C++ compiler and a JDK. It looks for the JDK in `JAVA_HOME`, then in
`~/.cache/visualtech/jdk`. Without one it skips Java and says so.

## Adding a language

1. Add it to `languages` in `lib/program.ts` and its keywords to `components/code-panel.tsx`.
2. Add its ending to `lib/load-programs.ts` and its 97 files here.
3. Add a runner to `tests/code` and call it from `tests/code.test.ts`.
