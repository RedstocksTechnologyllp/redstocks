# redstockstechnology.com

The website of Redstocks Technology LLP. Next.js, TypeScript and Tailwind, hosted on Vercel. Every page is ready made at build time.

## Run it

```
npm install
npm run dev
```

Before publishing:

```
npm run build
npm run lint
npm run typecheck
npm run lint:copy
```

`lint:copy` reads the built pages and checks the words against the house rules (no dashes, no hype, no advice).

## Add an article

Put one file in `content/research`, such as `steel_prices.mdx`. Join words in the file name with `_`. The file name becomes the address.

```
---
title: "The title"
date: "2026-12-27"
authors: "Name"
summary: "One line for the list."
---
The first paragraph.

## A heading

* A list item

> A quote

<Bars data="Steel 4.1 | Gas 5" />

Source: [Name of the source](https://example.com)
```

Newest articles come first. Add `early: true` to place one under "Where we started".

## Where things are

* `components/Home.tsx`: the words of the home page
* `lib/stage/stage.ts`: the moving Earth. Timings and places are at the top
* `lib/stage/shader.ts`: how the Earth, the shock and the factory are drawn
* `public/map`: the pictures. They are cached for a year, so give a changed picture a new name
* `components/ContactForms.tsx`: the two forms. They send only from the real domain

## Pictures

Factory photograph by Cinq1 on Unsplash. Fog filmed by Kelly on Pexels. Map pictures from NASA and Terrain Tiles.
