# Ask, don't assume

- A behavior with no written source (spec, ticket, ADR, the user's own words) is not a requirement. Ask the user about it. <!-- rule: ask-dont-assume/no-source -->
- What the code does today, a code comment or an existing test's assertion is not a source either. <!-- rule: ask-dont-assume/code-not-source -->
- Put all open questions in one numbered batch, then wait. A question nobody answered stays listed as unconfirmed. It never becomes a test or a finding. <!-- rule: ask-dont-assume/one-batch -->
- Mark any item you had to assume as `assumed` and list those items for the user before spending on them (paired-agent-tdd DoD `source: "assumed"`). <!-- rule: ask-dont-assume/mark-assumed -->
- Ask only what needs the user's judgment: looks, design, scope, money, or a step that cannot be undone. Settle the rest with evidence (code, a run, the docs) and show each choice you made on the question page as `D1`, `D2`... with its reason, so the user can change it (ADR 0049). Never hide one. <!-- rule: ask-dont-assume/judgment-only -->
- When the code to change exists in 2 or more places, the DoD question or the board offers "one shared place" (one module that every caller imports) as an option, or says why it cannot. Two copies kept in step by a test is not the only choice to offer. <!-- rule: ask-dont-assume/offer-shared -->
