# LUMEN κ — Atlante delle costellazioni interiori

> Ogni nome è una stella che aspetta una mappa.

**LUMEN** è un piccolo osservatorio digitale creato per **Kappa**: un sito
statico, senza dipendenze, che unisce design editoriale, un cielo stellato
animato e un generatore interattivo di costellazioni.

Prima luce: **24 dicembre 2026**.

## Cosa contiene

- **Hero immersiva** — campo stellato su canvas con parallasse del puntatore,
  visuale orbitale animata attorno alla lettera κ e orologio di Roma in tempo reale.
- **Manifesto** — tre principi per collegare i punti luminosi della propria storia.
- **Le tre orbite** — Silenzio, Desiderio e Ritorno: tre carte con effetto tilt 3D.
- **Generatore di costellazioni** — ogni costellazione ha un nome e un verso
  generati al momento, si può arricchire cliccando sul cielo e scaricare come PNG.
- **Diario di luce** — frammenti rotanti da un taccuino orbitale e una linea
  del tempo astronomica.

## Tecnologia

HTML, CSS e JavaScript puri. Nessun framework, nessun build step, nessuna
risorsa esterna: apri `index.html` e il cielo si accende.

```
lumen-atlas/
├── index.html
├── assets/
│   ├── styles.css
│   └── app.js
└── README.md
```

## Pubblicarlo con GitHub Pages

1. Vai in **Settings → Pages** della repository.
2. In **Build and deployment**, scegli **Deploy from a branch**.
3. Seleziona il branch `main` e la cartella `/ (root)`, poi salva.
4. Dopo qualche istante il sito sarà online all'indirizzo
   `https://<utente>.github.io/lumen-atlas/`.

## Accessibilità

- Navigazione da tastiera con focus visibile e link «Salta al contenuto».
- Rispetto di `prefers-reduced-motion`: animazioni ridotte al minimo.
- Layout responsive da telefono a schermo grande.

---

*Nessuna stella è stata spostata per realizzare questo sito.*
