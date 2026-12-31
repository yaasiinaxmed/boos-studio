<div align="center">

<img src="public/boos-192.png" alt="" width="76">

# Boos Studio

**Design a home on your own plot. Walk through it before you build.**

*Qorshee gurigaaga oo ku dhex soco ka hor intaadan dhisin.*

[Open the free studio](https://boos.yasinahmed.xyz) · [Watch the demo](https://boos.yasinahmed.xyz/boos-demo.mp4) · [Contribute](CONTRIBUTING.md)

[![Animated preview of Villa Somalia, Dahab Tower, a furnished living room and a dimensioned floor plan](docs/preview.gif)](https://boos.yasinahmed.xyz/boos-demo.mp4)

**[Watch the full walkthrough with sound and captions](https://boos.yasinahmed.xyz/boos-demo.mp4)** · 56 seconds · [MP4 in this repository](public/boos-demo.mp4)

Created and developed by **[Yasin Ahmed](https://yasinahmed.xyz)**

</div>

Boos Studio is a **free, open-source** home design tool built for Somali plots. Start with the land you have, try a house or apartment design, and see how the rooms connect. It runs in your browser with no account, subscription or paid API.

## Try it in a minute

1. **Choose a design.** Pick **Villa Somalia** for a two-storey home or **Dahab Tower** for a 25-storey concept. There are six houses, four apartment designs and two towers.
2. **Fit it to your land.** Set the length, width, road sides and setbacks. The example plot in Yaaqshiid, Mogadishu measures 20 × 15 m. That’s 300 m², or **0.75 boos** using the studio’s 20 × 20 m reference.
3. **Make it yours.** Add a third floor under **House design**, try brick instead of limestone, or change the wall, trim and roof colors.
4. **Plan the rooms.** Choose **Plan rooms** to add bedrooms, bathrooms and a kitchen. Adjust hallway widths, stairs or an elevator. Open **2D Plan** to move a room, resize it or change its doorway.
5. **Walk inside.** Drag to look around and use the on-screen arrows or WASD to move. Choose **Design** to change the furniture and finishes in one room or throughout the building.

> **Before switching designs**, export anything you want to keep. Selecting another preset resets room edits and finishes. Use **Undo** to go back.

## Save and share

| What you want | Where to find it | File |
| --- | --- | --- |
| A floor plan with dimensions | **2D Plan → Export → Download SVG drawing** | SVG |
| A picture from the current angle | **3D View → Export → Download 3D render PNG** | PNG |
| A snapshot of the project settings | **Export → Download project JSON** | JSON |
| A description for an image or 3D tool | **AI prompt builder** | Text |

The studio saves one project in your current browser. Clearing site data removes it. JSON export is a snapshot only. The editor does not currently import it. Prompts are written locally and stay on your device unless you share them.

## Install on your phone or computer

Open [Boos Studio](https://boos.yasinahmed.xyz) and select **Install app**. On iPhone or iPad, open Safari and choose **Share → Add to Home Screen**. On Mac, Safari also offers **File → Add to Dock**. Launch once online to cache the editor for offline use.

The **EN / SO** switch changes key labels between English and Somali, including *Dherer* (length), *Balac* (width) and *Bedka* (area).

## Run locally

Use Node.js 22 or newer and npm. No environment variables or API keys are required.

```sh
git clone https://github.com/yaasiinaxmed/boos-studio.git
cd boos-studio
npm ci
npm run dev
```

Open <http://localhost:3000>. The app uses Next.js App Router, TypeScript, Tailwind CSS and Three.js.

| Directory | What lives there |
| --- | --- |
| [app](app) | Workspace, styles and install manifest |
| [components](components) | Design picker, plan editor, 3D viewport and walkthrough |
| [lib](lib) | Land calculations, layouts, building geometry, furniture and prompts |
| [types](types) | Project data types and defaults |

## Contribute

Somali translations, building designs, accessibility improvements and bug reports are welcome. [Read the contribution guide](CONTRIBUTING.md) for setup and tests, [report an issue](https://github.com/yaasiinaxmed/boos-studio/issues/new) or [browse open issues](https://github.com/yaasiinaxmed/boos-studio/issues).

## Model notes and credits

These are concept designs. The presets use illustrative interiors and estimated dimensions. Have a qualified local professional verify boundaries, structure, access and regulations before building. See the [planning guide](docs/planning.md) for measurement assumptions, design sources and editing limits.

The Villa Somalia model adapts the residence exterior from [Taalo](https://github.com/yaasiinaxmed/taalo) by [Yasin Ahmed](https://yasinahmed.xyz).

**© 2026 Yasin Ahmed** · [Portfolio](https://yasinahmed.xyz) · [GitHub](https://github.com/yaasiinaxmed) · [ISC license](LICENSE)

You can use, modify and redistribute the software for free, including for commercial projects. Keep the copyright and permission notices with your copies.
