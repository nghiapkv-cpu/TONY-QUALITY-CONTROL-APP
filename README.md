# Tony QC — Furniture Quality Control App

A phone-first web app for furniture QC inspections, in **English / Tiếng Việt / 中文**.
It works offline in the factory and installs on a phone home screen like a normal app.

## Features

- **Dashboard**: total inspections, pass rate, open jobs, this week, defect rate, top defects, pass rate by factory, upcoming and recent inspections
- **Inspections**: IQC (incoming), DUPRO (during production), PSI (pre-shipment), re-inspection; workflow is Planned → In progress → Completed
- **AQL sampling (ISO 2859-1 / ANSI Z1.4)**: code letter, sample size and Ac/Re for critical / major / minor, levels S-1…S-4, I, II and III, arrows resolved, and 100% inspection when the sample would be larger than the lot
- **Checklists** built per product category (upholstery, casegoods, outdoor, metal): OK / NG / N/A with notes, and you can add your own items
- **Measurements**: spec ± tolerance; type the actual readings and anything out of tolerance turns red
- **Defects**: pick from a trilingual defect library or type your own; class, quantity, location, and photos straight from the phone camera (compressed and stored on the device)
- **Verdict**: the AQL result plus checklist NG items and failed dimensions give a suggested PASS / FAIL / HOLD, which the inspector can override
- **Report**: an A4 inspection report with photos and signature lines that you print or save as PDF
- **Master data**: factories, products (with standard dimensions), defect library
- **Standalone AQL calculator**
- **Backup**: export or import everything as JSON to move data between devices

## Run it

There is no build step. Serve the folder with any static web server:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Or publish it free with **GitHub Pages**: go to *Settings → Pages → Deploy from a branch → `main` / root*.
After that, open the Pages link on your phone and choose **Add to Home Screen**.

Tap **Load demo data** on the dashboard to try it with sample inspections.

## Tests

```bash
node --test tests/*.test.js
```

## Files

| Path | What it does |
|---|---|
| `index.html` | App shell and navigation |
| `css/app.css` | Phone-first styles and print/PDF layout |
| `js/aql.js` | ISO 2859-1 tables and judgement (also runs in Node) |
| `js/i18n.js` | EN / VI / ZH interface text |
| `js/templates.js` | Checklist templates and starter defect library |
| `js/store.js` | Offline storage (IndexedDB) for records and photos |
| `js/app.js` | Router, screens and actions |
| `js/demo.js` | Demo data |
| `sw.js`, `manifest.webmanifest` | Offline cache and install-as-app |

## Notes

- Data lives in the browser on each device. Export a backup regularly.
- When you change the app files, bump `VERSION` in `sw.js` so phones pick up the update.

---
Designed by Huỳnh Trọng Nghĩa (Tony Huỳnh)
