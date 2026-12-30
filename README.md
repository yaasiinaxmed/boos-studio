# Boos Studio

[Open Boos Studio](https://boos.yasinahmed.xyz) · Developed by [Yasin Ahmed](https://yasinahmed.xyz)

Free browser-based land and home planning for Somali plots. Explore a site in 3D, try a house or apartment style, then sketch a room plan. No account, paid API or external AI service is required.

![Garden villa](public/styles/2.webp) ![Ocean apartments](public/styles/5.webp)

## Install the app

Open the [studio](https://boos.yasinahmed.xyz) and select **Install app**. On iPhone or iPad use Safari’s Share menu and **Add to Home Screen**. Launch once online to finish caching the editor and design previews. Saved projects stay in the current browser or app storage. The production service worker runs over HTTPS or localhost.

## Plan your first home

1. Open **Choose a design**. Pick one of six houses, four apartment designs or two towers. Changing designs replaces the finish, floors, unit count and room counts. Tower designs apply estimated site sizes. Switching back restores the prior plot. Plot sizes expand if needed to retain drawings. Use Undo to go back.
2. Set the plot size and roads. The sample site is Lot 1750 in Yaaqshiid, Mogadishu. It measures 20 × 15 m, with 300 m² of land, a 70 m perimeter and 0.75 boos. One boos here means 400 m².
3. Use **Plan rooms** to add bedrooms, bathrooms, kitchens, living rooms, dining rooms, offices, guest rooms and laundry rooms. House counts cover the whole house. Apartment counts apply to each unit. For example, two apartments per floor over nine floors gives 18 homes.
4. Select **Show my 2D plan** and change floors to review the architectural plan. Choose **Colors** to show room fills. Door swings, furniture, stair treads and window symbols are schematic. Use Layers to switch off Rooms to see footprint dimensions. Tap two points to draw a wall, room or measurement on the site. Select the tool again to cancel. Use **Select** to drag a room or tap it to resize, rename, recolor or delete it. Balanced width changes move the hall. Balanced depth changes redistribute rooms along one side of it. Free placement allows individual sizes and coordinates. The Layers panel lists the floor and drawings, with controls to edit their geometry. Generated room edits are specific to the floor and unit. The planner counts describe the starting template. Changing design resets generated room edits. Manual rooms are ground-floor overlays. Free placement can obstruct doors or disconnect a room.
5. Open **3D View** to orbit, pan, zoom or change lighting. Use **Edit project details** under **Plot settings** to change the lot and location. Switch EN / SO for key English and Somali labels.
6. Choose **Walk inside** to enter a room. Drag to look around, use WASD or hold the on-screen arrows to walk, and use the left and right keyboard arrows to turn. Choose **Hall** to face the shared corridor. On multiple floors, use **Elevator** in apartments or **Stairs** in houses, then the arrows to change levels. The floor menu jumps directly to a landing. Vertical transitions are simulated. These concept plans do not verify access, egress or code compliance. Tap the mini map or use the room menu to jump between homes. The center button returns you to the current room.
7. The footer shows live plot measurements, footprint and estimated blocks. Export a JSON snapshot, PNG render, SVG drawing or text prompt for an external tool.

## Scope and privacy

The app saves one project locally in this browser. Clearing site data removes it. JSON export is a snapshot only. Prompts are generated locally and never submitted automatically.

**Villa Somalia** adapts the [Taalo residence exterior](https://github.com/yaasiinaxmed/taalo/blob/main/presidency.js) to the current plot. Its dimensions and editable rooms are illustrative.

[Dahabshiil Real Estate](https://dahabshiil.realestate/developments/dahab-tower) lists 25 storeys for Dahab Tower and [Majesty](https://majestylimited.com/dahab-tower.html) reports 64,000 m² built up. The preset approximates these figures with a 68 × 54 m plot and five 64 × 50 m podium plates plus twenty L-shaped upper plates of 2,400 m² each. Gross estimates ignore corner rounding. The editable site dimensions, 3.2 m storey height and apartment divisions are assumptions. The original development is mixed-use. Cadani Tower 2 uses an illustrative 32 × 24 m site and 12 floors. Neither preset represents a measured survey. The walkthrough uses the editable plan. It adds illustrative windows, furniture and openings between adjacent rooms within each unit. Separate apartments, floors and disconnected rooms use direct navigation. Hand-drawn rooms appear on the ground floor. Standalone wall lines and measurements are excluded. Overlapping rooms can produce intersecting walls. Room layouts are approximate area allocations, before circulation, staircases, shared services and wall thickness. Manual drawings do not change estimates. This is a concept tool. Have a local professional verify boundaries, access, structure, regulations and costs before building.

Open **Walk inside → Design** to customize the interior. Choose a room, apartment, floor or the whole building. Each design starts with its own palette. A more specific style replaces the broader style, while individual color changes override only that color. **Reset selection** restores inherited settings. Furniture sets change the walkthrough and the plan symbols. Use the pencil to change a room’s name and dimensions. Choosing a building from the gallery starts a new interior and resets room edits.

The Villa Somalia salon and Dahab media lounge are original concepts. Saved projects retain existing room counts. Selecting a design again loads its new room mix.

In **Plan rooms**, choose a floor and then the apartment or house floor to customize. Adjust the counts and private hall width, or use the default template. **Between floors** switches the whole building between stairs, elevator and no vertical route. Shared corridors have their own width. The plan limits requested widths to fit the footprint. On the 2D plan or with the pencil in **Walk inside**, edit each room’s dimensions, door width and door position. Door position runs along the available shared wall.

Choose **House design → Floors → Custom** to enter 1–100 floors, counting the ground floor. Select **Apply** to rebuild the model.

Use **No streets** for a plot without roads. Set each minimum setback to zero independently or use **Use full plot** for 100% coverage. A wall needs 0.28 m of space in this model. Use Layers to position the house inside the available space. The material panel offers plaster, limestone, brick, timber and concrete, with separate colors for walls, trim, glass, roof and fence.

The footprint respects minimum setbacks. Gate priority is south, west, north, east. The 3.6 m gate needs 5 m of clear depth for the parking bay. Wall counts use 400 × 200 mm nominal block faces and 5% waste.

## Development

Use Node.js 22 LTS or newer and npm. Run `npm ci` followed by `npm run dev` and open http://localhost:3000. No environment variables are required.

- Next.js App Router, strict TypeScript, Tailwind CSS and Three.js
- `app/` contains the workspace and styling
- `components/` contains the gallery, room editor, SVG plan and WebGL viewport
- `lib/` contains calculations, design presets, room allocation, model geometry and prompts
- `types/land.ts` defines project data and defaults

For production checks run `npm run build`, then `npm start -- -p 3150`. Run `npm test` in another terminal with Chrome installed. Vercel serves the production site from the private GitHub repository.
