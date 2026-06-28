# Sweetpotato Decision Support Demo

A Next.js/Vercel prototype for a field-day demonstration: **Consistency Before Automation**.

This app has a landing page plus three prompt-driven tools:

1. **Which variety best fits this field?**
   - Inputs: N, P, K levels
   - Output: ranked variety-fit list using transparent prototype rules

2. **Predict harvest timing and irrigation need**
   - Inputs: planting date, NCEI station ID, latitude/longitude, GDD settings
   - Output: accumulated GDD, estimated threshold date, rainfall summary
   - Data: NCEI daily summaries + NWS forecast API

3. **Estimate skinning-risk window**
   - Inputs: planting/harvest date, variety, recent weather station, soil moisture, nutrient-risk flags
   - Output: low/moderate/high advisory with explanation

## Important field-day wording

This is a **ground-truthed, AI-assisted decision-support demonstration**, not a final recommendation tool. Version 1 is transparent and rule-based. It is structured so that validated field, greenhouse, gene expression, and grower-calibrated data can later replace or supplement the prototype rules.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Deploy to Vercel

1. Push this folder to GitHub.
2. Import the repository in Vercel.
3. Add an environment variable:

```bash
NWS_USER_AGENT="sweetpotato-decision-demo/0.1 (your-email@lsu.edu)"
```

4. Deploy.

## Notes on weather data

- NWS API is used for forecast data through `api.weather.gov/points/{lat},{lon}` and the returned `forecastHourly` endpoint.
- NCEI Access Data Service is used for historical daily summaries with station ID, start date, end date, and data types `TMAX,TMIN,PRCP`.
- Replace the default station ID with the nearest validated station for your field.

## Where to add real model outputs later

- Replace `data/varieties.json` and `lib/varietyFit.js` with model-calibrated variety-fit scores.
- Replace `lib/skinningRisk.js` with a validated model using periderm/skinning data.
- Add a future `/upload` page for grower-calibrated data once minimum dataset standards are defined.


## Vercel Web Analytics

This version includes Vercel Web Analytics page-view tracking.

Files changed:

- `package.json` includes `@vercel/analytics`
- `app/layout.js` imports `Analytics` from `@vercel/analytics/next`
- `<Analytics />` is added near the end of the root layout body

To use it:

1. In Vercel, open the project.
2. Go to Analytics / Web Analytics and enable it.
3. Commit and deploy this code.
4. Make sure the latest deployment is promoted to Production.
5. Visit the production site from a browser without an ad blocker, then check Analytics after data begins appearing.

This tracks page views. Custom events such as button clicks are available only on Vercel Pro/Enterprise plans.
