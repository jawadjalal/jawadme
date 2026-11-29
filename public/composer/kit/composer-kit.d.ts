// composer-kit 0.5 types. MIT.
export interface Item { id: string; label?: string; desc?: string; meta?: string; avatar?: string; icon?: string }
export type Mark = 'eye' | 'nib' | 'flask' | 'bolt' | 'lens' | 'shield' | 'leaf' | 'cube' | 'captain';
export interface Agent extends Item { status?: 'running' | 'idle'; glyph?: Mark; color?: string }
export interface Skill { id: string; desc?: string; /** Shown in mono at the row's end, e.g. '⌘⇧R'. */ shortcut?: string }
export type Mode = 'send' | 'queue' | 'steer' | 'notify';

export interface ContextSlot {
  id: string;
  label: string;
  heading?: string | ((ctx: Record<string, string>) => string);
  /** A list, a function of the other slots, or a map keyed by the slot named in dependsOn. */
  options: Array<Item | string> | ((ctx: Record<string, string>) => Array<Item | string>) | Record<string, Array<Item | string>>;
  dependsOn?: string;
  default?: string;
  align?: 'start' | 'end';
  hideNarrow?: boolean;
  icon?: string;
}

export interface ModelOption extends Item {
  /** Models are grouped under their provider. Anthropic/Claude, OpenAI, Google/Gemini, xAI, Mistral and DeepSeek get their real logos; others a pixel mark. */
  provider?: string;
  /** Shown as a hint on the right, for example '1M'. */
  context?: string;
  /** Shown next to the context, for example '$$'. */
  price?: string;
}

export interface Connector {
  id: string;
  label: string;
  /** What it can read, shown under the name. */
  scope?: string;
  status?: 'connected' | 'auth' | 'error';
  /** The message shown when status is 'error'. */
  error?: string;
  /** The action beside the error, for example 'Sign in' for an expired token. Default 'Retry'. */
  errorAction?: string;
  /** On for this message. */
  on?: boolean;
  icon?: string;
}

export interface Question {
  text: string;
  options?: Array<string | { id?: string; label: string; desc?: string }>;
  /** false hides the "type your own answer" line. */
  allowText?: boolean;
}
export type Answer = { option: string } | { text: string } | null;

export interface ComposerConfig {
  look?: {
    theme?: 'light' | 'dark' | 'auto'; accent?: string;
    /** inline: at the end of the model row. notch: cut into the corner, only with a context row. round: an inline circle. */
    send?: 'inline' | 'notch' | 'round';
    density?: 'regular' | 'compact'; placeholder?: string; width?: number;
    /** Corner radius of the shell in px; inner parts step down from it. */
    radius?: number;
    /** 0 to 1: how much the shell and menus frost what is behind them. */
    glass?: number;
    /** 0 to 1: how deep the well, pickers and tray sit. */
    depth?: number;
  };
  triggers?: { mention?: string | false; skill?: string | false };
  mentions?: { agents?: Agent[]; files?: Item[]; people?: Item[] } | false;
  skills?: Skill[];
  attachments?: {
    image?: boolean; file?: boolean; log?: { minLines: number } | false; recording?: boolean;
    /** Larger files show as a failed tile instead of uploading. Default 25. */
    maxMB?: number;
    /** Your upload. Resolve to finish the bar (optionally with { url }), reject to show Retry. */
    upload?: (file: File) => Promise<{ url?: string } | void>;
  } | false;
  ping?: { modes: Mode[] } | false;
  model?: {
    options: ModelOption[]; default?: string;
    /** Reasoning effort levels, shown as a segmented row under the list. */
    effort?: string[]; defaultEffort?: string;
    /** Adds "Add a custom model": name, endpoint and key. The key never enters the payload. */
    custom?: boolean;
    /** A search field at the top. Defaults to on with more than four models. */
    search?: boolean;
  } | false;
  /** The mic in the model row: tap to toggle, hold to talk. */
  voice?: boolean | {
    /** Your speech-to-text. Without it the browser's SpeechRecognition is used where there is one. */
    transcribe?: (audio: Blob) => Promise<string>;
    maxSeconds?: number;
    /** A canned transcript instead of the microphone, for demos. */
    simulate?: boolean; demoText?: string;
  } | false;
  /** While a turn runs, Enter queues the message; queued rows can be edited, reordered, sent now or removed. */
  queue?: boolean;
  /** Lets composer.ask() show a question card. */
  questions?: boolean;
  context?: ContextSlot[];
  plus?: { connectors?: Connector[]; recent?: Array<Item & { kind?: 'doc' | 'log'; size?: string; first?: string }> } | false;
  /** Called when a connector needs sign-in or a retry. Resolve when it is connected. */
  onConnect?: (c: Connector) => Promise<void> | void;
  onSubmit?: ((payload: Payload) => void) | null;
  /** A lead that plans and fans the work out to a swarm. The toolbar gets a Captain control: swarm size, autonomy, budget and agent types. */
  captain?: false | { on?: boolean; sizes?: number[]; size?: number; autonomy?: Autonomy; budgets?: number[]; budget?: number; types?: AgentType[]; allTypes?: AgentType[] };
  /** Tokens and spend by the model picker; fed with composer.spend(). */
  meter?: false | { always?: boolean; budget?: number };
  /** Fill a pasted link's card yourself; false keeps pasted URLs as text. */
  unfurl?: false | ((url: string) => Promise<{ title?: string; site?: string; desc?: string } | null> | { title?: string; site?: string; desc?: string } | null);
  /** How long a sent turn runs before the kit ends it, in ms. 0: your app ends it with setBusy(false). */
  runFor?: number;
}

