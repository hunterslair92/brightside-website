# Brightside Electric and Construction

Website for Brightside Electric LLC and Brightside Construction LLC in Coldspring, Texas.

- `/` shows both companies.
- `/electric` and `/construction` each show one company.

```bash
npm install
npm run dev
npm run build
npm run preview
```

The build writes `index.html`, `electric.html`, and `construction.html`. Each has its own title, share card, and structured data. `vercel.json` maps the routes to those files.

## Add job photos and Google reviews

Edit `src/data/media.ts`. Put photos under `public/work/`, then add one entry per photo with `src`, `alt`, `caption`, `town`, and `scope`. Set `googleReviewsUrl` to the Google Business Profile link. Both sections stay hidden until they have real data.

## Estimate form

The form has no server. It prepares an email, a text, or copied text for the visitor to send. The visitor attaches photos by hand or uses the phone's share sheet.

## Share cards

`scripts/share-cards.mjs` draws the 1200x630 cards in `public/` from the logos in `public/logos/final/`. Setup steps are at the top of that file.

## Credits

ZIP code data in `src/data/zips.js` is from [GeoNames](https://www.geonames.org/), CC BY 4.0. Barlow and Barlow Condensed use the SIL Open Font License in `public/fonts/OFL.txt`. Map imagery is from Esri.

Design rules are in `DESIGN.md`.
