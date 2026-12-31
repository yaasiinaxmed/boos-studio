# Contributing to Boos Studio

Boos Studio is free and open source. You can contribute in English or Somali. You don’t need a background in software or architecture to help.

## Share a problem or idea

[Open an issue](https://github.com/yaasiinaxmed/boos-studio/issues/new) and describe what you wanted to do, what happened, and the steps to reproduce it. Include the design, plot dimensions, floor, browser and device when relevant. Use a sample plot and remove addresses, names, coordinates and private documents from attachments.

For translation suggestions, include the current wording, your suggested Somali or English label and where it appears. For a new house design, include a sketch you have permission to share, its approximate dimensions and the features that make it distinct.

## Submit a change

1. Fork the repository. Clone your fork and create a branch from `main`.
2. Install Node.js 22 or newer, npm and Google Chrome. Run `npm ci` and `npm run dev` to work locally at <http://localhost:3000>.
3. Keep the change focused. Add a regression test to [studio.spec.ts](studio.spec.ts) when behavior changes.
4. Stop the development server and run the checks below. Use a second terminal for the tests.
5. Open a pull request against `main`. Explain the user-visible change, link any related issue and list what you tested. For visual changes, include before and after screenshots.

In the first terminal, build the production app and serve it on the port used by Playwright.

```sh
npm run build
npm start -- -p 3150
```

In the second terminal, run the suite with the server still running.

```sh
npm test
```

## What to check

- For layout changes, compare the 2D plan and walkthrough on a house and an apartment. Check door openings, hallways and floor changes.
- For interface changes, try a narrow screen, keyboard navigation and both language settings.
- For calculations, include an example with expected metric units. Label estimated dimensions and document sources for real buildings.
- Keep the free editor usable without an account or paid API. Never commit credentials, real project exports or material you lack permission to distribute.

By submitting a contribution, you agree to share it under the project’s [ISC license](LICENSE). Keep existing attribution and include any required notices for third-party work.
