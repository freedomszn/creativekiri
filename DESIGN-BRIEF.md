# Creative Kiri — Fresh Start

Date: 30 Dec 2026
Status: Slate clean. First-round directions, previews and reference synthesis archived at `archive/2026-12-30-first-round/` and no longer governing the design.

## Core brief only

- Site: https://creativekiri.pages.dev/
- Purpose: mini portfolio and blog for Freedom Akpaeno, publishing articles.
- Standard: minimal, very high quality, expensive and classy feel, like a $100,000 design portfolio.
- Language: Swiss grid, modernism, minimalism, strong animation, striking UI.
- Method: real HTML/CSS/JS representations to look through. No generated design images.
- Live placeholder stays untouched until a direction is chosen and built.

## Open

- Fresh references or fresh research.
- New directions, shown in real code.
- Freedom selects before the full build.

## Direction chosen 30 Dec 2026

Freedom narrowed the scope: design in the filmstrip reference style, just his personal blog. Built as real HTML/CSS/JS at `blog.html`: grey surround with peeking cut forms, off-white canvas, tiny mono corner labels mirrored top and bottom, extreme negative space, draggable article filmstrip, one enlarged tilted plate that swaps on hover/tap and opens the article. Article reader, About and Contact views included. First article is the UNIUYO essay in full; other plates are marked forthcoming. Not deployed yet; live placeholder untouched pending Freedom's go.

## Stack correction 30 Dec 2026

Freedom directed: React with TypeScript, not plain HTML. The blog was rebuilt as a Vite React TypeScript app (`src/App.tsx`, `src/main.tsx`, `src/data/articles.ts`, `tsconfig.json`); the HTML version is archived at `archive/html-version/`. Build runs `tsc --noEmit && vite build` and passes. Standing rule recorded: no emoji in his app unless he asks; app source scanned clean. Not deployed yet.

## Correction 30 Dec 2026

Freedom does not approve the current strip design. It is archived at `archive/rejected-strip-design/` and must not be deployed. Scope narrowed further: just a blog, no details about him if possible. About and Contact views, his name, email, location and student details were removed from the active app chrome and metadata; only the writing remains. Next design needs his direction on what missed before another batch.

## Dribbble research 30 Dec 2026

Dribbble MCP is free (MIT, public read-only scope). Freedom's Dribbble account is ayyfreedom; free developer app "Creative Kiri Blog MCP" registered with callback https://agent.meta.ai/api/hatch/oauth/callback, 0 users. The secure connect page is policy-blocked in both cloud and in-app browsers, so OAuth connection was not completed and no credentials were transferred. Research was done directly in the signed-in Dribbble session instead.

Strongest references:
1. EDITORIAL - Website Concept (Blog), Tomasz Mazurczak: https://dribbble.com/shots/23474969-EDITORIAL-Website-Concept-Blog — oversized serif masthead, warm off-white, muted gold accent, tiny meta, narrow article column, one wide image break. Only complete transferable system.
2. Minimal blog design, Endrit Bajo: https://dribbble.com/shots/15257347-Minimal-blog-design — text-only dated index, hairlines, vertical year rail, no cards/thumbnails. Most Swiss/modernist.
3. Travertine Journal Index UI, Anubhav / Stellar UI: https://dribbble.com/shots/27660596-Travertine-Journal-Index-UI-Interior-Design-Website-Framer — cream/travertine warmth, large serif left, tiny metadata right, asymmetric pairing. Supplies expensive feeling.

Proposed synthesis: Travertine warmth and margins, EDITORIAL masthead and article column, Endrit text-only index. Blog only, no personal details, React TypeScript, no emoji. Awaiting Freedom's pick before building.

Freedom rejected all three Dribbble directions and the synthesis on 30 Dec 2026 ("none"). Do not build any of them. Awaiting what missed or a reference he likes.

Freedom picked reference 2 (Signal Stories magazine style) from the 10, Kiri built it in React TypeScript (cover wordmark, pill nav, forthcoming manifesto list, orange closing screen, quiet article column; CSS landscape, no photo, no personal details, no emoji), build passes, preview shown 30 Dec 2026. Freedom chose: keep as preview for now. Do not deploy until he says so. Coming soon remains live.

## Update 30 Dec 2026 evening
- Freedom clarified MCP purpose: search high-quality designs and replicate effectively; use whatever tool gives flexibility.
- Framer project Creative Kiri created free/unpublished, but Framer MCP is builder not reference search.
- One Page Love MCP used free/no account. Freedom picked reference 1 Felix Haas letter style.
- Signal Stories archived to archive/signal-stories-src. Felix-style React TS preview built: white, Geist, narrow 560px letter column, centred opening line, quiet index, forthcoming muted, no personal details, no emoji. Preview only, not deployed.
- regards.design free MCP connection requested; approval pending.