export interface Token { kind: 'agent' | 'person' | 'file' | 'skill' | 'connector'; id: string; range: [number, number] }
export type Autonomy = 'ask' | 'risk' | 'full';
export type AgentType = 'review' | 'tests' | 'build' | 'research' | 'security' | 'docs' | 'design' | 'ship' | (string & {});
export interface Payload {
  version: 1;
  text: string;
  tokens: Token[];
  attachments: Array<{ kind: 'image' | 'file' | 'log'; name: string; size: string; url?: string }>;
  to: Array<{ id: string; kind: 'agent' | 'person' }>;
  mode: Mode;
  /** true when this message waited in the queue and was sent when the turn before it ended. */
  queued?: boolean;
  /** Present when the Captain leads: the swarm it may start. */
  captain?: { size: number; autonomy: Autonomy; budget: number; types: AgentType[] };
  skill?: { id: string };
  model?: { id: string; effort?: string };
  context?: Record<string, string>;
  /** Connectors that are connected and on for this message. */
  connectors?: string[];
}

export type NoteKind = 'offline' | 'limit' | 'stopped' | 'error' | 'mic' | 'disabled' | 'info';

export interface Composer {
  el: HTMLElement;
  readonly config: ComposerConfig;
  payload(): Payload;
  focus(): void;
  clear(): void;
  setTheme(theme: 'light' | 'dark' | 'auto'): void;
  /** Change only the look; radius, glass and depth ease to their new values. */
  look(next: ComposerConfig['look']): void;
  update(next: ComposerConfig): void;
  pasteFile(file: File, label?: string): void;
  pasteText(text: string): void;
  insertText(text: string): void;
  attach(a: { kind?: 'image' | 'file' | 'log'; name: string; size?: string; bytes?: number; url?: string; fail?: number; error?: string; first?: string }): void;
  /** An agent asks. Resolves with one answer per question. */
  ask(questions: Question | Question[], opts?: { from?: string }): Promise<Answer[]>;
  /** Tokens and dollars so far; the meter warns at 80% of the budget and emits 'budget' when it is reached. */
  spend(o: { usd?: number; tokens?: number }): void;
  readonly captain: { on: boolean; size: number; autonomy: Autonomy; budget: number; types: AgentType[] } | null;
  setCaptain(next: Partial<{ on: boolean; size: number; autonomy: Autonomy; budget: number; types: AgentType[] }>): void;
  /** Keep a draft per thread: saves the field under the current id and restores this one's. */
  draft(id: string): void;
  /** Your app's turn: the send button becomes stop and follow-ups queue behind it. */
  setBusy(on: boolean, who?: string, ms?: number): void;
  finish(): void;
  stop(): void;
  readonly queue: Payload[];
  clearQueue(): void;
  setOffline(on: boolean): void;
  /** Rate limited for this many seconds; a countdown shows and send waits. */
  limit(seconds: number): void;
  setDisabled(on: boolean, reason?: string): void;
  note(kind: NoteKind | null, text?: string, opts?: { action?: string; onAction?: () => void; ms?: number }): void;
  voice(on?: boolean): void;
  on(event: 'change' | 'submit' | 'done' | 'stop', fn: (p: Payload) => void): Composer;
  on(event: 'queue', fn: (q: Payload[]) => void): Composer;
  on(event: 'answer', fn: (a: { index: number; question: Question; answer: Answer }) => void): Composer;
  on(event: 'answers', fn: (a: Answer[]) => void): Composer;
  on(event: 'attach' | 'uploaded', fn: (a: { kind: string; name: string; size: string }) => void): Composer;
  on(event: 'connect', fn: (c: Connector) => void): Composer;
  on(event: 'custommodel', fn: (m: ModelOption & { endpoint: string; key: string }) => void): Composer;
  destroy(): void;
}

