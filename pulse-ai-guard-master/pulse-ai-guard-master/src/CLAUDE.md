## Coding Guidelines (Apply to All PRs) — Python

1. **Class & function design** — Follow a "doer" pattern. A class name should represent an actor/agent (a noun), and its methods should represent actions that actor performs (verbs), e.g. `doer.run()`, `doer.verify()`. Classes should hold real instance state (`self.*`) — if a class ends up with mostly static/stateless methods and no real state, it isn't a class, it's a module of functions wearing a class as a costume (see Rule 6).

2. **No underscore-prefixed function names** — Function names must never start with `_`. Note: this overrides Python's usual `_private` convention — do not use a leading underscore to mark "private" methods; rely on descriptive naming and module boundaries instead.

3. **Descriptive naming** — Function and variable names must be descriptive enough that their purpose is clear without needing a comment.

4. **No keyword arguments at call sites** — Pass arguments positionally, in a defined sequence. Use Python's positional-only parameter syntax (`def func(a, b, c, /):`) to enforce this at definition time. If a function needs more than ~4 parameters, group related ones into a single `dataclass` or `NamedTuple` and pass that as one positional argument, instead of letting the positional list grow unreadable.

5. **No `Any` type** — Always add explicit type hints (`typing` module / built-in generics). Never use `typing.Any` or leave a parameter/return value unannotated. Prefer precise types (`list[str]`, `dict[str, int]`, `Literal[...]`, `TypedDict`, etc.) over loose ones.

6. **No `@staticmethod` / `@classmethod`-only classes** — Do not define static or class methods inside a class. If a function doesn't need `self`, it doesn't belong in a class — move it to a common `utils.py` (or a suitably named module) as a plain function. If a class has several such methods, that's a sign it shouldn't be a class at all.

7. **Simplicity & readability** — Code should be simple and easy for a human to read and understand. Prioritize clarity (PEP 8 style) over cleverness.

8. **Thoughtful code organization** — Be deliberate about where code lives. Think carefully about when to split a module/file, and which function belongs in which file, to keep the codebase well organized.

9. **Avoid uisng global variables** - Avoid uisng global variable in the file and try to use local and member variable as much as possible.

10. Each file should have a simple clean class performing a set of operatration. DO not include set of independent functions and class in same file. A file should be responsible of a homogenous function which falls under a class.

11. At the end of all modification, you need to check all the modified file for any type check or compile errors/warnings or any pylance error in the file. If there are any then we need to fix it.

12. **Comments live in `context/`, not in the `.py` file** — Do not write module docstrings, class/function docstrings, or explanatory comments inline in source files; they clutter the code and hurt readability. Instead, for a file `src/.../{file_name}.py`, keep the full prose (file overview, and a section per class/function) in `context/{file_name}.md`. Whenever you modify a `.py` file that has a corresponding `context/{file_name}.md`, update that `.md` file in the same change so it always reflects the current code — treat it as a required part of the diff, not an afterthought. If no `context/{file_name}.md` exists yet for a file you're editing, leave the file's comments as they are (don't unilaterally strip them) unless asked to migrate that file too.
