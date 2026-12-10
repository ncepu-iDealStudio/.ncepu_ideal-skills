# Reading a Static Prototype

Use this when the user points at static prototype pages, HTML mockups, screen designs, or the interaction scripts beside them, and wants a schema. The prototype is evidence of the product. It is not the physical schema, and it does not replace the engine rules in [postgres.md](postgres.md), [mysql.md](mysql.md), or [other-engines.md](other-engines.md).

A prototype is a **spec** for interview purposes. Read it before asking anything. Follow [interview.md](interview.md): default cap **2** rounds, and only for a gap that would add or remove a table or relationship. Ask nothing when the pages and the notes beside them already decide those points. Do not ask the user to summarize the prototype, and do not stop to get a requirements document approved. The digest below is internal until it is written into `database-design.md` as the Prototype trace.

Natural-language briefs and written specifications keep their own rules. A prototype plus a short instruction ("read this folder and design") is a prototype, not a brief.

## 1. What to open

The path the user names is the tree to read. Do not walk sibling clients (another app under a parent `prototype/` directory) unless the user includes them or names the parent. Record unread siblings in the Prototype trace.

Skip a directory the prototype itself marks as archive, legacy, or not the acceptance baseline (`legacy/`, `archive/`, `old/`), unless the user names that directory.

CSS is not a source of entities. Open a stylesheet only when a class name is the only place a status or variant is defined.

## 2. Reading order

Read in this order. A later file does not override a decision an earlier file already states.

1. **Notes beside the prototype.** `README.md`, and requirement notes linked from it that state settled product decisions. Record those decisions as already decided. A capability the notes name but the screens do not show (an admin console "not in this prototype") is a gap, not a table to invent.
2. **Shared behavior scripts.** Files that hold rules, storage keys, and functions that create or change records. These outrank labels on the page. A rule implemented in script (charge once, gift once, session expiry, guest may browse) is a schema rule even when no heading states it.
3. **Each current page.** Lists, filters, sorts, forms, empty states, login gates, and URL query parameters. One screen is a query or a write, not a table.
4. **Seed or fixture data.** Use it to learn which attributes exist, their units, and example values. Do not close an enum from the sample rows when the notes say an administrator can add values.

## 3. What each artifact contributes

| Artifact | Take from it | Leave behind |
| --- | --- | --- |
| HTML page | Filters and sorts become columns a query must use. Form fields become attributes. Query parameters such as `?id=` become identifiers. Badges, empty states, and disabled actions become status codes and who may read or write. Two screens that show the same fields are one entity. | One HTML file as one table. Placeholder copy as a closed set of allowed values. |
| Shared script and storage keys | A collection (`local_users`, `rechargeOrders`, `creditRecords`, `library_downloads`) is a candidate entity. A precondition or an idempotent write becomes a `UNIQUE` key or a ledger rule. Prices, credits, and balances become `numeric` / `DECIMAL` or integer minor units. A session with an expiry and a guest flag is a session, not a boolean on the user alone. | The JSON shape of a storage key as the physical columns. Mock passwords, mock tokens, and `localStorage` itself as the production store. A mutable balance as the only record when the script also appends a ledger. |
| README and settled notes | Audience, prices, idempotency, and what is explicitly out of this prototype. | Asking those points again. |
| Seed data | Field names and units. | `CHECK (col IN (...))` copied from the sample list, when the product says the list is maintained elsewhere. |
| `legacy/` or `archive/` | Nothing, unless the user includes that path. | Treating the archived SPA as the current product. |

## 4. Digest, then design

Write this privately, then continue the skill at modeling. The same facts go into the Prototype trace in [output-format.md](output-format.md). There is no extra required file.

- Entities, attributes, and cardinality.
- Each screen's query: what it filters, how it sorts, and who can see or submit it.
- Rules taken from interaction, not from headings.
- Capabilities named in the notes but absent from the screens.
- Files read and files skipped.

Map the digest onto the schema with these rules:

- An action the script refuses to charge or insert again is a unique key on the natural pair (user + book, user + gift). Say in the design document that the service checks it. The script still has no `FOREIGN KEY` unless the user asked for foreign keys.
- Visible status labels become integer codes, a `CHECK`, and the map in the column comment. Do not store the label string as the status column.
- A running balance may exist. The append-only records the script writes are the ledger table.
- "Guest can browse, download requires login" is a rule on user and session. It does not by itself add a table.
- A shelf or history that lists items the user already took is a relationship row, not a second copy of the catalog table.
- `?id=` identifies an entity. `?filter=` or `?sort=` is a query argument, not a stored column, unless the product saves that choice.
- A label repeated on a card (a language-pair name on a book) becomes a reference to a lookup table when the notes say an administrator maintains the set. Keep it as an attribute on the row when this delivery defers that admin console, and say so under Assumptions.

## 5. Worked signals

This is the pattern to copy, not a schema to paste onto another product.

The user says: read `test/prototype/pc_web` and design the database. The folder has nine current pages (`index`, `book`, `shelf`, `upload`, `wallet`, `records`, `login`, `account`, `recharge`), `assets/common.js`, `assets/library-data.js`, `README.md`, and `legacy/`.

- Read `README.md` first. Billing, repeat-download free, one-time registration gift, guest browse, and "categories are administered, not a frozen list" are decided. The admin console is named and explicitly absent from these screens. That absence is the schema-changing gap.
- Read `common.js` (rules, storage keys, functions that mutate records) before the HTML. Candidate entities come from those keys and functions: account, session, book, download, process task, credit ledger, recharge order. A shelf screen is the download relationship, not a second book table.
- Use `library-data.js` for the book attributes. Do not turn the sample language pairs or subjects into a `CHECK IN (...)` list, because the notes say an administrator adds them.
- Skip `legacy/`. Do not open sibling clients in the parent `prototype/` folder.
- If a round remains, ask one product question: should this script include the admin tables for catalog, categories, and the configurable gift amount, or should those wait? If the user says to design now, defer them and write that under Assumptions.

Do not copy this entity list onto a different prototype.

## 6. Failure modes

- Designing from headings and placeholders while leaving the shared script unread, so idempotency and the ledger never become keys or tables.
- One screen, one table.
- Closing an enum from seed rows after the notes said an administrator maintains the list.
- Promoting a single balance field to the only money record when the script also appends ledger rows.
- Reading `legacy/` or an unread sibling client and mixing those screens into the schema.
- Adding admin tables the notes said are outside this prototype, without a gap question or an assumption that defers them.
- Asking the user who the product is for after the pages already show guests and signed-in members.