/** A line of a tool's detail: a plain string, or [sign, text] for a diff ('+', '-' or ' '). */
export type ThreadLine = string | ['+' | '-' | ' ', string];
export interface ToolCall {
  kind: 'read' | 'edit' | 'run' | 'search' | 'write';
  /** The file, command or query, shown in mono. */
  target?: string;
  /** How long the call runs before it says what it did, in ms (900 by default). */
  ms?: number;
  /** Open the detail when the call is done. */
  open?: boolean;
  /** Replaces the summary on the right (lines read, +added -removed, the run's status). */
  meta?: string;
  body?: { lines?: ThreadLine[]; start?: number; status?: string; count?: string; found?: string };
}
export interface ToolRow { el: HTMLElement; open(): void; close(): void }
export interface SwarmAgent { id: string; type: AgentType; ms?: number; fail?: boolean; retryMs?: number; ms2?: number; log?: { kind: string; target?: string }[] }
export interface SwarmTask { title: string; type?: AgentType; file?: string; agents: SwarmAgent[] }
export interface SwarmConflict {
  text: string; question: string; options: (string | { label: string; desc?: string })[];
  a: { id: string; type: AgentType; note?: string; lines: string[]; start?: number };
  b: { id: string; type: AgentType; note?: string; lines: string[]; start?: number };
  settled?: (answer: { option: { label: string } }) => string;
}
export interface AgentTurn {
  el: HTMLElement;
  /** "Thinking" with the seconds, then "Thought for Ns". */
  think(ms?: number): Promise<void>;
  /** Streams a paragraph a word at a time. `code` and **bold** are kept whole. */
  say(text: string, opts?: { cps?: number }): Promise<void>;
  /** A tool call row that runs, then says what it did; consecutive calls share one inset band. */
  tool(call: ToolCall): Promise<ToolRow>;
  /** A change set shown in full, with its file and counts. */
  diff(d: { file: string; lines: ThreadLine[]; start?: number; ms?: number }): Promise<void>;
  /** A question with numbered answers; the digit keys answer it too. Folds down to the answer. */
  ask(q: { text: string; options: (string | { label: string; desc?: string })[] }, host?: HTMLElement): Promise<{ index: number; option: { label: string; desc?: string } }>;
  /** The lead's state, each with its own 12-pixel motion. */
  state(name: 'thinking' | 'planning' | 'delegating' | 'waiting' | 'reviewing' | 'merging' | 'done'): void;
  /** Reasoning streams dimmed under a Thinking header with a live timer, then folds to "Thought for Ns". */
  reason(text: string, opts?: { ms?: number; cps?: number }): Promise<void>;
  /** The plan as numbered rows; swarm() fans each row out into a lane of agents. */
  plan(tasks: SwarmTask[], opts?: { density?: 'calm' | 'standard' | 'mission' }): Promise<void>;
  /** Every agent starts in a ripple, works, and finishes, fails or retries; click one to read its log. */
  swarm(opts?: { stagger?: number }): Promise<void>;
  /** Results come back; a conflict between two agents asks you one question. */
  merge(opts?: { text?: string; ms?: number; conflict?: SwarmConflict }): Promise<unknown>;
  /** A message sent while the swarm ran, and the agent it went to. */
  route(text: string, to?: { id: string; type?: AgentType }, opts?: { why?: string; ms?: number }): Promise<void>;
  /** A step that failed: what happened, and Retry. Resolves when it is retried. */
  fail(text: string, opts?: { action?: string; after?: string }): Promise<void>;
  /** Answers the open question by index, as if it were clicked. */
  pick?(index: number): void;
  /** Retries the failed step, as if Retry were clicked. */
  retry?(): void;
  /** The footer: how long it worked and what changed. */
  done(opts?: { ms?: number }): void;
}
export interface Thread {
  el: HTMLElement;
  user(text: string, opts?: { tag?: string; tagIcon?: 'queue'; atts?: { kind: string; name: string }[] }): HTMLElement;
  agent(who?: { label?: string; model?: string; id?: string; type?: AgentType }): AgentTurn;
  /** Two agents at once, side by side (stacked on phones). */
  pair(a: { label?: string; model?: string; id?: string; type?: AgentType }, b: { label?: string; model?: string; id?: string; type?: AgentType }): [AgentTurn, AgentTurn];
  /** One agent hands the work to another. */
  handoff(from: { label?: string; id?: string; type?: AgentType; model?: string }, to: { label?: string; id?: string; type?: AgentType; model?: string }, text?: string): Promise<void>;
  /** Drops every turn; anything still streaming stops. */
  clear(): void;
  scrollToEnd(ms?: number): void;
  setTheme(theme: 'light' | 'dark' | 'auto'): void;
  /** Each send from the composer becomes a user turn (steers and queued sends say so); reply runs your agent. */
  bind(composer: Composer, reply?: (p: Payload, thread: Thread) => void): Thread;
  destroy(): void;
}

export interface ComposerKitApi {
  version: string;
  create(host: HTMLElement | string, config?: ComposerConfig): Composer;
  /** The conversation above the composer: user turns, streamed replies, tool calls, diffs, questions and retries. */
  thread(host: HTMLElement | string, opts?: { theme?: 'light' | 'dark' | 'auto'; agent?: { label: string; model?: string }; density?: 'calm' | 'standard' | 'mission' }): Thread;
  /** Agent types: label, glyph and colour. */
  types: Record<string, { label: string; glyph: string; color: string }>;
  /** A pixel mark for an agent or person, as an SVG string. */
  mark(item: Agent & { kind?: 'agent' | 'person' }, size?: number): string;
  /** The real logo for a provider or app name (Claude, OpenAI, Gemini, xAI, GitHub, Slack...), as an SVG string, or '' when there is none. */
  brand(name: string): string;
  defaults: ComposerConfig;
  manualClock(): void;
  advance(ms: number): void;
}

declare global { interface Window { ComposerKit: ComposerKitApi } }
