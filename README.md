# Danilo Felisarta Jr. — Portfolio (Neuronix × Danilo)

Static portfolio built from the **Neuronix** Framer template design (`https://neuronix.framer.ai/`) populated with content from `https://automate-with-feli.lovable.app`.

**Key requirement satisfied:** all 8 workflows show their full description inline in a modal — **no redirects to lovable or external links**. Filter by Zapier / Make / n8n.

## Preview

```powershell
node serve.cjs
# open http://localhost:8931/
```

No build step required — plain HTML/CSS/JS. Deploy by uploading this folder to any static host (Netlify, Vercel, GitHub Pages, etc.).

## Also available: Vite + React version

The repo root is a Vite React build (Villo-inspired) with the same 8 inline workflow modals:

```powershell
& "C:\Program Files\nodejs\node.exe" "C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js" run dev
# or build
& "C:\Program Files\nodejs\node.exe" "C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js" run build
```

## Structure

- `index.html` — Neuronix sections: hero, trusted bar, solutions (4 cards), product overview (3 features), key benefits (tabs), how it works (4 steps), integration/stack, **work (8 workflows with filter + inline modal)**, pricing (3 tiers), why outperforms comparison, testimonials, FAQ, newsletter + contact, footer
- `styles.css` — Neuronix light design system (Inter + Instrument Serif italic, pills, gradients, marquee, pricing cards, dark workflow modal)
- `script.js` — scroll reveals (IntersectionObserver), marquee loop, mobile menu, benefit tabs, FAQ accordion, mailto forms, **workflow filter + inline modal with full `flow`, `flowDescription`, `description`, `capabilities` and `result` (no redirects)**
- `assets/` — project screenshots + resume
- `serve.cjs` — static server for preview
