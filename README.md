# Boos Studio

A browser-based concept planner using Next.js App Router, TypeScript, Tailwind CSS and Three.js. No API keys or paid services. Use Node 22 LTS or newer, run `npm ci` and `npm run dev`, then open http://localhost:3000. For production use `npm run build` and `npm start`.

## Workflow

- Edit the lot header and properties. Length runs east–west and width north–south. Dimensions are in metres. Minimum setbacks constrain the centered footprint. Plot resizing respects existing drawing endpoints.
- The first selected road in south, west, north, east priority gets a 3.6 m gate. A parking space needs 5 m clearance.
- In 2D Plan, choose a drawing tool and tap two points. Re-select the tool to cancel. Use Erase on an item or undo. Room and wall drawings are ground-level additions. Hide House in Layers to inspect them independently. A solid mass represents the main building. Drawings do not change the massing estimates.
- Select any bottom metric for block estimates, compounded land value scenarios and a verification checklist. Estimates exclude custom partitions. These are planning aids. Obtain local professional review before purchase or construction.
- Switch EN / SO for key architectural labels. The map is schematic. It has no cadastral or geolocation data.
- One project autosaves in local browser storage. Export JSON for a data snapshot, SVG from either drawing view, PNG from the WebGL canvas, or text prompts for external tools. No prompt is sent automatically. Clearing site data removes the saved project.

## Tests

Run `npm start -- -p 3150` after building. In a second terminal run `npm test` with Google Chrome installed. Tests cover the default plot calculations, setback limits, valuation, drawing, persistence, layer changes, camera selection, bilingual labels and prompt download.
