## Semantic HTML
Use tags that describe meaning: `<header>`, `<nav>`, `<main>`, `<article>`, `<button>`, `<form>`, `<label>`. Better accessibility, SEO and readability than `<div>` everywhere.

```html
<main>
  <h1>Orders</h1>
  <form>
    <label for="q">Search</label>
    <input id="q" name="q" type="search">
    <button type="submit">Find</button>
  </form>
</main>
```

> **In real projects:** Proper headings, buttons and labels make forms accessible and help SEO.

## Box model
Every element is content + padding + border + margin. `box-sizing: border-box` makes `width` include padding and border — set it globally.

> **In real projects:** Most "why is this 2px off" layout bugs come from margin, padding and border sizing.

## Flexbox and grid
```css
.toolbar { display: flex; gap: 8px; align-items: center; justify-content: space-between; }   /* one direction */
.cards   { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }  /* two directions */
```

> **In real projects:** Dashboards and card layouts are built with grid; toolbars and nav bars with flexbox.

## Responsive design
Mobile first, then widen with media queries; use relative units (`rem`, `%`, `fr`).

```css
.sidebar { display: none; }
@media (min-width: 900px) { .sidebar { display: block; } }
```

> **In real projects:** Over half of shopping traffic is mobile, so layouts must adapt to small screens.
