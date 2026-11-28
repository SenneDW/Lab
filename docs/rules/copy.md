# Copy

## Language

- The interface is **Dutch as spoken in Belgium** (`lang="nl-BE"`): gsm, appartement, de Kamer,
  registratierechten. Code, comments, docs and commits are English.
- Address the user with **je/jij**, never u.
- Plain language. When a technical term is unavoidable, explain it where it appears (tooltip or
  glossary).

## Tone

- Helpful and level-headed, like a friend who looked it up. No marketing language in the app;
  that's fine in the README.
- **No game words** for something serious: not "Speel", "Win", "Level". Instead "Word zelf
  formateur", "Bereken".
- Say what something means, not just the number: "Nog 3 zetels tekort", not just "73/150".
- No emoji in the interface; they're fine in the README.

## Numbers

- Belgian notation: `€ 340.000`, `3,25 %`, `1.234 zetels`. Use `Intl.NumberFormat("nl-BE")`.
- Dates written out: `9 juni 2024`.
- Amounts rounded the way you'd say them; to the cent only where it matters (a financial plan).

## Buttons and labels

- Verb first, short: "Deel je coalitie", "Bereken", "Opnieuw".
- Error messages say what went wrong and what you can do about it.
