Automated poll watch run of 2026-11-30.

Watermarks at start: AKO 2026-10-28, Focus 2026-11-21, Ipsos 2026-11-20, NMS 2026-11-08. Leads examined: 17.

## Added

- **sk-focus-2026-11-16** — Focus, fieldwork 2026-11-16 to 2026-11-24, n=1013
  - source: https://www.focus-research.sk/archiv/volebne-preferencie-politickych-stran-november-2026/
  - found via: site

## Needs your attention

### AKO — https://joj24.noviny.sk/prieskumy/1289698-prieskum-joj-24-ukazal-presuny-volicov-kolko-ich-zostalo-vernych-smeru

- failed: extraction needs at least 3 parties (got 0)

### Focus — https://www.focus-research.sk/archiv/volebne-preferencie-politickych-stran-november-2026/

- `Koalícia Progresívne Slovensko + Demokrati` at 22.2% is not in parties.json — the poll was ingested without it.
- `Konzervatívci - Kresťanská únia` at 0.6% is not in parties.json — the poll was ingested without it.
- `iná strana` at 0.8% is not in parties.json — the poll was ingested without it.
- model notes: The row 'Demokrati' shows 'x' for november 2026 (only an október 2026 value of 5,8% is printed), so no November value could be recorded for it. The table contains two result columns (november 2026 and október 2026); only the november 2026 column was transcribed.


---

@peterjurco please review before merging. Values were extracted by a model and checked against the source text; the full run report is committed alongside this change under `scripts/agent/logs/`.