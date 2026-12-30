# Boos Studio

[Open Boos Studio](https://boos.yasinahmed.xyz) · Developed by **Yasin Ahmed**

Free browser-based land and home planning for Somali plots. Explore a site in 3D, try a house or apartment style, then sketch a room plan. No account, paid API or external AI service is required.

![Garden villa](public/styles/2.webp) ![Ocean apartments](public/styles/5.webp)

## Plan your first home

1. Open **Choose a design**. Pick one of four houses, four apartment designs or two towers. Changing designs replaces the finish, floors, unit count and room counts. Your land and manual drawings stay in place. Use Undo to go back.
2. Set the plot size and roads. The sample site is Lot 1750 in Yaaqshiid, Mogadishu. It measures 20 × 15 m, with 300 m² of land, a 70 m perimeter and 0.75 boos. One boos here means 400 m².
3. Use **Plan rooms** to add bedrooms, bathrooms, kitchens, living rooms, dining rooms, offices, guest rooms and laundry rooms. House counts cover the whole house. Apartment counts apply to each unit. For example, two apartments per floor over nine floors gives 18 homes.
4. Select **Show my 2D plan** and change floors to review the color-coded layout. Use Layers to switch off Rooms to see footprint dimensions. Tap two points to draw a wall, room or measurement on the site. Select the tool again to cancel. Use **Select** to drag a room or tap it to rename, recolor or delete it. Generated room edits are specific to the floor and unit. The planner counts describe the starting template. Changing design resets generated room edits. Manual drawings are independent ground-level overlays shared across the floor previews.
5. Open **3D View** to orbit, pan, zoom or change lighting. Open **Land analysis** to edit the lot details. Switch EN / SO for key English and Somali labels.
6. Choose **Walk inside** to enter a room. Drag to look around, use WASD or hold the on-screen arrows to walk, and use the left and right keyboard arrows to turn. Switch floors with the floor menu. Tap the mini map or use the room menu to jump between homes. The center button returns you to the current room.
7. Select a bottom metric for estimates, a five-year value scenario using your own price assumptions, and a verification checklist. Export a JSON snapshot, PNG render, SVG drawing or text prompt for an external tool.

## Scope and privacy

The app saves one project locally in this browser. Clearing site data removes it. JSON export is a snapshot only. Prompts are generated locally and never submitted automatically.

Dahab Tower and Cadani Tower 2 are reference-inspired concepts with editable 20- and 12-floor defaults. The walkthrough uses the rectangular 2D plan independently of the exterior silhouette. It adds illustrative windows, furniture and openings between adjacent rooms within each unit. Separate apartments, floors and disconnected rooms use direct navigation. Hand-drawn rooms appear on the ground floor. Standalone wall lines and measurements are excluded. Overlapping rooms can produce intersecting walls. Room layouts are approximate area allocations, before circulation, staircases, shared services and wall thickness. Manual drawings do not change estimates. This is a concept tool. Have a local professional verify boundaries, access, structure, regulations and costs before building.

The centered footprint respects minimum setbacks. Gate priority is south, west, north, east. The 3.6 m gate needs 5 m of clear depth for the parking bay. Wall counts use 400 × 200 mm nominal block faces and 5% waste.

## Development

Use Node.js 22 LTS or newer and npm. Run `npm ci` followed by `npm run dev` and open http://localhost:3000. No environment variables are required.

- Next.js App Router, strict TypeScript, Tailwind CSS and Three.js
- `app/` contains the workspace and styling
- `components/` contains the gallery, room editor, SVG plan and WebGL viewport
- `lib/` contains calculations, design presets, room allocation, model geometry and prompts
- `types/land.ts` defines project data and defaults

For production checks run `npm run build`, then `npm start -- -p 3150`. Run `npm test` in another terminal with Chrome installed. Vercel serves the production site from the private GitHub repository.
