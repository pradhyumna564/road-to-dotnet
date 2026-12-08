## let, const, scope
`const` for values that won't be reassigned, `let` otherwise; avoid `var` (function-scoped, hoisted). `let`/`const` are block-scoped.

> **In real projects:** Bugs from `var` leaking out of loops are a classic in older codebases.

## Functions and closures
```js
const add = (a, b) => a + b;
function counter() { let n = 0; return () => ++n; }   // the inner function "closes over" n
const next = counter(); next(); next();                // 2
```

> **In real projects:** Event handlers remember the item they were created for.

## Promises and async/await
```js
async function loadOrders() {
  try {
    const res = await fetch('/api/orders');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (e) { console.error(e); return []; }
}
```

> **In real projects:** Calling your API from the browser without freezing the page.

## fetch and JSON
```js
await fetch('/api/orders', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
  body: JSON.stringify({ productId: 7, qty: 2 }),
});
```

> **In real projects:** Every SPA screen loads data with fetch and renders the JSON your API returns.

## DOM basics
```js
const list = document.querySelector('#orders');
list.innerHTML = '';
orders.forEach(o => { const li = document.createElement('li'); li.textContent = `#${o.id} — ${o.total}`; list.append(li); });
document.querySelector('#refresh').addEventListener('click', loadOrders);
```

> **In real projects:** Debugging front-end issues in DevTools needs a working idea of the DOM.

## Interview answers
- **== vs ===?** `==` converts types before comparing (`'1' == 1` is true); `===` compares value and type without conversion. Always use `===`.
- **What is a closure?** A function that remembers variables from the scope where it was created, even after that scope has finished.
