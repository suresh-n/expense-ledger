# The Ledger

A personal expense tracker that runs entirely in your browser and stores your data in **your own Google Sheet**. No server, no accounts, no API keys in the code. Built to answer one question honestly: *what do I actually spend each month, and what does that mean for my financial independence (FI) corpus?*

- Log expenses in seconds with a **quick-add chat box** ("500 haircut today", "1,200 grocery upi yesterday, 80 tea").
- See a **dashboard**: monthly trend, category and payment-method breakdowns, and a live **FI corpus calculator** based on your real spending.
- **Export a ready-made report prompt** (one-page summary or full report) to paste into any AI assistant.
- Works on phone and laptop. Entries are queued locally if you are offline and synced later.

## How it works

```
Browser (index.html on GitHub Pages)  <--->  Google Apps Script web app  <--->  Google Sheet
        UI, chat parser, charts                 doPost = add rows                 your data
        local settings (localStorage)           doGet  = read rows
```

- `index.html` is the whole app (HTML, CSS and JavaScript in one file).
- `Code.gs` is the tiny backend you paste into your own Google Sheet.
- Your Sheet is the single source of truth. Your data never touches anyone else's server.

## Quick start

### 1. Get the code and host the app

1. **Fork** this repo (or clone it and push to a new repo of your own).
2. In your repo go to **Settings → Pages**. Under "Build and deployment" choose **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
3. After a minute your app is live at `https://<your-username>.github.io/<repo-name>/`.

Prefer to run it locally? Open `index.html` in a browser, or run `python3 -m http.server` in the folder and visit `http://localhost:8000`.

### 2. Create the Google Sheet backend

1. Create a new blank Google Sheet (any name, e.g. "Ledger Data"). **Leave it empty: do not add a header row.**
2. Go to **Extensions → Apps Script**, delete the starter code, and paste in the contents of [`Code.gs`](Code.gs).
3. Click **Deploy → New deployment**, click the gear icon, choose **Web app**, and set:
   - **Execute as:** Me
   - **Who has access:** Anyone
4. Click **Deploy** and authorise the permissions it asks for.
5. Copy the **Web app URL** (it looks like `https://script.google.com/macros/s/AKfycb.../exec`).

The script creates an `Entries` tab automatically. Columns are: date, amount, category, payment method, note.

### 3. Connect the app to your Sheet

1. Open your app URL and go to the **Settings** tab.
2. Paste the Web app URL into **Apps Script Web App URL** and click **Save URL**.
3. Add a test entry on the **Entry** tab, check it appears in **Ledger**, and confirm the row landed in your Sheet.

The URL is stored only in that browser's local storage, so paste it once on each device you use.

## Using the app

### Entry tab
- **Quick add:** type naturally and review the preview before adding.
  - Amounts: `500`, `1,200`, `₹80`, `2k`, `1.5 lakh`
  - Dates: `today`, `yesterday`, `2 days ago`, `last friday`, `5 nov`, `12/11`, `3rd`
  - Payment method words such as `upi`, `cash`, `card`, `net banking`, `neft` are picked up when present; otherwise the method selected in the form is used.
  - Several entries in one message are allowed, separated by commas, semicolons, `+`, `and` or new lines.
- **Manual form:** date, amount, category, payment method and an optional note. You can also add your own categories here.
- If you correct a suggested category, the app **learns** the keyword for next time (see Settings → Chat keywords).

### Ledger tab
Filter by month and category, see which entries are still pending sync, and **Export CSV**.

### Dashboard tab
- **FI snapshot:** average monthly spend, withdrawal rate (4.0%, 3.5% or 3.0%) and the estimated corpus.
  - Tick or untick the months counted in the average. By default only complete months are used (not the current month, and at least 15 days logged), so a few stray test entries do not distort your target.
  - The **Investment** category is excluded from spend by default, because money you invest is not money you consume.
- Monthly trend, category breakdown and payment-method breakdown, with an "Insight month" filter.

### AI report export (Dashboard, bottom panel)
Turns your data into a prompt plus a compact data pack you can paste into ChatGPT, Claude, Gemini or similar.

- **Month:** a single month, or **All months (full history)**.
- **Style:** a **one-page executive summary** (default) or a **full detailed report**.
- **Context box:** optional facts only you know (what a chit is, business vs personal costs, goals). Saved in your browser.
- **Prompt:** editable and saved per style. "Reset prompt" restores the default.
- **Copy for AI** or **Download .md**. The preview shows exactly what will be copied.

The data pack includes every entry with its note, month-by-month and category-by-month tables, core vs discretionary totals, a like-for-like comparison for a month in progress, your FI reference numbers, exact amounts with totals and a checksum, and **automatic data-quality checks** (possible duplicates, similar category names, unusually large entries, missing notes). Add `#oneoff` to a note to mark a lumpy expense.

### Settings tab
- **Category types:** mark each category as Core, Discretionary or Investment (not spending). Used by the FI average and the AI report.
- **Connection:** your Apps Script URL.
- **Chat keywords:** your own `word = Category` rules for the quick-add parser (for example `barber = Personal Care`).

## Privacy and security

- Your expense data lives in **your Google Sheet**. The app talks only to the Apps Script URL you provide (plus Google Fonts and the Chart.js CDN for display).
- Settings (Sheet URL, category types, FI month choices, prompts, context, learned keywords) and any not-yet-synced entries live in your **browser's local storage**. Clearing site data removes them (synced entries stay safe in the Sheet).
- **Treat the Web app URL as a password.** The deployment is set to "Anyone", so whoever has the URL can read and add rows. Do not commit it to the repo or share screenshots that show it. If it leaks, create a new deployment and use the new URL.
- The AI export **leaves the app when you paste it** into another service. Check the preview and only add context you are comfortable sharing.

## Updating the backend

If you change `Code.gs`, redeploy with **Deploy → Manage deployments → Edit (pencil) → New version → Deploy**. This keeps the same URL.

## Customising

All in `index.html`:

| What | Where |
|---|---|
| Default categories | `DEFAULT_CATS` near the top of the script |
| Keywords that auto-pick categories | `CATMAP` in the quick-add section |
| FI withdrawal rates and multipliers | the `swrSelect` dropdown in the Dashboard section |
| Currency and number format | the `fmt` and `fmtX` helpers (currently INR with Indian digit grouping) |
| Default AI prompts | `RPT_SUMMARY_PROMPT*` and `RPT_DEFAULT_PROMPT*` |

## Troubleshooting

| Problem | Fix |
|---|---|
| Nothing loads from the Sheet | Check the URL ends in `/exec`, the deployment is set to **Anyone**, and you authorised it. Use **Refresh from Sheet**. |
| A strange row with the date "date" | You added a header row. Delete it; the Sheet must contain only entry rows. |
| Entries stuck as "pending" | You are offline or the URL is wrong. They stay queued and sync when the connection works. |
| Dates off by one day | Use the provided `Code.gs`, which formats dates in the Sheet's own time zone. |
| Settings missing on a new device | Settings are per browser. Paste the Web app URL again; category types and keywords are set per browser too. |
| Changes to `Code.gs` have no effect | Deploy a **new version** of the existing deployment (see above). |

## Limitations

- Single user, no login. Anyone with your Web app URL can access the data.
- Reading data uses JSONP, because Google web apps do not send the headers a normal cross-site request needs. This is handled automatically.
- Designed for personal-scale data (thousands of rows), not heavy multi-user use.
