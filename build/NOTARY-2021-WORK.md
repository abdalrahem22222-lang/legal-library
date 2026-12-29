# دليل وزارة العدل ٢٠٢١ — منافذ الشهر العقاري والتوثيق

Work notes for the dated second layer the parent approved (15 Dec 2026).

## Source
- `كتيب الشهر العقاري والتوثيق` — وزارة العدل، الإدارة العامة للإعلام، 2021 (75 عاماً على الشهر العقاري، 1946–2021), 77 pages.
- Local copy: `/tmp/mpbs_kitab.pdf` (workspace box; re-download from
  `http://www.mpbs.gov.eg/Arabic/ResearchAndReports/ResearchAndReports/DOCUMENTS/كتيب الشهر العقاري(1)` if lost).
- A second copy of the same guide is hosted on `giza.gov.eg` (20 pages, partial): `/tmp/notary_kitab.pdf`.
- Addresses section «رابعًا: عناوين مقار الشهر العقاري والتوثيق» runs from printed page 27 to 65, then
  «خامسًا: عناوين المنافذ البريدية» from 65.
- `content/notary-2021-pages.json` holds the first page each governorate heading appears on. Treat it as a
  rough index only: the extraction also catches contents-page and footer mentions, so confirm the page by
  reading the page image before transcribing.

## Method
- `pdftotext -layout` corrupts Arabic (lam-alef and some letters: «الجالء» for «الجلاء», «عل» for «على»),
  so tables must be read as **page images** with `tools read --pages a-b` (5 pages max per call) and
  transcribed by hand.
- Two-column tables: each row is `name | م | name | م`, with the address on the following line(s).
- Leave out any entry whose street or number cannot be read with certainty.
- Ship a pass at a time (a few governorates), each entry carrying the year 2021.

## Output shape
Write `content/notary-2021.json` with the same fields as `content/notary.json`
(`name`, `gov`, `district`, `address`, `cat`, `lat`/`lon` left null, `note`, `status`) plus
`year: 2021` and a `source` pointing at the guide. Render it as a separate, dated section; do not merge
it into the portal section.
