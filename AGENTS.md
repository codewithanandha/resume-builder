<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture rules
- Resume content lives in one shared `Resume` model (`src/lib/resume/types.ts`); templates only read it, so switching templates never changes content.
- The adaptive questionnaire is driven by `sectionsForProfile` in `src/lib/resume/stages.ts`; add stage-specific questions there, not in components.
- PDF export uses the browser print pipeline (`src/features/templates/print.ts`) so output is real selectable text from the same HTML as the preview.
- Guest drafts persist in localStorage via `src/lib/resume/store.ts`; routes reading it use `ssr: false`.
