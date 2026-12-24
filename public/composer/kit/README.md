# composer-kit

The message box for an agent app, and the conversation above it. The composer is five things: the field, `+` to attach, the model, a Captain switch, and send (Stop while it works). Status, spend and the plan belong in the thread. One JS file, one CSS file, no dependencies. MIT.

Try it and copy the code in the playground (`index.html` in the repo).

## Use it

```html
<link rel="stylesheet" href="composer-kit.css">
<script src="composer-kit.js"></script>

<div id="composer"></div>

<script>
  const composer = ComposerKit.create('#composer', {
    mentions: { files: [{ id: 'src/Field.tsx', label: 'Field.tsx', desc: 'src' }] },
    skills: [{ id: 'review', desc: 'Review the diff against the house rules' }],
  });
  composer.on('submit', payload => fetch('/api/agent', { method: 'POST', body: JSON.stringify(payload) }));
</script>
```

In React, create it in an effect and destroy it on unmount. The playground's React tab has the whole component.

## What it does

- `@` opens files (and agents or people, if you pass them). `/` opens skills. Both characters can be changed or turned off. A pick turns the typed text into one token that deletes as a unit.
- Paste a screenshot and it becomes an image attachment. Paste 30 or more lines, or a stack trace, and it becomes a log attachment instead of a wall of text. Files can be dropped or added from the `+` menu.
- The `+` menu groups Add, Context (connectors and skills) and Recent. Connectors carry their real logos and show their status: a switch when connected, Connect when they need sign-in, and the reason with an action when they fail.
- The model picker shows the model's name. Its list groups models by provider, each with the company's real logo, with a search field and an optional custom entry (name, endpoint, key; the key stays out of the payload).
- The Captain switch: on, the Captain plans and fans the work out to a swarm and decides its size; off, one agent takes it.
- The empty field says who gets it: "Ask the Captain", or "Ask Opus 5.5" (the model you picked) with the Captain off. Send is one 32px box that never moves: quiet while there is nothing to send, the ink block once there is, and the same block with a stop square while a turn runs (Enter sends with no animation). While a turn runs, send is Stop and the placeholder says "Add to the task". With the Captain on, what you add goes to it at once (`mode: 'steer'`). Without it, Enter queues the message; queued rows can be edited, reordered, sent now or removed.
- Edge cases each have a state: offline (messages wait), rate limited (a countdown), stopped, disabled, a failed upload with Retry that holds send until it is fixed, a file over the size limit, long text that fades at the scroll edge, and IME composition that never sends early.
- Light, dark or auto, an accent colour, and a corner radius.
- Every list is a listbox with arrow keys, Enter, Tab and Escape, and changes are announced to screen readers. At 560px and under, pickers open as bottom sheets and every target is at least 44px.

## The thread

`ComposerKit.thread(host, opts)` draws the conversation above the composer, in the same material. Bind it to a composer and each send becomes a turn; your `reply` runs the agent:

```js
const thread = ComposerKit.thread('#thread', { theme: 'auto' });
thread.bind(composer, async (payload) => {
  const turn = thread.agent({ label: 'Opus 5.5', model: 'Opus 5.5' });
  await turn.think(1200);
  await turn.tool({ kind: 'read', target: 'src/Field.tsx', body: { start: 112, lines: source } });
  await turn.say('Found it. `removeToken` detaches the node the caret was in.');
  await turn.diff({ file: 'src/Field.tsx', start: 114, lines: [['-', 'removeToken(sel.anchorNode);'], ['+', 'const after = removeToken(sel.anchorNode);']] });
  const { option } = await turn.ask({ text: 'Which branch?', options: ['fix/paste-keys', 'main'] });
  turn.done();
  composer.finish();
});
```

- `think`, `say`, `tool`, `diff`, `ask` and `fail` each return a promise, so a turn reads in order. Questions from the agent live here, in the thread, not in the composer.
- For the Captain: `state(name)`, `reason(text)`, `plan(tasks, { density })`, `swarm()`, `merge({ text, conflict })` and `route(text, to)`. On the thread: `pair(a, b)` and `handoff(from, to, text)`. Agent types each have a mark and a colour, in `ComposerKit.types`.
- Set `runFor: 0` on the composer when a thread drives the turns, and call `composer.finish()` at the end of each one so the queue drains.

## The payload

```js
{
  version: 1,
  text: '/review @Field.tsx drops a key after a paste',
  tokens: [{ kind: 'skill', id: 'review', range: [0, 7] }, { kind: 'file', id: 'src/Field.tsx', range: [8, 18] }],
  attachments: [{ kind: 'log', name: 'Pasted log', size: '214 lines' }],
  mode: 'send',
  skill: { id: 'review' },
  model: { id: 'opus-5-5' },
  captain: true,
  connectors: ['github', 'linear'],
}
```

## API

`ComposerKit.create(host, config)` returns the composer. Besides `payload()`, `focus()`, `clear()`, `look()`, `update()` and `destroy()` it has:

- `captain` and `setCaptain(on)`
- `setBusy(on, ms)`, `finish()`, `stop()` for your app's own turns, and `queue` / `clearQueue()`
- `setOffline(on)`, `limit(seconds)`, `setDisabled(on, reason)`, `note(kind, text, opts)`
- `attach(meta)`, `insertText(text)`, `pasteFile(file)`, `pasteText(text)`, `draft(id)`

`ComposerKit.brand(name)` returns the real logo for a provider or app name as an SVG string (sources in `BRANDS.md`).

Events: `change`, `submit`, `done`, `stop`, `queue`, `captain`, `attach`, `uploaded`, `connect`, `custommodel`. Types are in `composer-kit.d.ts`.

Any key you leave out keeps the kit's default. Passing `mentions` or `plus` replaces the default lists whole. Set `model`, `plus` or `captain` to `false` to remove that control.

## 1.0: what was removed

The composer used to carry a dashboard. 1.0 deletes it: the mic and `voice`, the effort label and `model.effort`, the Captain panel (swarm size, autonomy, budget, agent types) and its object form of `captain`, the token and spend meter (`meter`, `spend()`), the Working timer, the context row (`context`), the routing pill (`ping`, `payload.to`), the question card (`questions`, `ask()`), the `send`, `density`, `glass` and `depth` look options, `attachments.recording`, model `context` and `price` hints, and `setBusy`'s `who` argument.
