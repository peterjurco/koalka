Automated poll watch run of 2026-12-28.

Watermarks at start: AKO 2026-11-28, Focus 2026-11-24, Ipsos 2026-11-20, NMS 2026-12-07. Leads examined: 20.

## Added

- **sk-ako-2026-12** — AKO, fieldwork 2026-12-11 to 2026-12-17, n=1000
  - source: https://ako.sk/wp-content/uploads/2026/12/ag.AKO_VOLEBNE-PREF-DECEMBER-2026-tlacova-sprava-FINAL_.pdf
  - found via: site

## Needs your attention

### AKO — https://ako.sk/wp-content/uploads/2026/12/ag.AKO_VOLEBNE-PREF-DECEMBER-2026-tlacova-sprava-FINAL_.pdf

- `Koalícia Progresívne Slovensko a Demokrati` at 24% is not in parties.json — the poll was ingested without it.
- `SME RODINA a Sulíkovci` at 1.5% is not in parties.json — the poll was ingested without it.
- `PČOLINSKÝ – Bratia Slovenska` at 0.3% is not in parties.json — the poll was ingested without it.
- `KSS` at 0.2% is not in parties.json — the poll was ingested without it.
- model notes: The leading coalition's December 2026 figure is printed as "24 %" (without a decimal place), unlike the other rows; transcribed as 24. The document also contains a November 2026 trend column, which was not used.

### AKO — https://joj24.noviny.sk/prieskumy/1303972-prieskum-ako-doveryhodnost-politikov-simecka-fico-sutaj-estok-november-2026

- failed: extraction needs at least 3 parties (got 0)

### AKO — https://joj24.noviny.sk/prieskumy/1294265-volebny-prieskum-ako-pre-joj-24-november-2026

- failed: extraction has invalid sampleSize: 0

### Focus — https://spravy.stvr.sk/2026/12/prieskum-ako-ps-a-demokrati-na-cele-smer-sd-za-nimi-vyrazne-zaostava/

- skipped: document never names Focus — most likely another agency's poll on a shared page

### Focus — https://spravy.stvr.sk/2026/12/aj-prieskum-ako-potvrdil-naskok-koalicie-ps-s-demokratmi-polepsil-si-aj-druhy-smer/

- failed: extraction needs at least 3 parties (got 0)


---

@peterjurco please review before merging. Values were extracted by a model and checked against the source text; the full run report is committed alongside this change under `scripts/agent/logs/`.