# SmartSpend

**[Open the live demo ↗](https://bhardwajdevishika-sys.github.io/SmartSpend/)**
A polished, responsive personal finance dashboard with local data storage. Designed as a practical frontend development and QA portfolio project.

## Features
- Transaction CRUD, income and expense analytics, category budgets, and savings goals
- Interactive money calendar, savings forecast, monthly recap and personal habit challenges
- Recurring bills and subscription reminders; equal expense splits with precise paise allocation
- Browser-based receipt OCR, CSV statement review/import with duplicate checks, and backup export/import
- Dark mode, responsive dashboard, local rule-based money assistant and financial health indicator

## Run locally
```sh
python3 -m http.server 8000
```
Open http://localhost:8000 in a modern browser. Demo transactions are fictional. Clear sample records to start fresh.

## Regression tests
```sh
node --test tests/*.test.cjs
```

The 15 tests cover transaction and budget calculations, receipt parsing, recurrence, exact expense splitting, CSV parsing and deduplication, calendar, challenge tracking, savings forecasting and backup compatibility.

## Tech
HTML5, CSS3, vanilla JavaScript, LocalStorage, Tesseract.js (English OCR), Node.js test runner.

## Privacy and limitations
No live bank connection, paid AI services, account balances, or payment execution. Records stay in the browser and are not encrypted or synced; export backups to migrate between devices. Receipt recognition runs locally; verify results before saving. The assistant uses explicit rules rather than generative AI. Reminders are in-app only. Savings projections are hypothetical. The score is illustrative, not a credit score. PDF export uses browser print.

## Third-party dependencies
Tesseract.js 6.0.1, Tesseract.js-core 6.x, and @tesseract.js-data/eng 1.0.0 language data are bundled for offline OCR. Relevant upstream licenses and attribution are included in the ocr folder.
