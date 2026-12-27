/*
 * End-to-end test of the web app: the production build in real Chrome, with
 * the real Forge engine. No stand-ins.
 *
 *   npm run test:e2e                 build, then test
 *   npm run test:e2e -- --no-build   test the existing dist/
 *   npm run test:oryx -- --no-build   ORYX web navigation and stored records; desktop/touch emulation only
 *   npm run test:e2e -- --no-build --responsive-only all routes/overlays at eight sizes, normal real Play prewarm
 *   npm run test:e2e -- --no-build --replay-only  imported recorded snapshots, library/file/retention checks
 *   npm run test:e2e -- --no-build --table-only   complete table checks at all eight sizes, no fresh engine boot
 *   npm run test:e2e -- --no-build --drag-only    playing by dragging in two real games (mouse, touch; prompt 46)
 *   npm run test:e2e -- --no-build --opponent-only following the AI's turn in two real games (tempo, "Weiter", layouts; prompt 49)
 *   npm run test:e2e -- --no-build --starthand-only the start hand and browsing the hand: recorded scene at eleven sizes, two real games (prompt 50)
 *   npm run test:e2e -- --no-build --lands-only   land plays and refusal hints: recorded scenes at eleven sizes, two real games (prompt 51)
 *   npm run test:e2e -- --no-build --report-only  the match report: recorded game at five sizes, one real game on a phone (prompt 62)
 *   npm run test:e2e -- --no-build --jumpstart-only the mode from the deck: Jumpstart halves on the play page at phone, foldable and desktop sizes, one real Jumpstart game (prompt 61)
 *   npm run test:e2e -- --no-build --help-only    contextual help on recorded/built scenes, no engine boot
 *   npm run test:e2e -- --no-build --history-only recorded Forge history and current sources only
 *   npm run test:e2e -- --no-build --zones-only   visible zones, piles and DFC inspection only
 *   npm run test:e2e -- --no-build --combat-only  small, sequential table checks; no engine boot or full suite
 *
 * Environment: OPENMANA_CHROME (default: Playwright's Chrome for Testing, as
 * the engine tests use). Report and screenshots: reports/e2e/.
 *
 *  1. HTTP: every response of `vite preview` carries the isolation headers,
 *     deep links fall back to the app, the engine is served with the right
 *     types; the dev server serves the engine the same way, and the engine
 *     boots through it.
 *  2. Every surface at phone, tablet and desktop size: renders, is
 *     cross-origin isolated, no console errors or failed requests, no
 *     horizontal overflow, the right navigation for the size, no serious
 *     accessibility violations (axe-core), a screenshot.
 *  3. The engine: nothing of it is loaded before the player asks; "Engine
 *     laden" boots the real engine to engine.ready (phone and desktop); it
 *     can be stopped again.
 *  4. PWA: Chrome reads the manifest without errors and reports no
 *     installability errors.
 *  5. Without COOP/COEP the app says the browser cannot run the engine and
 *     never downloads it.
 *  6. Local data in Chrome's real IndexedDB: a fresh database, loading a
 *     backup (merge), data surviving a reload, saving a backup (download)
 *     and loading it into a second, empty browser profile (same records),
 *     refused files, damaged records found and removed, another tab
 *     upgrading the database, site data cleared while open; and quota
 *     awareness with DevTools' quota override (localDataQuota). Off
 *     OpenMana's real address the ORYX cloud stays inactive: no settings
 *     card, nothing in Web Storage.
 *  7. Card data: the card catalog is served like the engine (preview and dev
 *     server), nothing of it or of Scryfall is loaded before the player
 *     asks; installing it from the settings into the real IndexedDB (as the
 *     preview server sends it, unpacked by the browser, and as Vercel would,
 *     gzip), stopping and resuming, a damaged download refused; looking cards
 *     up with real pictures from Scryfall under COEP (German, the back of a
 *     double-faced card, English only, no Scryfall data, pictures offline);
 *     an image without CORS mode is blocked (why card-picture.tsx sets it);
 *     phone layout; axe-core.
 *  8. Deck import: from the decks page, the card data set up on the import
 *     page, then real Arena lists - English (every kind of card, Arena's set
 *     codes, a companion, resolved without asking Scryfall), German (German
 *     names, an ambiguous old translation chosen by the player, a printing
 *     that decides through Scryfall's real API, a French name identified by
 *     its printing, a card Forge does not know left out), a Commander list
 *     opened as a text file - checked, saved, found again after a reload and
 *     read back from IndexedDB; phone layout and axe-core. Then every saved
 *     deck is handed to the real Forge engine (WebAssembly in Node): Forge
 *     accepts every name, the game starts with exactly these cards and ends
 *     when the player concedes.
 *  9. Deck library, on the imported decks: the list (search by a German card
 *     name, format, order - kept in the address across a reload), a deck's
 *     details (parts, language, pictures of the named printings through
 *     Scryfall's real API, a card's full view), rename, export (clipboard and
 *     real downloads; the list imported again gives the same deck without a
 *     question to Scryfall), duplicate, import a deck's list again (the
 *     earlier choice kept, confirmed, same id), delete (confirmed; its
 *     deletion mark for the ORYX cloud merge in IndexedDB), choosing
 *     the decks for a game (random, another format, a mirror match, kept
 *     after a reload), axe-core; on a phone with touch the action bars above
 *     the tab bar and 44 px targets. The decks as they end up are the ones
 *     handed to the engine (8).
 * 10. Game session, on these decks in the browser with the real engine:
 *     opening "Spielen" prewarms the engine without a click; a Commander game
 *     and a Constructed game against a random deck start and show Forge's
 *     state and first decision (German); the game keeps running while the
 *     player moves around the app; conceding asks first and ends in
 *     "Verloren"; the spent engine goes and a fresh one is prewarmed; never
 *     two engines at once; reloading asks first and ends the game. In a fresh
 *     profile: an engine download that fails (the prewarm and the start show
 *     why, a retry plays), a deck with a card Forge does not know (Forge's
 *     report; the same engine plays the next game). On a phone: no overflow,
 *     touch sizes, the result's action bar above the tab bar. axe-core on
 *     every state. Playing by dragging (prompt 46, dragInRealGame): in fresh
 *     games with the mouse (desktop) and a thumb (phone) a land and Shock
 *     are dragged onto the battlefield - the land is played, Shock is cast
 *     and Forge asks for its target -, while a card taken back, a cancelled
 *     drag and a card Forge does not mark playable send nothing.
 * 11. Preferences (prompt 12), in a fresh profile with these decks: the AI
 *     profile (Forge's four verified profiles and random, saved at once)
 *     reaches Forge - the running game shows the profile Forge confirmed;
 *     random draws one per game; the card language English shows the cards
 *     in English and boots the engine with English cards in Forge's texts
 *     (the real engine reports it), switching back replaces the warm engine
 *     (never two at once); dialogs animate by default and not with the
 *     setting, nor on a device that asks for less motion; the diagnostics
 *     report names every version and is copied as shown; on a phone every
 *     option is a 44 px target. axe-core on every state.
 * 12. The game table (prompt 13): the live games of 10 on the table - the
 *     whole screen without the app's frame, every region in view, the page
 *     never scrolls, the player's hand face up with real pictures, the AI's
 *     hand only as backs, the commander in the command zone, the table's menu
 *     around the app and back, conceding from the menu; resizing the window
 *     and turning the phone re-lay the table without touching the game. And
 *     recorded real states of the engine's test games (full battlefields,
 *     piles, a stack, blockers, fourteen attackers, the command zone) in the
 *     real table at eight sizes (tableHarness), each with axe-core. The
 *     table's layout classes (prompt 36): at those sizes, the foldable's
 *     three and the borders 3:4 and 13:10, useTableLayout(), the CSS
 *     variants hoch:/quadrat:/breit: and the browser's media queries name
 *     the layout docs/design/SPIELTISCH.md gives the size.
 * 13. The ORYX cloud on OpenMana's real address (Playwright serves the build
 *     as https://openmana.oryx.quest; the ORYX cloud is a stand-in): a guest
 *     sees the card and sends nothing; connecting leaves for the consent page
 *     with PKCE; coming back exchanges the code, cleans the address, says
 *     so and merges this device's decks with the cloud's; a changed AI profile goes
 *     up, a setting of the device never, recorded matches never;
 *     disconnecting keeps the data. On a 360 px phone the card fits. axe-core.
 */
import { createRequire } from "node:module"
import { createHash, randomUUID } from "node:crypto"
import fs from "node:fs"
import http from "node:http"
import os from "node:os"
import type { AddressInfo } from "node:net"
import path from "node:path"
import { gunzipSync, gzipSync } from "node:zlib"
import { chromium, type Browser, type BrowserContext, type CDPSession, type ConsoleMessage, type Locator, type Page, type Request, type Route } from "playwright-core"
// The real ORYX cloud and *.vercel.app resolve to nowhere in every browser this run starts: requests sent while a page
// is left (keepalive) bypass page.route and would otherwise reach Supabase (2026-09-26, refused there with 401).
const NO_REAL_CLOUD = "--host-resolver-rules=MAP fellumrfugohnnvtxxye.supabase.co 0.0.0.0, MAP *.vercel.app 0.0.0.0, MAP oryx.quest 0.0.0.0, MAP *.oryx.quest 0.0.0.0"
import { build, createServer, preview } from "vite"
import { PROTOCOL_VERSION } from "../../engine/protocol/src/generated/constants.ts"
import { SCHEMA_VERSION } from "../../src/storage/generated/constants.ts"
import { TABLE_LAYOUT_QUERIES, TABLE_LAYOUTS, tableLayoutOf, type TableLayout } from "../../src/game/table/table-layout.ts"
import { ISOLATION_HEADERS } from "../../vite/isolation-headers.ts"
import { graphicsArgs } from "../browser-args.ts"
import { playDeck, type StoredDeck } from "./engine-decks.ts"
import { battlefieldPoint, cardPoint, dragCard, playGame, readTable } from "../readiness/player.ts"

const root = path.resolve(import.meta.dirname, "../..")
const dist = path.join(root, "dist")
const responsiveOnly = process.argv.includes("--responsive-only")
const oryxOnly = process.argv.includes("--oryx-only")
const replayOnly = process.argv.includes("--replay-only")
const combatOnly = process.argv.includes("--combat-only")
const zonesOnly = process.argv.includes("--zones-only")
const historyOnly = process.argv.includes("--history-only")
const helpOnly = process.argv.includes("--help-only")
const tableOnly = process.argv.includes("--table-only")
const dragOnly = process.argv.includes("--drag-only")
const opponentOnly = process.argv.includes("--opponent-only")
const startHandOnly = process.argv.includes("--starthand-only")
const landsOnly = process.argv.includes("--lands-only")
const jumpstartOnly = process.argv.includes("--jumpstart-only")
const reportOnly = process.argv.includes("--report-only")
const focusedTable = combatOnly || zonesOnly || historyOnly || helpOnly
const reportDir = path.join(root, "reports", oryxOnly ? "oryx-e2e" : responsiveOnly ? "responsive-e2e" : replayOnly ? "replay-e2e" : tableOnly ? "table-e2e" : dragOnly ? "drag-e2e" : opponentOnly ? "opponent-e2e" : startHandOnly ? "starthand-e2e" : landsOnly ? "lands-e2e" : jumpstartOnly ? "jumpstart-e2e" : reportOnly ? "report-e2e" : helpOnly ? "help-e2e" : combatOnly ? "combat-e2e" : zonesOnly ? "zones-e2e" : historyOnly ? "history-e2e" : "e2e")
const require = createRequire(import.meta.url)

interface Viewport {
  readonly name: string
  readonly width: number
  readonly height: number
  readonly touch: boolean
  readonly scale: number
}

// Phone: Galaxy-class portrait (also the folded Fold7). Tablet: an unfolded
// foldable or tablet in portrait, touch. Desktop: mouse and keyboard.
const VIEWPORTS: readonly Viewport[] = [
  { name: "phone", width: 412, height: 915, touch: true, scale: 2.625 },
  { name: "tablet", width: 884, height: 1104, touch: true, scale: 2 },
  { name: "desktop", width: 1440, height: 900, touch: false, scale: 1 },
]

// CSS viewports only, not a claim about physical Fold hardware or its hinge.
const RESPONSIVE_VIEWPORTS: readonly Viewport[] = [
  { name: "small-phone", width: 360, height: 740, touch: true, scale: 3 },
  VIEWPORTS[0]!,
  { name: "phone-landscape", width: 915, height: 412, touch: true, scale: 2.625 },
  { name: "fold-portrait", width: 690, height: 829, touch: true, scale: 2 },
  { name: "fold-landscape", width: 829, height: 690, touch: true, scale: 2 },
  VIEWPORTS[1]!,
  { name: "tablet-landscape", width: 1104, height: 884, touch: true, scale: 2 },
  VIEWPORTS[2]!,
]

/**
 * The foldable (prompt 38, docs/design/SPIELTISCH.md §3): closed (hoch), open upright and open turned (both quadrat) -
 * besides the eight sizes the table's layout is checked at these in every scene (tableFoldSizes), the live game is
 * resized through them (liveResizeCheck), and an open card view follows them.
 */
const FOLD_VIEWPORTS: readonly Viewport[] = [
  { name: "fold-closed", width: 480, height: 1040, touch: true, scale: 2.25 },
  { name: "fold-open", width: 870, height: 960, touch: true, scale: 2.25 },
  { name: "fold-open-turned", width: 960, height: 870, touch: true, scale: 2.25 },
]

const ROUTES = [
  { path: "/", title: "OpenMana", heading: "OpenMana" },
  { path: "/decks", title: "Decks · OpenMana", heading: "Decks" },
  { path: "/decks/import", title: "Arena-Deck importieren · OpenMana", heading: "Arena-Deck importieren" },
  // A deck that is not there: the details page says so (loaded on demand, like the import).
  { path: "/decks/00000000-0000-4000-8000-000000000000", title: "Deck nicht gefunden · OpenMana", heading: "Deck nicht gefunden" },
  { path: "/decks/00000000-0000-4000-8000-000000000000/import", title: "Deck nicht gefunden · OpenMana", heading: "Deck nicht gefunden" },
  { path: "/play", title: "Spielen · OpenMana", heading: "Spielen" },
  // The game page without a game (a reload ends one): it says so.
  { path: "/play/game", title: "Partie · OpenMana", heading: "Partie" },
  { path: "/matches", title: "Partien · OpenMana", heading: "Partien" },
  { path: "/settings", title: "Einstellungen · OpenMana", heading: "Einstellungen" },
  { path: "/credits", title: "Credits · OpenMana", heading: "Credits" },
  { path: "/matches/missing", title: "Wiedergabe · OpenMana", heading: "Wiedergabe" },
  { path: "/missing", title: "Nicht gefunden · OpenMana", heading: "Nicht gefunden" },
] as const

const failures: string[] = []
const report: Record<string, unknown> = { startedAt: new Date().toISOString() }

function check(condition: unknown, message: string): void {
  if (!condition) {
    failures.push(message)
    console.log(`  FAIL ${message}`)
  }
}

function log(message: string): void {
  console.log(message)
}

// ── 1. HTTP ───────────────────────────────────────────────────────────────

async function checkHeaders(base: string, label: string, pathname: string, expectType?: RegExp): Promise<Response> {
  const response = await fetch(new URL(pathname, base))
  check(response.status === 200, `${label} ${pathname}: status ${response.status}`)
  for (const [key, value] of Object.entries(ISOLATION_HEADERS)) {
    check(response.headers.get(key) === value, `${label} ${pathname}: ${key} = ${response.headers.get(key)}`)
  }
  if (expectType) {
    check(expectType.test(response.headers.get("content-type") ?? ""), `${label} ${pathname}: content-type ${response.headers.get("content-type")}`)
  }
  return response
}

function engineId(): string {
  const ids = fs.readdirSync(path.join(dist, "engine"))
  if (ids.length !== 1) throw new Error(`dist/engine should hold exactly one engine, found ${ids.join(", ") || "none"}`)
  return ids[0]!
}

interface CatalogManifest {
  readonly id: string
  readonly file: { readonly bytes: number; readonly uncompressedBytes: number; readonly lines: number }
  readonly source: { readonly updatedAt: string }
  readonly forge: { readonly forgeOnly: number }
  readonly counts: { readonly cards: number; readonly germanText: number; readonly germanImage: number; readonly sets: number; readonly forgeOnly: number }
}

/** The card catalog the build copied into dist/cards/<id>/. */
function catalogManifest(): CatalogManifest {
  const ids = fs.readdirSync(path.join(dist, "cards"))
  if (ids.length !== 1) throw new Error(`dist/cards should hold exactly one card catalog, found ${ids.join(", ") || "none"}`)
  return JSON.parse(fs.readFileSync(path.join(dist, "cards", ids[0]!, "card-catalog-manifest.json"), "utf8")) as CatalogManifest
}

/**
 * The catalog file as a server sends it: the preview server (sirv) marks the
 * .gz file Content-Encoding: gzip (then every client unpacks it), the dev
 * server and Vercel send it as application/gzip.
 */
async function checkCatalogFile(base: string, label: string, catalog: CatalogManifest): Promise<string | null> {
  const response = await checkHeaders(base, label, `/cards/${catalog.id}/card-catalog.jsonl.gz`)
  const encoding = response.headers.get("content-encoding")
  const bytes = (await response.arrayBuffer()).byteLength
  const expected = encoding === "gzip" ? catalog.file.uncompressedBytes : catalog.file.bytes
  check(bytes === expected, `${label} card catalog: ${bytes} bytes, expected ${expected} (Content-Encoding ${encoding})`)
  await (await checkHeaders(base, label, `/cards/${catalog.id}/card-catalog-manifest.json`, /^application\/json/)).arrayBuffer()
  return encoding
}

async function checkAssetLinks(base: string, label: string): Promise<void> {
  const response = await checkHeaders(base, label, "/.well-known/assetlinks.json", /^application\/json/)
  check(!response.redirected, `${label}: ORYX asset links redirected`)
  const bytes = Buffer.from(await response.arrayBuffer())
  const expected = fs.readFileSync(path.join(root, "public/.well-known/assetlinks.json"))
  check(bytes.equals(expected), `${label}: exact ORYX statement bytes, no SPA fallback`)
  report[`assetLinks${label}`] = { bytes: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex"), redirected: response.redirected, type: response.headers.get("content-type") }
}

async function httpChecks(base: string, id: string): Promise<void> {
  log("HTTP (vite preview)")
  for (const pathname of ["/", "/play", "/credits", "/does-not-exist"]) {
    const response = await checkHeaders(base, "preview", pathname, /^text\/html/)
    check((await response.text()).includes('<div id="root">'), `preview ${pathname}: not the app's index.html`)
  }
  await checkAssetLinks(base, "preview")
  await (await checkHeaders(base, "preview", "/manifest.webmanifest", /^application\/manifest\+json/)).arrayBuffer()
  await (await checkHeaders(base, "preview", "/icons/icon-192.png", /^image\/png/)).arrayBuffer()
  const legalFiles = { "/legal/LICENSE.txt": "GNU GENERAL PUBLIC LICENSE", "/legal/SOURCE.txt": "https://github.com/dev0gig/openmana",
    "/legal/THIRD-PARTY-NOTICES.txt": "GraalVM Community Edition aus offenem Quelltext" }
  for (const [pathname, required] of Object.entries(legalFiles)) {
    const text = await (await checkHeaders(base, "preview", pathname, /^text\/plain; charset=utf-8/)).text()
    check(text.includes(required), `${pathname}: original legal document is served`)
    check(text === fs.readFileSync(path.join(dist, pathname.slice(1)), "utf8"), `${pathname}: complete bytes, no SPA fallback`)
  }
  report["legalDocuments"] = Object.keys(legalFiles)
  const files: Record<string, RegExp> = {
    "engine-worker.js": /^text\/javascript/,
    "openmana-engine.js": /^text\/javascript/,
    "openmana-engine.js.wasm": /^application\/wasm/,
    "engine-manifest.json": /^application\/json/,
  }
  for (const [file, type] of Object.entries(files)) {
    const response = await checkHeaders(base, "preview", `/engine/${id}/${file}`, type)
    const bytes = (await response.arrayBuffer()).byteLength
    check(bytes === fs.statSync(path.join(dist, "engine", id, file)).size, `preview engine ${file}: ${bytes} bytes served`)
  }
  report["catalogPreviewEncoding"] = await checkCatalogFile(base, "preview", catalogManifest())
}

/**
 * The dev server's first page after a changed config - a new engine build
 * changes it (its id) - makes Vite bundle the dependencies anew and reload the
 * page once that is done, possibly seconds later (prompt 16: it reloaded the
 * engine check midway and lost its boot). A first visit lets that happen:
 * it waits until the page has not been navigated for QUIET_MS.
 */
async function warmUp(browser: Browser, base: string): Promise<{ readonly navigations: number; readonly ms: number }> {
  const QUIET_MS = 5000
  const started = Date.now()
  const context = await newContext(browser, VIEWPORTS[2]!)
  const page = await context.newPage()
  let navigations = 0
  let last = Date.now()
  page.on("framenavigated", (frame) => {
    if (frame !== page.mainFrame()) return
    navigations++
    last = Date.now()
  })
  await page.goto(new URL("/play", base).href, { waitUntil: "networkidle" })
  while (Date.now() - last < QUIET_MS && Date.now() - started < 120_000) await page.waitForTimeout(500)
  await context.close()
  return { navigations, ms: Date.now() - started }
}

async function devServerChecks(browser: Browser, id: string): Promise<void> {
  log("HTTP and engine boot (vite dev server)")
  const server = await createServer({ root, configFile: path.join(root, "vite.config.ts"), logLevel: "warn", server: { host: "127.0.0.1", port: 0 } })
  await server.listen()
  try {
    const address = server.httpServer?.address() as AddressInfo
    const base = `http://127.0.0.1:${address.port}/`
    await (await checkHeaders(base, "dev", "/", /^text\/html/)).text()
    await checkAssetLinks(base, "dev")
    for (const file of ["engine-worker.js", "openmana-engine.js", "openmana-engine.js.wasm", "engine-manifest.json"]) {
      const response = await checkHeaders(base, "dev", `/engine/${id}/${file}`)
      const bytes = (await response.arrayBuffer()).byteLength
      check(bytes === fs.statSync(path.join(dist, "engine", id, file)).size, `dev engine ${file}: ${bytes} bytes served`)
    }
    const missing = await fetch(new URL(`/engine/${id}/secret.txt`, base))
    check(missing.status === 404, `dev: unknown engine file answered ${missing.status}`)
    check(missing.headers.get("Cross-Origin-Embedder-Policy") === "require-corp", "dev: 404 without isolation headers")
    await missing.arrayBuffer()
    const catalog = catalogManifest()
    const encoding = await checkCatalogFile(base, "dev", catalog)
    check(encoding === null, `dev: the card catalog is sent with Content-Encoding ${encoding}`)
    const unknownCard = await fetch(new URL(`/cards/${catalog.id}/secret.txt`, base))
    check(unknownCard.status === 404, `dev: unknown card catalog file answered ${unknownCard.status}`)
    await unknownCard.arrayBuffer()
    report["devServerWarmUp"] = await warmUp(browser, base)
    report["devServer"] = await engine(browser, base, id, VIEWPORTS[2]!, "dev")
  } finally {
    await server.close()
  }
}

// ── 2.-4. Browser ─────────────────────────────────────────────────────────

interface PageLog {
  /** Problems of the app itself: console errors and warnings of the page, page errors, failed requests. */
  errors: string[]
  /** What the engine worker printed (Forge's own log). Recorded, judged by the engine's own messages instead. */
  engineLog: string[]
  requests: string[]
  /** Every host the page requested something from. */
  hosts: Set<string>
}

function watch(page: Page): PageLog {
  const pageLog: PageLog = { errors: [], engineLog: [], requests: [], hosts: new Set() }
  page.on("console", (message) => {
    if (message.worker()) {
      pageLog.engineLog.push(`[${message.type()}] ${message.text()}`)
    } else if (message.type() === "error" || message.type() === "warning") {
      // Where it came from: "Failed to load resource" alone does not say which resource.
      const where = message.location().url
      pageLog.errors.push(`[console.${message.type()}] ${message.text()}${where ? ` (${where})` : ""}`)
    }
  })
  page.on("pageerror", (error) => pageLog.errors.push(`[pageerror] ${error.message}`))
  page.on("requestfailed", (request) => pageLog.errors.push(`[requestfailed] ${request.url()} ${request.failure()?.errorText ?? ""}`))
  page.on("response", (response) => {
    if (response.status() >= 400) pageLog.errors.push(`[http ${response.status()}] ${response.url()}`)
  })
  page.on("request", (request) => {
    const url = new URL(request.url())
    pageLog.requests.push(url.pathname)
    pageLog.hosts.add(url.host)
  })
  return pageLog
}

async function newContext(browser: Browser, viewport: Viewport): Promise<BrowserContext> {
  return browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: viewport.scale,
    isMobile: viewport.touch,
    hasTouch: viewport.touch,
    locale: "de-DE",
  })
}

interface AxeResult {
  violations: { id: string; impact: string | null; help: string; nodes: { target: string[] }[] }[]
}

async function accessibility(page: Page, label: string): Promise<number> {
  // Colours in the middle of a transition are not what the player reads: a badge or button changing its variant when
  // Forge starts waiting (transition-all; prompt 16: "Du bist dran" and "Weiter" caught blending into gold failed the
  // contrast check). Wait for running animations and transitions to end first - not for endless ones (spinners keep
  // turning), at most 3 s.
  await page.evaluate(() =>
    Promise.race([
      Promise.all(
        document
          .getAnimations()
          .filter((animation) => animation.effect?.getTiming().iterations !== Infinity)
          .map((animation) => animation.finished.catch(() => undefined)),
      ),
      new Promise((resolve) => setTimeout(resolve, 3000)),
    ]),
  )
  await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") })
  const result = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (context: Document, options: object) => Promise<unknown> } }).axe
    return (await axe.run(document, { resultTypes: ["violations"] })) as AxeResult
  })
  for (const violation of result.violations) {
    const where = violation.nodes.map((node) => node.target.join(" ")).slice(0, 3).join(" | ")
    if (violation.impact === "serious" || violation.impact === "critical") {
      check(false, `${label}: accessibility (${violation.impact}) ${violation.id}: ${violation.help} at ${where}`)
    } else {
      log(`  note ${label}: accessibility (${violation.impact}) ${violation.id}: ${violation.help} at ${where}`)
    }
  }
  return result.violations.length
}

/**
 * Two pictures per state: the first screen as the player sees it, and the
 * whole page (sticky bars then sit where the first screen ended).
 */
async function screenshots(page: Page, name: string): Promise<string[]> {
  const coarse = await page.evaluate(() => matchMedia("(pointer: coarse)").matches)
  await page.evaluate(() => window.scrollTo(0, 0))
  const first = path.join(reportDir, "screens", `${name}.png`)
  const full = path.join(reportDir, "screens", "full", `${name}.png`)
  await page.screenshot({ path: first })
  await page.screenshot({ path: full, fullPage: true })
  // Chrome's full-page capture can reset touch emulation. Restore the original
  // pointer mode so the next surface still tests the intended coarse controls.
  if (coarse) {
    const cdp = await page.context().newCDPSession(page)
    await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 })
    await cdp.detach()
  }
  return [first, full].map((file) => path.relative(root, file))
}

async function surfaces(executablePath: string, base: string, id: string): Promise<void> {
  const results: unknown[] = []
  for (const viewport of RESPONSIVE_VIEWPORTS) {
    log(`Surfaces at ${viewport.name} (${viewport.width}x${viewport.height}${viewport.touch ? ", touch" : ""})`)
    const surfaceBrowser = await launchBrowser(executablePath)
    const context = await newContext(surfaceBrowser, viewport)
    const pageLogs: PageLog[] = []
    try {
      for (const route of ROUTES) {
        // Own page per route: repeated high-DPR full-page captures must not
        // accumulate renderer resources. Keep every page's request/error stream.
        const page = await context.newPage()
        const pageLog = watch(page)
        pageLogs.push(pageLog)
        try {
          const label = `${viewport.name} ${route.path}`
          await page.goto(new URL(route.path, base).href, { waitUntil: "networkidle" })
          await page.getByRole("heading", { level: 1, name: route.heading }).waitFor()
          await page.evaluate(() => document.fonts.ready)
          const state = await page.evaluate(() => ({
            isolated: globalThis.crossOriginIsolated,
            title: document.title,
            overflow: document.documentElement.scrollWidth - window.innerWidth,
            coarse: matchMedia("(pointer: coarse)").matches,
          }))
          check(state.isolated === true, `${label}: crossOriginIsolated is ${state.isolated}`)
          check(state.title === route.title, `${label}: title "${state.title}"`)
          check(state.overflow <= 0, `${label}: ${state.overflow}px horizontal overflow`)
          check(state.coarse === viewport.touch, `${label}: pointer mode differs from viewport emulation`)
          if (route.path === "/credits") {
            for (const name of ["GPL-Lizenztext", "Alle Drittanbieter-Lizenzen und Hinweise", "Quelltext und Veröffentlichungsstand"]) {
              const link = page.getByRole("link", { name, exact: true })
              check((await link.getAttribute("href"))?.startsWith("/legal/") === true, `${label}: ${name} local legal link`)
              if (viewport.touch) {
                const rect = await link.boundingBox()
                check(Boolean(rect && rect.width >= 44 && rect.height >= 44), `${label}: ${name} touch target`)
              }
            }
            const source = page.getByRole("link", { name: "Quelltext dieser Version auf GitHub", exact: true })
            check(/^https:\/\/github\.com\/dev0gig\/openmana(\/tree\/[0-9a-f]{40})?$/.test((await source.getAttribute("href")) ?? ""), `${label}: public source link`)
            check(await page.getByText(/aus offenem Quelltext, ohne Oracle-Lizenzteile/).first().isVisible(), `${label}: open toolchain and JVMCI note visible`)
          }
          const tabBar = page.getByRole("navigation", { name: "Hauptnavigation" })
          const sidebarStart = page.locator('[data-slot="sidebar"] a', { hasText: "Start" })
          if (viewport.width < 768) {
            check(await tabBar.isVisible(), `${label}: tab bar hidden on a phone`)
            check(!(await sidebarStart.isVisible()), `${label}: sidebar visible on a phone`)
          } else {
            check(!(await tabBar.isVisible()), `${label}: tab bar visible on a large screen`)
            check(await sidebarStart.isVisible(), `${label}: sidebar hidden on a large screen`)
          }
          const violations = await accessibility(page, label)
          const shots = await screenshots(page, `${viewport.name}${route.path === "/" ? "-home" : route.path.replace(/\//g, "-")}`)
          results.push({ viewport: viewport.name, route: route.path, ...state, violations, screenshots: shots })
        } finally {
          await page.close()
        }
      }
      const requests = pageLogs.flatMap((entry) => entry.requests)
      const hosts = new Set(pageLogs.flatMap((entry) => [...entry.hosts]))
      check(!requests.some((p) => p.startsWith(`/engine/${id}/`)), `${viewport.name}: engine files requested without being asked`)
      check(!requests.some((p) => p.startsWith("/cards/")), `${viewport.name}: card catalog requested without being asked`)
      check(hosts.size === 1, `${viewport.name}: requests to other hosts without being asked: ${[...hosts].join(", ")}`)
      for (const error of pageLogs.flatMap((entry) => entry.errors)) check(false, `${viewport.name}: ${error}`)
    } finally {
      await context.close()
      await surfaceBrowser.close()
    }
  }
  report["surfaces"] = results
}

/** Prompt 24: populated routes/overlays through the real UI. Play keeps its normal real-engine prewarm. */
async function responsiveSurfaces(executablePath: string, base: string): Promise<unknown[]> {
  const results: unknown[] = []
  const fixture = JSON.parse(fs.readFileSync(path.join(root, "src/test/fixtures/replay.json"), "utf8"))
  for (const viewport of RESPONSIVE_VIEWPORTS) {
    log(`Responsive populated surfaces (${viewport.name})`)
    const surfaceBrowser = await launchBrowser(executablePath)
    const context = await newContext(surfaceBrowser, viewport)
    const page = await context.newPage()
    const pageLog = watch(page)
    const workers = countWorkers(page)
    const states: unknown[] = []
    const audit = async (name: string, overlay = false) => {
      await page.evaluate(() => document.fonts.ready)
      const geometry = await page.evaluate(() => ({
        width: innerWidth, height: innerHeight, overflow: document.documentElement.scrollWidth - innerWidth,
        pageHeight: document.documentElement.scrollHeight,
        dialogs: [...document.querySelectorAll('[role="dialog"], [role="alertdialog"]')].map((node) => {
          const r = node.getBoundingClientRect()
          return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, overflow: node.scrollWidth - node.clientWidth }
        }),
        // Off-screen vertical content is expected on library/settings pages; horizontal clipping is not.
        wide: [...document.querySelectorAll('main h1, main [data-slot="item"], main [data-slot="action-bar"]')].filter((node) => node.getBoundingClientRect().right > innerWidth + 1).map((node) => ({ slot: node.getAttribute("data-slot"), text: node.textContent?.slice(0, 100) })),
      }))
      check(geometry.overflow <= 0 && geometry.wide.length === 0, `${viewport.name} ${name}: horizontal overflow ${JSON.stringify(geometry)}`)
      check(geometry.width === viewport.width && geometry.height === viewport.height, `${viewport.name} ${name}: layout viewport widened by content ${geometry.width}×${geometry.height}`)
      check(await page.evaluate(() => matchMedia("(pointer: coarse)").matches) === viewport.touch, `${viewport.name} ${name}: wrong pointer mode`)
      if (overlay) for (const box of geometry.dialogs) check(box.left >= 0 && box.right <= geometry.width + 1 && box.top >= 0 && box.bottom <= geometry.height + 1 && box.overflow <= 1, `${viewport.name} ${name}: dialog outside viewport ${JSON.stringify(box)}`)
      const controls = await page.locator('button[data-slot="button"], input:not([type="file"]), [data-slot="select-trigger"]').evaluateAll((nodes) => nodes.map((node) => ({ name: node.getAttribute("aria-label") ?? node.textContent?.trim(), height: node.getBoundingClientRect().height, width: node.getBoundingClientRect().width })).filter((box) => box.height > 0 && box.width > 0))
      if (viewport.touch) for (const box of controls) check(box.height >= 44 && box.width >= 44, `${viewport.name} ${name}: touch control under 44 px ${JSON.stringify(box)}`)
      let actionBar: unknown = null
      if (!overlay && viewport.width < 768 && await page.locator('[data-slot="action-bar"]').count() > 0) {
        const bar = page.locator('[data-slot="action-bar"]')
        const button = bar.locator('button, a').first()
        await button.scrollIntoViewIfNeeded()
        actionBar = await button.evaluate((node) => {
          const r = node.getBoundingClientRect()
          return { top: r.top, bottom: r.bottom, reachable: node.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) }
        })
        const box = actionBar as { top: number; bottom: number; reachable: boolean }
        check(box.top >= 0 && box.bottom <= viewport.height && box.reachable, `${viewport.name} ${name}: primary action unreachable ${JSON.stringify(box)}`)
      }
      const axe = await accessibility(page, `responsive ${viewport.name} ${name}`)
      if (!overlay) await page.evaluate(() => window.scrollTo(0, 0))
      await page.screenshot({ path: path.join(reportDir, "screens", `responsive-${viewport.name}-${name}.png`) })
      states.push({ name, geometry, controls, actionBar, axe })
    }
    try {
      const now = new Date().toISOString()
      const longName = "Langdeck".repeat(14)
      const decks = [longName, "Responsive Beispieldeck"].map((name) => ({ id: randomUUID(), name, format: "constructed", main: [{ count: 60, name: "Mountain" }], sideboard: [], commander: [], source: { kind: "arena", text: "Deck\n60 Mountain", importedAt: now }, createdAt: now, updatedAt: now }))
      await loadDecks(page, base, decks)
      await page.goto(new URL("/matches", base).href, { waitUntil: "networkidle" })
      await page.getByLabel("Wiedergabedatei").setInputFiles({ name: "recorded.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture.replay)) })
      await page.getByText("Wiedergabe geladen", { exact: true }).waitFor()
      for (const [name, route] of [["home", "/"], ["library", "/decks"], ["deck", `/decks/${decks[0]!.id}`], ["update", `/decks/${decks[0]!.id}/import`], ["import", "/decks/import"], ["play", "/play"], ["matches", "/matches"], ["settings", "/settings"]]) {
        await page.goto(new URL(route!, base).href, { waitUntil: "networkidle" })
        await page.locator("main h1").waitFor()
        if (name === "play") await chooseDeck(page, "Dein Deck wählen", "Responsive Beispieldeck")
        await audit(name!)
        if (name === "import" || name === "update") {
          const input = page.getByLabel("Liste im Arena-Format")
          await input.fill("Deck\n" + Array.from({ length: 60 }, () => "1 Mountain").join("\n"))
          await audit(`${name}-long-list`)
        }
      }
      await page.goto(new URL(`/decks/${decks[0]!.id}`, base).href, { waitUntil: "networkidle" })
      await deckMenu(page, "Umbenennen")
      const rename = page.getByRole("dialog")
      await animationsDone(rename)
      await audit("rename", true)
      const inputHeight = await layoutHeight(rename.getByLabel("Name des Decks"))
      if (viewport.touch) check(inputHeight >= 44, `${viewport.name}: rename input only ${inputHeight}px`)
      await page.keyboard.press("Escape")
      await overlaysGone(page)
      await deckMenu(page, "Löschen")
      await animationsDone(page.getByRole("alertdialog"))
      await audit("delete-confirm", true)
      await page.keyboard.press("Escape")
      await overlaysGone(page)
      await page.goto(new URL("/play", base).href, { waitUntil: "networkidle" })
      await page.getByRole("button", { name: "Dein Deck wählen" }).click()
      await animationsDone(page.getByRole("dialog"))
      await audit("deck-picker", true)
      await page.keyboard.press("Escape")
      await overlaysGone(page)
      const cardData = await openCardData(page, base)
      await installFromSettings(cardData, `responsive ${viewport.name}`)
      await lookUp(page, "Gebirge", "Gebirge")
      await animationsDone(page.getByRole("dialog"))
      await audit("catalog-card", true)
      await page.keyboard.press("Escape")
      await overlaysGone(page)
      await page.getByRole("button", { name: "Diagnose anzeigen" }).click()
      await animationsDone(page.getByRole("dialog"))
      await audit("diagnostics", true)
      await page.keyboard.press("Escape")
      await overlaysGone(page)
      for (const [name, route] of [["import", "/decks/import"], ["update", `/decks/${decks[0]!.id}/import`]]) {
        await page.goto(new URL(route!, base).href, { waitUntil: "networkidle" })
        await checkList(page, "Deck\n60 Mountain\n1 Does not exist responsive test", `responsive ${viewport.name} ${name}`)
        await audit(`${name}-report`)
      }
      const workersBeforeReplay = workers.created()
      await page.goto(new URL(`/matches/${fixture.replay.match.id}`, base).href, { waitUntil: "networkidle" })
      await page.locator('[data-slot="game-board"]').waitFor()
      const replayLayout = await checkTableFits(page, `responsive replay ${viewport.name}`)
      await audit("replay")
      await page.getByRole("button", { name: "Wiedergabemenü" }).click()
      await animationsDone(page.getByRole("dialog"))
      await audit("replay-menu", true)
      check(workers.max() <= 1, `${viewport.name}: more than one engine at once during normal Play prewarming`)
      check(workers.created() === workersBeforeReplay, `${viewport.name}: replay booted an engine`)
      check((await dumpDatabase(page, ["matches"]))["matches"]?.length === 1, `${viewport.name}: inspection started/recorded a game`)
      results.push({ viewport, states, inputHeight, replayLayout, engineWorkers: workers.created(), maximumConcurrentWorkers: workers.max(), replayWorkers: workers.created() - workersBeforeReplay, provenance: fixture.provenance })
      for (const error of pageLog.errors) check(false, `responsive ${viewport.name}: ${error}`)
    } finally {
      await context.close()
      await surfaceBrowser.close()
    }
  }
  return results
}

/**
 * Boots the real engine from the play page. `mode` says how the app is served:
 * preview (production chunks under /assets/) or dev (modules one by one).
 */
async function engine(browser: Browser, base: string, id: string, viewport: Viewport, mode: "preview" | "dev" = "preview"): Promise<Record<string, unknown>> {
  const label = mode === "dev" ? `dev ${viewport.name}` : viewport.name
  const artefacts = `/engine/${id}/`
  const isClientModule = (p: string) => (mode === "dev" ? p.startsWith("/engine/client/") : p.startsWith("/assets/") && p.endsWith(".js"))
  log(`Engine boot: ${label}`)
  const context = await newContext(browser, viewport)
  const page = await context.newPage()
  const pageLog = watch(page)
  await page.goto(new URL("/play", base).href, { waitUntil: "networkidle" })
  const panel = page.getByRole("region", { name: "Forge-Engine" })
  await panel.getByText("Nicht geladen").waitFor()
  const before = [...pageLog.requests]
  check(!before.some((p) => p.startsWith(artefacts)), `${label}: engine requested before "Engine laden"`)
  const scriptsBefore = new Set(before.filter(isClientModule))
  if (mode === "dev") check(scriptsBefore.size === 0, `${label}: engine client modules loaded before "Engine laden"`)
  const started = Date.now()
  await panel.getByRole("button", { name: "Engine laden" }).click()
  await panel.getByText("Bereit", { exact: true }).waitFor({ timeout: 180_000 })
  const wallMs = Date.now() - started
  const facts = await panel.locator("dl > div").evaluateAll((rows) => Object.fromEntries(rows.map((row) => [row.querySelector("dt")?.textContent ?? "", row.querySelector("dd")?.textContent ?? ""])))
  check(facts["Protokoll"] === `Version ${PROTOCOL_VERSION}`, `${label}: protocol fact ${facts["Protokoll"]}`)
  check(/^\d+(\.\d+)+ \([0-9a-f]{10}\)$/.test(facts["Forge"] ?? ""), `${label}: Forge fact ${facts["Forge"]}`)
  const engineRequests = pageLog.requests.filter((p) => p.startsWith(artefacts))
  for (const file of ["engine-worker.js", "openmana-engine.js", "openmana-engine.js.wasm"]) {
    check(engineRequests.some((p) => p.endsWith(`/${file}`)), `${label}: ${file} never requested`)
  }
  const lazyScripts = [...new Set(pageLog.requests.filter((p) => isClientModule(p) && !scriptsBefore.has(p)))]
  check(lazyScripts.length > 0, `${label}: the engine client was not loaded on demand`)
  const steps = await panel.getByRole("list", { name: "Startschritte der Engine" }).locator("li").evaluateAll((items) =>
    items.map((item) => ({ state: item.getAttribute("data-state"), text: item.textContent ?? "" })),
  )
  check(steps.length === 4 && steps.every((step) => step.state === "done"), `${label}: boot steps ${JSON.stringify(steps)}`)
  await panel.scrollIntoViewIfNeeded()
  await page.screenshot({ path: path.join(reportDir, "screens", `${label}-play-engine-ready.png`) })
  await page.screenshot({ path: path.join(reportDir, "screens", "full", `${label}-play-engine-ready.png`), fullPage: true })
  await panel.getByRole("button", { name: "Engine beenden" }).click()
  await panel.getByText("Nicht geladen").waitFor()
  for (const error of pageLog.errors) check(false, `${label} engine: ${error}`)
  await context.close()
  return { viewport: viewport.name, label, wallMs, facts, steps, engineRequests, lazyScripts, engineLog: pageLog.engineLog }
}

async function pwa(base: string, executablePath: string): Promise<void> {
  log("PWA manifest and installability")
  // Chrome does not judge installability in incognito contexts: use a real (temporary) profile.
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "openmana-e2e-profile-"))
  const context = await chromium.launchPersistentContext(profile, { executablePath, headless: true, args: ["--no-sandbox", ...graphicsArgs(), NO_REAL_CLOUD] })
  try {
    const page = context.pages()[0] ?? (await context.newPage())
    await page.goto(base, { waitUntil: "networkidle" })
    const cdp = await context.newCDPSession(page)
    const manifest = (await cdp.send("Page.getAppManifest")) as { url: string; errors: { message: string }[] }
    check(manifest.url.endsWith("/manifest.webmanifest"), `manifest url ${manifest.url}`)
    check(manifest.errors.length === 0, `manifest errors: ${manifest.errors.map((e) => e.message).join("; ")}`)
    const installability = (await cdp.send("Page.getInstallabilityErrors")) as { installabilityErrors: { errorId: string }[] }
    check(installability.installabilityErrors.length === 0, `installability errors: ${installability.installabilityErrors.map((e) => e.errorId).join(", ")}`)
    report["pwa"] = { manifestUrl: manifest.url, manifestErrors: manifest.errors, installabilityErrors: installability.installabilityErrors }
  } finally {
    await context.close()
    fs.rmSync(profile, { recursive: true, force: true })
  }
}

// ── 5. Without cross-origin isolation ─────────────────────────────────────

const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json", ".json": "application/json", ".wasm": "application/wasm" }

/** dist/ without COOP/COEP, with the SPA fallback. */
function plainServer(): Promise<http.Server> {
  const server = http.createServer((request, response) => {
    const pathname = decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname)
    let file = path.join(dist, pathname)
    if (!file.startsWith(dist) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(dist, "index.html")
    response.writeHead(200, { "Content-Type": TYPES[path.extname(file)] ?? "application/octet-stream" })
    fs.createReadStream(file).pipe(response)
  })
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)))
}

async function withoutIsolation(browser: Browser): Promise<void> {
  log("Without cross-origin isolation")
  const server = await plainServer()
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`
  const context = await newContext(browser, VIEWPORTS[2]!)
  const page = await context.newPage()
  const pageLog = watch(page)
  try {
    await page.goto(base, { waitUntil: "networkidle" })
    await page.getByText("Dieser Browser kann die Forge-Engine nicht ausführen.").waitFor()
    await page.goto(new URL("/play", base).href, { waitUntil: "networkidle" })
    const panel = page.getByRole("region", { name: "Forge-Engine" })
    await panel.getByText("Nicht unterstützt").waitFor()
    check(await panel.getByText(/Cross-Origin-Isolation/).first().isVisible(), "no isolation: the missing isolation is not named")
    check((await panel.getByRole("button", { name: "Engine laden" }).count()) === 0, "no isolation: the engine is still offered")
    check(!pageLog.requests.some((p) => p.startsWith(`/engine/${engineId()}/`)), "no isolation: engine files were downloaded")
    await screenshots(page, "desktop-play-no-isolation")
    report["withoutIsolation"] = { isolated: await page.evaluate(() => globalThis.crossOriginIsolated) }
  } finally {
    await context.close()
    server.close()
  }
}

// ── 6. Local data (IndexedDB) ──────────────────────────────────────────────

interface SampleBackup {
  readonly bytes: Buffer
  readonly deckNames: readonly string[]
}

/**
 * A backup in the documented format (docs/implementation/07-indexeddb-storage.md):
 * gzip-compressed JSON Lines with header, records and end line. Sample data only.
 */
function sampleBackup(decks: number, prefix = "Muster-Deck"): SampleBackup {
  const now = new Date().toISOString()
  const deckRecords = Array.from({ length: decks }, (_, i) => ({
    id: randomUUID(),
    name: `${prefix} ${i + 1}`,
    format: "constructed",
    main: [
      { count: 20, name: "Mountain" },
      { count: 4, name: "Lightning Strike", set: "M19", collectorNumber: "152" },
    ],
    sideboard: [{ count: 2, name: "Shock" }],
    commander: [],
    source: { kind: "arena", text: "Deck\n20 Mountain\n4 Lightning Strike (M19) 152\n\nSideboard\n2 Shock", importedAt: now },
    createdAt: now,
    updatedAt: now,
  }))
  const forgeDeck = { name: `${prefix} 1`, main: [{ card: "Mountain", count: 20 }], sideboard: [], commander: [] }
  const matchId = randomUUID()
  const match = {
    id: matchId,
    status: "finished",
    format: "constructed",
    startedAt: now,
    endedAt: now,
    seed: 42,
    app: { version: "0.1.0", commit: null },
    engine: { id: "0c82db80023ac0cc", protocol: 3, forgeVersion: "2.0.15", forgeCommit: "e".repeat(40), buildCommit: "b".repeat(40), sourcesModified: false },
    human: { name: "Spieler", deckId: deckRecords[0]?.id ?? null, deck: forgeDeck },
    ai: { name: "Forge-KI", profile: "Default", deckId: null, deck: { ...forgeDeck, name: "KI-Deck" } },
    end: { result: "win", reason: "AllOpponentsLost", turns: 9, conceded: false },
  }
  const log = [0, 1].map((seq) => ({ matchId, seq, at: seq * 250, from: seq === 0 ? "engine" : "player", message: { type: seq === 0 ? "game.state" : "answer" } }))
  const settings = [{ key: "e2e.sample", value: { checked: true }, updatedAt: now }]
  const lines = [
    { type: "header", format: "openmana-backup", formatVersion: 1, schemaVersion: 1, createdAt: now, app: { version: "0.1.0", commit: null }, stores: ["decks", "settings", "matches", "matchLog"] },
    ...deckRecords.map((record) => ({ type: "record", store: "decks", record })),
    ...settings.map((record) => ({ type: "record", store: "settings", record })),
    { type: "record", store: "matches", record: match },
    ...log.map((record) => ({ type: "record", store: "matchLog", record })),
    { type: "end", counts: { decks: decks, settings: 1, matches: 1, matchLog: 2 }, records: decks + 4 },
  ]
  return { bytes: gzipSync(`${lines.map((line) => JSON.stringify(line)).join("\n")}\n`), deckNames: deckRecords.map((d) => d.name) }
}

/** Every record of the app's database, read past the app (the browser's own IndexedDB). */
function dumpDatabase(page: Page, stores?: readonly string[]): Promise<Record<string, unknown[]>> {
  return page.evaluate(async (stores) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("openmana")
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
    const out: Record<string, unknown[]> = {}
    for (const name of stores ?? Array.from(db.objectStoreNames)) {
      out[name] = await new Promise<unknown[]>((resolve, reject) => {
        const request = db.transaction(name).objectStore(name).getAll()
        request.onsuccess = () => resolve(request.result as unknown[])
        request.onerror = () => reject(request.error)
      })
    }
    db.close()
    return out
  }, stores)
}

async function cardFacts(card: Locator): Promise<Record<string, string>> {
  return card
    .locator("dl > div")
    .evaluateAll((rows) => Object.fromEntries(rows.map((row) => [row.querySelector("dt")?.textContent ?? "", row.querySelector("dd")?.textContent ?? ""])))
}

async function openLocalData(page: Page, base: string): Promise<Locator> {
  await page.goto(new URL("/settings", base).href, { waitUntil: "networkidle" })
  const card = page.getByRole("region", { name: "Daten auf diesem Gerät" })
  await card.getByText("Bereit", { exact: true }).waitFor()
  await card.locator("dl").waitFor()
  return card
}

async function chooseBackup(card: Locator, name: string, bytes: Buffer): Promise<void> {
  await card.locator('input[type="file"]').setInputFiles({ name, mimeType: "application/gzip", buffer: bytes })
}

async function localData(browser: Browser, base: string): Promise<void> {
  log("Local data (IndexedDB)")
  const origin = new URL(base).origin
  const results: Record<string, unknown> = {}
  const context = await newContext(browser, VIEWPORTS[2]!)
  const page = await context.newPage()
  const pageLog = watch(page)
  const cdp = await context.newCDPSession(page)
  try {
    // A fresh browser profile: an empty database of schema version 1.
    let card = await openLocalData(page, base)
    const fresh = await cardFacts(card)
    check(fresh["Decks"] === "0" && fresh["Partien"] === "0", `local data: fresh database not empty ${JSON.stringify(fresh)}`)
    check((fresh["Datenbank"] ?? "").startsWith(`Version ${SCHEMA_VERSION}, angelegt am `), `local data: database fact ${fresh["Datenbank"]}`)
    check(fresh["Belegt"] !== "unbekannt" && fresh["Noch frei"] !== "unbekannt", `local data: space unknown ${JSON.stringify(fresh)}`)
    const databases = await page.evaluate(async () => ({ databases: await indexedDB.databases(), localStorage: localStorage.length }))
    check(databases.databases.some((db) => db.name === "openmana" && db.version === SCHEMA_VERSION), `local data: IndexedDB databases ${JSON.stringify(databases.databases)}`)
    check(databases.localStorage === 0, `local data: localStorage holds ${databases.localStorage} entries`)
    // Off OpenMana's real address the ORYX cloud is inactive: no card, no request, nothing stored (the SDK wrote no key above).
    check((await page.getByRole("region", { name: "ORYX-Cloud" }).count()) === 0, "local data: the ORYX-Cloud card shows off OpenMana's real address")
    check((await page.evaluate(() => sessionStorage.length)) === 0, "local data: sessionStorage is not empty")
    results["fresh"] = { facts: fresh, databases }

    // Load a backup: the dialog says what is in it and what changes; merge.
    const sample = sampleBackup(2)
    await chooseBackup(card, "openmana-sicherung-e2e.jsonl.gz", sample.bytes)
    const dialog = page.getByRole("dialog", { name: "Sicherung laden" })
    await dialog.getByText("2 neu").first().waitFor()
    results["importDialogAxe"] = await accessibility(page, "local data: import dialog")
    await page.screenshot({ path: path.join(reportDir, "screens", "desktop-settings-import-dialog.png") })
    await dialog.getByRole("button", { name: "Zusammenführen", exact: true }).click()
    await page.getByText("Sicherung geladen").waitFor()
    await dialog.waitFor({ state: "detached" })
    await card.locator("dd", { hasText: /^2$/ }).first().waitFor()
    const loaded = await cardFacts(card)
    check(loaded["Decks"] === "2" && loaded["Partien"] === "1" && loaded["Einstellungen"] === "1", `local data: after import ${JSON.stringify(loaded)}`)

    // The data survives a reload and the pages list it.
    await page.reload({ waitUntil: "networkidle" })
    await page.goto(new URL("/decks", base).href, { waitUntil: "networkidle" })
    const list = page.getByRole("list", { name: "Gespeicherte Decks" })
    await list.waitFor()
    const titles = await list.locator("[data-slot=card-title]").allTextContents()
    check(JSON.stringify(titles) === JSON.stringify(sample.deckNames), `local data: decks page lists ${JSON.stringify(titles)}`)
    await screenshots(page, "desktop-decks-with-data")
    await page.goto(new URL("/matches", base).href, { waitUntil: "networkidle" })
    await page.getByRole("list", { name: "Gespeicherte Partien" }).getByText(`${sample.deckNames[0]} gegen Forge-KI`).waitFor()
    await page.goto(new URL("/play", base).href, { waitUntil: "networkidle" })
    await page.getByText("Noch kein Deck gewählt.").waitFor()
    results["decksAfterReload"] = titles

    // Save a backup: a real download in the documented format.
    card = await openLocalData(page, base)
    const [download] = await Promise.all([page.waitForEvent("download"), card.getByRole("button", { name: "Sicherung speichern" }).click()])
    const saved = path.join(reportDir, "backup.jsonl.gz")
    await download.saveAs(saved)
    check(/^openmana-sicherung-\d{4}-\d{2}-\d{2}-\d{4}\.jsonl\.gz$/.test(download.suggestedFilename()), `local data: download name ${download.suggestedFilename()}`)
    const exported = gunzipSync(fs.readFileSync(saved)).toString("utf8").trimEnd().split("\n").map((line) => JSON.parse(line) as Record<string, unknown>)
    const end = exported.at(-1) as { type?: string; counts?: Record<string, number> } | undefined
    check(exported[0]?.["type"] === "header" && exported[0]?.["schemaVersion"] === SCHEMA_VERSION, `local data: exported header ${JSON.stringify(exported[0])}`)
    check(end?.type === "end" && JSON.stringify(end.counts) === JSON.stringify({ decks: 2, settings: 1, matches: 1, matchLog: 2 }), `local data: exported end ${JSON.stringify(end)}`)
    await page.getByText("Sicherung erstellt").waitFor()
    await card.getByText("Letzte Sicherung").waitFor()
    check((await cardFacts(card))["Letzte Sicherung"] !== "noch keine", "local data: last backup not noted")
    const before = await dumpDatabase(page)
    results["export"] = { file: download.suggestedFilename(), bytes: fs.statSync(saved).size, lines: exported.length }

    // Load it into a second, empty browser profile: the very same records.
    const second = await newContext(browser, VIEWPORTS[0]!)
    const phone = await second.newPage()
    const phoneLog = watch(phone)
    const phoneCard = await openLocalData(phone, base)
    await chooseBackup(phoneCard, download.suggestedFilename(), fs.readFileSync(saved))
    const phoneDialog = phone.getByRole("dialog", { name: "Sicherung laden" })
    await phoneDialog.getByText("2 neu").first().waitFor()
    const overflow = await phone.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    check(overflow <= 0, `local data: import dialog overflows the phone by ${overflow}px`)
    results["phoneImportDialogAxe"] = await accessibility(phone, "local data: import dialog (phone)")
    await phone.screenshot({ path: path.join(reportDir, "screens", "phone-settings-import-dialog.png") })
    await phoneDialog.getByRole("button", { name: "Zusammenführen", exact: true }).click()
    await phone.getByText("Sicherung geladen").waitFor()
    const after = await dumpDatabase(phone)
    for (const store of ["decks", "settings", "matches", "matchLog"]) {
      const sort = (records: unknown[] | undefined) => JSON.stringify([...(records ?? [])].map((r) => JSON.stringify(r)).sort())
      check(sort(before[store]) === sort(after[store]), `local data: ${store} differs after the round trip`)
    }
    for (const error of phoneLog.errors) check(false, `local data (second profile): ${error}`)
    await second.close()

    // Files that are no (complete) backup are refused and change nothing.
    card = await openLocalData(page, base)
    await card.locator('input[type="file"]').setInputFiles({ name: "deck.txt", mimeType: "text/plain", buffer: Buffer.from("Deck\n4 Mountain\n") })
    await card.getByText("Diese Datei ist keine gültige OpenMana-Sicherung").waitFor()
    const whole = fs.readFileSync(saved)
    await chooseBackup(card, "abgeschnitten.jsonl.gz", whole.subarray(0, whole.length - 16))
    await card.getByText(/the file is damaged or incomplete \(it cannot be decompressed or decoded\)/).waitFor()
    check((await page.getByRole("dialog").count()) === 0, "local data: a refused file opened the import dialog")
    check(JSON.stringify(await dumpDatabase(page)) === JSON.stringify({ ...before, meta: (await dumpDatabase(page))["meta"] }), "local data: a refused file changed the data")

    // A damaged record is shown as damaged, found by the check and removed on confirmation.
    await page.evaluate(async () => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open("openmana")
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
      })
      await new Promise<void>((resolve, reject) => {
        const transaction = db.transaction("decks", "readwrite")
        transaction.objectStore("decks").put({ id: "e2e-damaged", name: "" })
        transaction.oncomplete = () => resolve()
        transaction.onerror = () => reject(transaction.error)
      })
      db.close()
    })
    await page.goto(new URL("/decks", base).href, { waitUntil: "networkidle" })
    await page.getByRole("list", { name: "Gespeicherte Decks" }).getByText("beschädigt", { exact: true }).waitFor()
    card = await openLocalData(page, base)
    await card.getByRole("button", { name: "Daten prüfen" }).click()
    await card.getByText(/^1 Eintrag ist beschädigt/).waitFor()
    results["integrityAxe"] = await accessibility(page, "local data: integrity report")
    await screenshots(page, "desktop-settings-integrity")
    await card.getByRole("button", { name: "Beschädigte Einträge entfernen" }).click()
    await page.getByRole("alertdialog").getByRole("button", { name: "Endgültig entfernen" }).click()
    await card.getByText(/^Alles in Ordnung/).waitFor()
    check(((await dumpDatabase(page))["decks"] ?? []).length === 2, "local data: removal deleted more than the damaged record")

    // What Chrome reports by default (a static figure, see localDataQuota).
    results["defaultEstimate"] = await page.evaluate(async () => navigator.storage.estimate())

    // Another tab opens a newer database version: this tab lets go and says so; a reload refuses the newer data.
    const other = await context.newPage()
    await other.goto(new URL("/manifest.webmanifest", base).href)
    await other.evaluate(
      (newer) =>
        new Promise<void>((resolve, reject) => {
          const request = indexedDB.open("openmana", newer)
          request.onsuccess = () => {
            request.result.close()
            resolve()
          }
          request.onerror = () => reject(request.error)
        }),
      SCHEMA_VERSION + 1,
    )
    await card.getByText("OpenMana wurde in einem anderen Tab aktualisiert").waitFor()
    await page.getByText("Bitte lade die Seite neu.").waitFor()
    await card.getByRole("button", { name: "Neu laden" }).click()
    await card.getByText("Die lokalen Daten stammen von einer neueren OpenMana-Version").waitFor()
    await page.goto(new URL("/decks", base).href, { waitUntil: "networkidle" })
    await page.getByText("Die lokalen Daten stammen von einer neueren OpenMana-Version").waitFor()
    check((await page.getByText("Noch keine Decks").count()) === 0, "local data: an unreadable database is shown as empty")
    await screenshots(page, "desktop-decks-version-too-new")
    await other.evaluate(
      () =>
        new Promise<void>((resolve, reject) => {
          const request = indexedDB.deleteDatabase("openmana")
          request.onsuccess = () => resolve()
          request.onerror = () => reject(request.error)
        }),
    )
    await other.close()

    // Site data cleared while the app is open: the browser closes the connection, the app says so.
    card = await openLocalData(page, base)
    await cdp.send("Storage.clearDataForOrigin", { origin, storageTypes: "indexeddb" })
    await card.getByText("Der Browser hat die lokale Datenbank geschlossen").waitFor()
    await card.getByRole("button", { name: "Neu laden" }).click()
    await card.getByText("Bereit", { exact: true }).waitFor()
    // The counts follow the reopened database a moment after "Bereit" (on a busy machine a noticeable one): wait for them.
    await card
      .locator("dl > div", { hasText: "Decks" })
      .locator("dd", { hasText: /^0$/ })
      .waitFor({ timeout: 10_000 })
      .catch(() => undefined)
    check((await cardFacts(card))["Decks"] === "0", `local data: data left after clearing site data (${JSON.stringify(await cardFacts(card))})`)

    for (const error of pageLog.errors) check(false, `local data: ${error}`)
    results["requests"] = pageLog.requests.filter((p) => !p.startsWith("/assets/") && !p.startsWith("/engine/")).length
  } finally {
    await context.close()
  }
  report["localData"] = results
}

/**
 * Quota awareness against Chrome's StorageManager. By default Chrome reports
 * a static quota (usage + a fixed amount, against fingerprinting) and ignores
 * DevTools' quota override in navigator.storage.estimate(); with that feature
 * off, the override (DevTools' "simulate custom storage quota") is what the
 * page sees. The app must warn about little space and refuse an import that
 * does not fit - before writing anything.
 *
 * Measured with Chrome 153: IndexedDB still commits beyond the overridden
 * quota, so the browser's own QuotaExceededError cannot be provoked this way;
 * the report records it, and unit tests inject that error instead.
 */
async function localDataQuota(executablePath: string, base: string): Promise<void> {
  log("Local data: storage quota (DevTools override)")
  const origin = new URL(base).origin
  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: ["--no-sandbox", ...graphicsArgs(), "--disable-features=StaticStorageQuota,IncognitoStaticStorageQuota", NO_REAL_CLOUD],
  })
  const context = await newContext(browser, VIEWPORTS[2]!)
  const page = await context.newPage()
  const pageLog = watch(page)
  const cdp = await context.newCDPSession(page)
  try {
    let card = await openLocalData(page, base)
    const usage = await page.evaluate(async () => (await navigator.storage.estimate()).usage ?? 0)
    await cdp.send("Storage.overrideQuotaForOrigin", { origin, quotaSize: usage + 32 * 1024 })
    card = await openLocalData(page, base)
    await card.getByText("Wenig Speicher frei").waitFor()
    const facts = await cardFacts(card)
    check(/^\d+(,\d)? KB$/.test(facts["Noch frei"] ?? ""), `quota: free space shown as ${facts["Noch frei"]}`)
    const big = sampleBackup(400, "Großes Deck")
    await chooseBackup(card, "gross.jsonl.gz", big.bytes)
    const dialog = page.getByRole("dialog", { name: "Sicherung laden" })
    await dialog.getByText("Dafür ist nicht genug Speicher frei").waitFor()
    check(await dialog.getByRole("button", { name: "Zusammenführen", exact: true }).isDisabled(), "quota: an import that does not fit can still be started")
    await screenshots(page, "desktop-settings-import-no-space")
    await dialog.getByRole("button", { name: "Abbrechen" }).click()
    const decks = await dumpDatabase(page)
    check((decks["decks"] ?? []).length === 0, "quota: something was written although the import was refused")
    // Does IndexedDB itself enforce the overridden quota? (Recorded, not required.)
    const enforced = await page.evaluate(async () => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open("openmana-quota-probe", 1)
        request.onupgradeneeded = () => request.result.createObjectStore("probe")
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
      })
      const outcome = await new Promise<string>((resolve) => {
        const transaction = db.transaction("probe", "readwrite")
        transaction.objectStore("probe").put(crypto.getRandomValues(new Uint8Array(65_536)).join(","), 1)
        transaction.oncomplete = () => resolve("committed")
        transaction.onabort = () => resolve(`aborted: ${transaction.error?.name ?? "?"}`)
      })
      db.close()
      indexedDB.deleteDatabase("openmana-quota-probe")
      return outcome
    })
    report["localDataQuota"] = { overrideQuota: usage + 32 * 1024, facts, probeWriteBeyondQuota: enforced }
    await cdp.send("Storage.overrideQuotaForOrigin", { origin })
    for (const error of pageLog.errors) check(false, `quota: ${error}`)
  } finally {
    await context.close()
    await browser.close()
  }
}

// ── 7. Card data (catalog, lookup, Scryfall pictures) ──────────────────────

interface StoredCatalog {
  readonly counts: Record<string, number>
  readonly entry: { status?: string; version?: string; records?: number } | null
}

/** What the page's IndexedDB holds of the catalog, counted in the page (no records leave it). */
function storedCatalog(page: Page): Promise<StoredCatalog> {
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("openmana")
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
    const count = (store: string) =>
      new Promise<number>((resolve, reject) => {
        const request = db.transaction(store).objectStore(store).count()
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
      })
    const counts: Record<string, number> = {}
    for (const store of ["scryfallCards", "scryfallSets", "forgeOnlyCards", "scryfallPrints"]) counts[store] = await count(store)
    const entry = await new Promise<StoredCatalog["entry"]>((resolve, reject) => {
      const request = db.transaction("cacheIndex").objectStore("cacheIndex").get("card-catalog")
      request.onsuccess = () => resolve((request.result as StoredCatalog["entry"]) ?? null)
      request.onerror = () => reject(request.error)
    })
    db.close()
    return { counts, entry }
  })
}

async function openCardData(page: Page, base: string): Promise<Locator> {
  await page.goto(new URL("/settings", base).href, { waitUntil: "networkidle" })
  const card = page.getByRole("region", { name: "Kartendaten" })
  await card.locator("dl").waitFor()
  return card
}

/** Installs the catalog from the settings card; returns the wall time until "Bereit". */
async function installFromSettings(card: Locator, label: string): Promise<number> {
  const started = Date.now()
  await card.getByRole("button", { name: /Kartendaten einrichten|Erneut einrichten/ }).click()
  await card.getByText("Bereit", { exact: true }).waitFor({ timeout: 300_000 })
  const wallMs = Date.now() - started
  log(`  ${label}: installed in ${(wallMs / 1000).toFixed(1)} s`)
  return wallMs
}

async function lookUp(page: Page, name: string, choose: string): Promise<Locator> {
  const dialog = page.getByRole("dialog", { name: "Karte nachschlagen" })
  if (!(await dialog.isVisible())) {
    await page.getByRole("region", { name: "Kartendaten" }).getByRole("button", { name: "Karte nachschlagen" }).click()
    await dialog.waitFor()
  }
  const back = dialog.getByRole("button", { name: "Zur Trefferliste" })
  if (await back.isVisible()) await back.click()
  await dialog.getByLabel("Kartenname").fill(name)
  await dialog.getByRole("group", { name: "Gefundene Karten" }).getByRole("button", { name: choose, exact: true }).click()
  await dialog.getByRole("button", { name: "Zur Trefferliste" }).waitFor()
  return dialog
}

/** Waits until the dialog's main picture has loaded or failed; returns its state and URL. */
async function pictureOf(dialog: Locator): Promise<{ state: string | null; src: string | null; naturalWidth: number }> {
  const frame = dialog.locator("[data-slot=card-picture]").first()
  await frame.evaluate(
    (element) =>
      new Promise<void>((resolve) => {
        const done = () => ["loaded", "failed", "missing"].includes(element.getAttribute("data-state") ?? "")
        if (done()) return resolve()
        const observer = new MutationObserver(() => {
          if (done()) {
            observer.disconnect()
            resolve()
          }
        })
        observer.observe(element, { attributes: true })
      }),
  )
  return frame.evaluate(async (element) => {
    const img = element.querySelector("img")
    // Loaded is not yet painted: wait until the picture is decoded (for the screenshots).
    if (element.getAttribute("data-state") === "loaded") await img?.decode().catch(() => undefined)
    return { state: element.getAttribute("data-state"), src: img?.getAttribute("src") ?? null, naturalWidth: img?.naturalWidth ?? 0 }
  })
}

async function cardData(browser: Browser, base: string): Promise<void> {
  log("Card data (catalog, lookup, Scryfall pictures)")
  const catalog = catalogManifest()
  const catalogPath = `/cards/${catalog.id}/card-catalog.jsonl.gz`
  const results: Record<string, unknown> = { catalog: catalog.id, bytes: catalog.file.bytes, uncompressedBytes: catalog.file.uncompressedBytes }
  const context = await newContext(browser, VIEWPORTS[2]!)
  const page = await context.newPage()
  const pageLog = watch(page)
  const scryfall: { url: string; status: number }[] = []
  page.on("response", (response) => {
    if (new URL(response.url()).host === "cards.scryfall.io") scryfall.push({ url: response.url(), status: response.status() })
  })
  try {
    // What the build brings; nothing is downloaded before the player asks.
    let card = await openCardData(page, base)
    await card.getByText("Nicht eingerichtet", { exact: true }).waitFor()
    const facts = await cardFacts(card)
    check(facts["Karten"] === catalog.counts.cards.toLocaleString("de-DE"), `card data: cards fact ${facts["Karten"]}`)
    check(facts["davon mit deutschem Text"] === catalog.counts.germanText.toLocaleString("de-DE"), `card data: German text fact ${facts["davon mit deutschem Text"]}`)
    check(facts["Auf diesem Gerät"] === "nicht eingerichtet", `card data: device fact ${facts["Auf diesem Gerät"]}`)
    check(!pageLog.requests.some((p) => p.startsWith("/cards/")), "card data: catalog downloaded before the player asked")
    results["factsBefore"] = facts
    results["settingsAxe"] = await accessibility(page, "card data: settings")

    // Install it (the preview server sends the file Content-Encoding: gzip: the browser unpacks it).
    const installMs = await installFromSettings(card, "preview (unpacked by the browser)")
    const stored = await storedCatalog(page)
    check(stored.counts["scryfallCards"] === catalog.counts.cards, `card data: ${stored.counts["scryfallCards"]} cards stored, ${catalog.counts.cards} expected`)
    check(stored.counts["scryfallSets"] === catalog.counts.sets, `card data: ${stored.counts["scryfallSets"]} sets stored`)
    check(stored.counts["forgeOnlyCards"] === catalog.counts.forgeOnly, `card data: ${stored.counts["forgeOnlyCards"]} Forge-only cards stored`)
    check(stored.entry?.status === "complete" && stored.entry.version === catalog.id, `card data: cache entry ${JSON.stringify(stored.entry)}`)
    check(pageLog.requests.filter((p) => p === catalogPath).length === 1, "card data: the catalog was not downloaded exactly once")
    check(await page.evaluate(() => globalThis.crossOriginIsolated), "card data: not cross-origin isolated after installing")
    results["install"] = { wallMs: installMs, stored, estimate: await page.evaluate(async () => navigator.storage.estimate()) }
    await screenshots(page, "desktop-settings-card-data-ready")

    // A German card with its German picture, straight from Scryfall under COEP.
    let dialog = await lookUp(page, "Blitzschlag", "Blitzschlag")
    const bolt = await pictureOf(dialog)
    check(bolt.state === "loaded" && bolt.naturalWidth > 0, `card data: Blitzschlag picture ${JSON.stringify(bolt)}`)
    check(bolt.src?.startsWith("https://cards.scryfall.io/display/front/") === true, `card data: picture URL ${bolt.src}`)
    await dialog.getByText("Spontanzauber").first().waitFor()
    await dialog.getByText("Lightning Bolt", { exact: true }).waitFor()
    results["dialogAxe"] = await accessibility(page, "card data: card details")
    await page.screenshot({ path: path.join(reportDir, "screens", "desktop-card-lookup-blitzschlag.png") })

    // The back of a double-faced card.
    dialog = await lookUp(page, "Geheimnisstöberer", "Geheimnisstöberer // Insekten-Scheußlichkeit")
    const front = await pictureOf(dialog)
    await dialog.getByRole("button", { name: "Rückseite zeigen" }).click()
    await dialog.getByRole("img", { name: "Kartenbild: Insekten-Scheußlichkeit" }).waitFor()
    const backSide = await pictureOf(dialog)
    check(front.state === "loaded" && front.src?.includes("/front/") === true, `card data: Delver front ${JSON.stringify(front)}`)
    check(backSide.state === "loaded" && backSide.src?.includes("/back/") === true, `card data: Delver back ${JSON.stringify(backSide)}`)
    await page.screenshot({ path: path.join(reportDir, "screens", "desktop-card-lookup-dfc-back.png") })

    // No German printing: English, and it says so.
    dialog = await lookUp(page, "Akki Lavarunner", "Akki Lavarunner // Tok-Tok, Volcano Born")
    await dialog.getByText("Keine deutsche Fassung – englisch").waitFor()
    check((await pictureOf(dialog)).state === "loaded", "card data: Akki Lavarunner picture did not load")

    // A card Forge knows without Scryfall data, and an unknown name.
    await dialog.getByRole("button", { name: "Zur Trefferliste" }).click()
    await dialog.getByLabel("Kartenname").fill("Drake Stone")
    await dialog.getByText("Keine Scryfall-Daten zu dieser Karte").waitFor()
    await dialog.getByLabel("Kartenname").fill("Zzyzx Unbekannt")
    await dialog.getByText("Keine Karte gefunden").waitFor()

    // Phone size: the dialog fits, and passes axe.
    await page.setViewportSize({ width: VIEWPORTS[0]!.width, height: VIEWPORTS[0]!.height })
    dialog = await lookUp(page, "Knochenmalmer", "Knochenmalmer-Riese // Stampfen")
    await pictureOf(dialog)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    check(overflow <= 0, `card data: the lookup dialog overflows the phone by ${overflow}px`)
    results["phoneDialogAxe"] = await accessibility(page, "card data: card details (phone)")
    await page.screenshot({ path: path.join(reportDir, "screens", "phone-card-lookup-adventure.png") })
    await page.setViewportSize({ width: VIEWPORTS[2]!.width, height: VIEWPORTS[2]!.height })

    // Why card-picture.tsx loads in CORS mode: without it, COEP blocks Scryfall's pictures.
    // From here until the pictures are reachable again, blocked pictures are on purpose.
    const blockedFrom = pageLog.errors.length
    const blocked = await page.evaluate(async (src) => {
      const load = (cors: boolean) =>
        new Promise<string>((resolve) => {
          const img = new Image()
          if (cors) img.crossOrigin = "anonymous"
          img.onload = () => resolve("loaded")
          img.onerror = () => resolve("blocked")
          img.src = `${src}${src.includes("?") ? "&" : "?"}probe=${cors ? "cors" : "no-cors"}`
        })
      return { withCors: await load(true), withoutCors: await load(false) }
    }, bolt.src ?? "")
    check(blocked.withCors === "loaded" && blocked.withoutCors === "blocked", `card data: COEP probe ${JSON.stringify(blocked)}`)
    results["coepProbe"] = blocked

    // Pictures unreachable (offline, blocked): the card's text takes their place.
    await context.route("https://cards.scryfall.io/**", (route) => route.abort("internetdisconnected"))
    dialog = await lookUp(page, "Wald", "Wald")
    const offline = await pictureOf(dialog)
    check(offline.state === "failed", `card data: offline picture state ${offline.state}`)
    await dialog.getByText("Das Bild konnte nicht geladen werden.").waitFor()
    await page.screenshot({ path: path.join(reportDir, "screens", "desktop-card-lookup-offline.png") })
    await context.unroute("https://cards.scryfall.io/**")
    await page.keyboard.press("Escape")
    // Chrome names no URL in its console message for a blocked resource: what was blocked on purpose is
    // told apart by when it happened and by its error (the COEP probe, the unreachable picture server).
    const onPurpose = pageLog.errors.splice(blockedFrom)
    const isBlockedPicture = (error: string) =>
      /net::ERR_BLOCKED_BY_RESPONSE\.NotSameOriginAfterDefaultedToSameOriginByCoep|net::ERR_INTERNET_DISCONNECTED/.test(error) ||
      error.startsWith("[requestfailed] https://cards.scryfall.io/")
    for (const error of onPurpose.filter((e) => !isBlockedPicture(e))) check(false, `card data (pictures blocked on purpose): ${error}`)
    check(onPurpose.some((e) => e.includes("NotSameOriginAfterDefaultedToSameOriginByCoep")), "card data: the COEP probe did not show up as blocked")
    results["blockedOnPurpose"] = onPurpose.length

    // The catalog stays on the device.
    card = await openCardData(page, base)
    await card.getByText("Bereit", { exact: true }).waitFor()
    check((await storedCatalog(page)).counts["scryfallCards"] === catalog.counts.cards, "card data: catalog gone after a reload")

    // "Daten prüfen" checks every record, the catalog's too: how long that takes.
    const local = await openLocalData(page, base)
    check((await cardFacts(local))["Kartendaten (Scryfall)"] === `${catalog.counts.cards.toLocaleString("de-DE")} Karten`, "card data: local data card does not count the catalog")
    const checkStarted = Date.now()
    await local.getByRole("button", { name: "Daten prüfen" }).click()
    await local.getByText(/^Alles in Ordnung/).waitFor({ timeout: 120_000 })
    results["integrityCheckMs"] = Date.now() - checkStarted

    // Every other problem of the page is one.
    for (const error of pageLog.errors) check(false, `card data: ${error}`)
    results["scryfallResponses"] = scryfall.length
    check(scryfall.every((response) => response.status === 200), `card data: Scryfall answered ${JSON.stringify(scryfall.filter((r) => r.status !== 200))}`)
    check([...pageLog.hosts].every((host) => host === new URL(base).host || host === "cards.scryfall.io"), `card data: requests to ${[...pageLog.hosts].join(", ")}`)
  } finally {
    await context.close()
  }

  // As Vercel sends it (application/gzip, unpacked by the app), stopped once, then resumed.
  const gzipContext = await newContext(browser, VIEWPORTS[2]!)
  const gzipPage = await gzipContext.newPage()
  const gzipLog = watch(gzipPage)
  const catalogFile = fs.readFileSync(path.join(dist, "cards", catalog.id, "card-catalog.jsonl.gz"))
  try {
    await gzipContext.route(`**${catalogPath}`, (route) =>
      route.fulfill({ status: 200, headers: { ...ISOLATION_HEADERS, "Content-Type": "application/gzip", "Cache-Control": "no-cache" }, body: catalogFile }),
    )
    const card = await openCardData(gzipPage, base)
    await card.getByRole("button", { name: "Kartendaten einrichten" }).click()
    await card.getByRole("button", { name: "Abbrechen" }).click()
    await card.getByText("Das Einrichten der Kartendaten wurde abgebrochen").waitFor()
    await card.getByText("Unvollständig", { exact: true }).waitFor()
    await screenshots(gzipPage, "desktop-settings-card-data-aborted")
    results["gzipInstall"] = { wallMs: await installFromSettings(card, "gzip (as Vercel sends it)") }
    check((await storedCatalog(gzipPage)).counts["scryfallCards"] === catalog.counts.cards, "card data (gzip): not every card stored")

    // A damaged download is refused; nothing counts as installed.
    const damaged = Buffer.from(catalogFile)
    damaged[Math.floor(damaged.length / 2)] = (damaged[Math.floor(damaged.length / 2)] ?? 0) ^ 0xff
    await gzipContext.unroute(`**${catalogPath}`)
    await gzipContext.route(`**${catalogPath}`, (route) => route.fulfill({ status: 200, headers: { ...ISOLATION_HEADERS, "Content-Type": "application/gzip" }, body: damaged }))
    await gzipPage.evaluate(async () => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open("openmana")
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
      })
      await new Promise<void>((resolve, reject) => {
        const transaction = db.transaction("cacheIndex", "readwrite")
        transaction.objectStore("cacheIndex").delete("card-catalog")
        transaction.oncomplete = () => resolve()
        transaction.onerror = () => reject(transaction.error)
      })
      db.close()
    })
    const again = await openCardData(gzipPage, base)
    await again.getByRole("button", { name: "Kartendaten einrichten" }).click()
    await again.getByText("Die heruntergeladenen Kartendaten sind fehlerhaft").waitFor({ timeout: 120_000 })
    check((await storedCatalog(gzipPage)).entry?.status === "partial", "card data: a damaged catalog counts as installed")
    await screenshots(gzipPage, "desktop-settings-card-data-damaged")
    for (const error of gzipLog.errors) check(false, `card data (gzip): ${error}`)
  } finally {
    await gzipContext.close()
  }
  report["cardData"] = results
}

// ── 8. Deck import (Arena lists, real catalog, real Scryfall, real Forge) ──

/** An English Arena export: every kind of card, Arena's own set code (DAR = Scryfall's DOM), a companion also in the sideboard. */
const ENGLISH_LIST = [
  "About",
  "Name E2E Izzet",
  "",
  "Companion",
  "1 Lurrus of the Dream-Den (IKO) 226",
  "",
  "Deck",
  "4 Delver of Secrets (MID) 47",
  "4 Lightning Bolt (M11) 149",
  "2 Fire // Ice (MH2) 290",
  "3 Bonecrusher Giant (ELD) 115",
  "1 Valki, God of Lies (KHM) 114",
  "1 Hansk, Slayer Zealot (SLX) 22",
  "1 A-Luminarch Aspirant (ZNR) 24",
  "1 Rampant Growth (M10) 201",
  "20 Island (DAR) 254",
  "23 Mountain",
  "",
  "Sideboard",
  "1 Lurrus of the Dream-Den (IKO) 226",
  "2 Shock (M21) 159",
  "",
].join("\n")

/**
 * A German list: "Zwang" is the old German name of Duress and of Coercion
 * (the player chooses), "Wucherndes Wachstum" that of Rampant Growth and
 * Overgrowth (the printing decides, asked of Scryfall), "Foudre" is French
 * (the printing identifies it), Gale is an Alchemy card the pinned Forge
 * does not have (left out).
 */
const GERMAN_LIST = [
  "Deck",
  "4 Blitzschlag (M11) 149",
  "2 Foudre (M11) 149",
  "2 Zwang",
  "2 Wucherndes Wachstum (M10) 201",
  "4 Geheimnisstöberer (MID) 47",
  "1 Gale, Primeval Conduit (HBG) 6g",
  "46 Wald",
  "",
  "Sideboard",
  "2 Schock",
  "",
].join("\n")

/** A Brawl export (commander), opened as a text file with Windows line ends. */
const COMMANDER_LIST = ["About", "Name E2E Brawl", "", "Commander", "1 Valki, Gott der Lügen (KHM) 114", "", "Deck", "1 Blitzschlag", "1 Fire // Ice", "57 Gebirge", ""].join("\r\n")

/** A deck as the browser's IndexedDB holds it (the fields this test reads). */
interface SavedCard {
  readonly count: number
  readonly name: string
  readonly set?: string
  readonly collectorNumber?: string
  readonly oracleId?: string
}
interface SavedDeck extends StoredDeck {
  readonly source: { readonly text: string }
  readonly main: readonly SavedCard[]
}

const checkTimes: Record<string, number> = {}

/** Pastes and checks a list; records how long the check took until the report was final. */
async function checkList(page: Page, text: string, label: string): Promise<Locator> {
  await page.getByLabel("Liste im Arena-Format").fill(text)
  const started = Date.now()
  await page.getByRole("button", { name: "Liste prüfen" }).click()
  const summary = page.getByRole("region", { name: "Prüfbericht" })
  await summary.waitFor({ timeout: 60_000 })
  // Final once no update runs any more.
  await page.getByText(/^(Prüfe die Liste|Aktualisiere den Prüfbericht|Frage Scryfall)/).waitFor({ state: "detached", timeout: 60_000 })
  checkTimes[label] = Date.now() - started
  return summary
}

async function rowText(section: Locator, name: string): Promise<string> {
  return (await section.locator('[data-slot="item"]', { hasText: name }).first().textContent()) ?? ""
}

async function saveImported(page: Page, name: string | null): Promise<void> {
  if (name !== null) await page.getByLabel("Name des Decks").fill(name)
  await page.getByRole("button", { name: "Deck speichern" }).click()
  await page.getByRole("heading", { level: 1, name: "Decks" }).waitFor()
}

async function deckImport(browser: Browser, base: string, id: string): Promise<void> {
  log("Deck import (Arena lists, real catalog, real Scryfall, real Forge)")
  const results: Record<string, unknown> = {}
  const context = await newContext(browser, VIEWPORTS[2]!)
  const page = await context.newPage()
  const pageLog = watch(page)
  const api: { url: string; status: number; method: string }[] = []
  page.on("response", (response) => {
    if (new URL(response.url()).host === "api.scryfall.com") api.push({ url: response.url(), status: response.status(), method: response.request().method() })
  })
  let decks: SavedDeck[] = []
  try {
    // From the decks page; the card data are set up right on the import page.
    await page.goto(new URL("/decks", base).href, { waitUntil: "networkidle" })
    await page.getByRole("link", { name: "Arena-Deck importieren" }).first().click()
    await page.getByRole("heading", { level: 1, name: "Arena-Deck importieren" }).waitFor()
    const needed = page.getByRole("region", { name: "Kartendaten nötig" })
    await needed.waitFor()
    await page.getByLabel("Liste im Arena-Format").fill("4 Lightning Bolt")
    check(await page.getByRole("button", { name: "Liste prüfen" }).isDisabled(), "deck import: checking possible without card data")
    const installStarted = Date.now()
    await needed.getByRole("button", { name: "Kartendaten einrichten" }).click()
    await needed.waitFor({ state: "detached", timeout: 300_000 })
    results["catalogInstallMs"] = Date.now() - installStarted

    // 1. English: every line resolves through the catalog alone - Scryfall's API is not asked.
    let summary = await checkList(page, ENGLISH_LIST, "english (catalog only)")
    await summary.getByText("Alle Zeilen geklärt").waitFor()
    check((await page.getByLabel("Name des Decks").inputValue()) === "E2E Izzet", "deck import: the list's name was not taken")
    const englishFacts = await cardFacts(summary)
    check(englishFacts["Hauptdeck"] === "60 Karten" && englishFacts["Sideboard"] === "3 Karten", `deck import (English): counts ${JSON.stringify(englishFacts)}`)
    await summary.getByText("Gefährte „Lurrus aus der Traumhöhle“: Er liegt im Sideboard, wo Forge ihn zu Spielbeginn sucht.").waitFor()
    let main = page.getByRole("region", { name: "Hauptdeck" })
    const englishRows = {
      delver: await rowText(main, "Geheimnisstöberer"),
      bolt: await rowText(main, "Blitzschlag"),
      hansk: await rowText(main, "Hansk"),
      island: await rowText(main, "Insel"),
      rebalanced: await rowText(main, "A-Luminarch Aspirant"),
      growth: await rowText(main, "Wucherndes Wachstum"),
    }
    check(englishRows.delver.includes("Forge: Delver of Secrets") && englishRows.delver.includes("MID 47"), `deck import: Delver row ${englishRows.delver}`)
    check(englishRows.hansk.includes("Forge: Daryl, Hunter of Walkers"), `deck import: Hansk row ${englishRows.hansk}`)
    check(englishRows.island.includes("DOM 254"), `deck import: Arena's DAR not mapped to DOM: ${englishRows.island}`)
    check(englishRows.rebalanced.includes("ZNR 24"), `deck import: rebalanced row ${englishRows.rebalanced}`)
    check(englishRows.growth.includes("Forge: Rampant Growth"), `deck import: Rampant Growth row ${englishRows.growth}`)
    results["englishRows"] = englishRows
    check(api.length === 0, `deck import (English): Scryfall's API asked ${api.length} times`)
    results["englishAxe"] = await accessibility(page, "deck import: report (English)")
    await screenshots(page, "desktop-deck-import-report-english")
    await saveImported(page, null)
    await page.getByText("Deck „E2E Izzet“ gespeichert").waitFor()

    // 2. German: open lines, a choice, a printing asked of Scryfall, a line left out.
    await page.goto(new URL("/decks/import", base).href, { waitUntil: "networkidle" })
    summary = await checkList(page, GERMAN_LIST, "german (2 printings asked of Scryfall)")
    await summary.getByText("2 Zeilen sind noch zu klären").waitFor()
    check(await page.getByRole("button", { name: "Deck speichern" }).isDisabled(), "deck import: saving possible with open lines")
    const open = page.getByRole("region", { name: "Zu klären" })
    const openItems = await open.locator('[data-slot="item"]').allTextContents()
    check(
      openItems.length === 2 && openItems[0]!.includes("Zeile 4") && openItems[0]!.includes("Mehrdeutig") && openItems[1]!.includes("Zeile 7") && openItems[1]!.includes("Forge kennt diese Karte nicht"),
      `deck import: open lines ${JSON.stringify(openItems)}`,
    )
    main = page.getByRole("region", { name: "Hauptdeck" })
    const germanRows = { bolt: await rowText(main, "Blitzschlag"), growth: await rowText(main, "Wucherndes Wachstum") }
    check(germanRows.bolt.startsWith("6 ×"), `deck import: Blitzschlag and Foudre not added up: ${germanRows.bolt}`)
    check(germanRows.bolt.includes("Über Set und Sammlernummer erkannt"), `deck import: Foudre not identified by its printing: ${germanRows.bolt}`)
    check(germanRows.growth.includes("Forge: Rampant Growth") && germanRows.growth.includes("Set und Sammlernummer haben entschieden"), `deck import: Wucherndes Wachstum ${germanRows.growth}`)
    results["germanRows"] = germanRows
    results["germanOpenAxe"] = await accessibility(page, "deck import: report with open lines")
    await screenshots(page, "desktop-deck-import-report-german-open")

    // Phone: the report fits and passes axe.
    await page.setViewportSize({ width: VIEWPORTS[0]!.width, height: VIEWPORTS[0]!.height })
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    check(overflow <= 0, `deck import: the report overflows the phone by ${overflow}px`)
    results["phoneAxe"] = await accessibility(page, "deck import: report (phone)")
    await screenshots(page, "phone-deck-import-report-german-open")
    await page.setViewportSize({ width: VIEWPORTS[2]!.width, height: VIEWPORTS[2]!.height })

    // "Zwang": the player chooses Duress.
    await open.getByRole("button", { name: "Karte wählen: Zeile 4" }).click()
    const dialog = page.getByRole("dialog", { name: "Welche Karte ist gemeint?" })
    await dialog.waitFor()
    const candidates = await dialog.getByRole("group", { name: "Karten zur Auswahl" }).getByRole("button").allTextContents()
    check(
      candidates.length === 2 && candidates.some((c) => c.includes("Forge: Duress")) && candidates.some((c) => c.includes("Forge: Coercion")),
      `deck import: candidates ${JSON.stringify(candidates)}`,
    )
    results["dialogAxe"] = await accessibility(page, "deck import: choosing a card")
    await page.screenshot({ path: path.join(reportDir, "screens", "desktop-deck-import-choose.png") })
    await dialog.getByRole("button").filter({ hasText: "Forge: Duress" }).click()
    await summary.getByText("Eine Zeile ist noch zu klären").waitFor()
    // Gale: the player leaves the line out.
    await open.getByRole("button", { name: "Zeile 7 weglassen" }).click()
    await summary.getByText("Alle Zeilen geklärt").waitFor()
    await page.getByText("Das Deck braucht einen Namen.").waitFor()
    check(await page.getByRole("button", { name: "Deck speichern" }).isDisabled(), "deck import: saving possible without a name")
    await saveImported(page, "E2E Deutsch")

    // 3. A Commander list opened as a text file: checked at once.
    await page.goto(new URL("/decks/import", base).href, { waitUntil: "networkidle" })
    await page.getByText("Füge zuerst eine Liste ein.").waitFor()
    await page.locator('input[type="file"]').setInputFiles({ name: "brawl.txt", mimeType: "text/plain", buffer: Buffer.from(`﻿${COMMANDER_LIST}`, "utf8") })
    summary = page.getByRole("region", { name: "Prüfbericht" })
    await summary.getByText("Alle Zeilen geklärt").waitFor({ timeout: 60_000 })
    check((await rowText(page.getByRole("region", { name: "Kommandeur" }), "Valki")).includes("Forge: Valki, God of Lies"), "deck import: commander row")
    await page.getByText(/Forge spielt das Deck als Commander-Partie/).waitFor()
    await saveImported(page, null)

    // Found again after a reload, and in IndexedDB as saved.
    await page.reload({ waitUntil: "networkidle" })
    const listed = await page.getByRole("list", { name: "Gespeicherte Decks" }).locator('[data-slot="card-title"]').allTextContents()
    await screenshots(page, "desktop-decks-after-import")
    results["checkMs"] = checkTimes
    check(["E2E Brawl", "E2E Deutsch", "E2E Izzet"].every((name) => listed.includes(name)), `deck import: decks listed ${JSON.stringify(listed)}`)
    decks = ((await dumpDatabase(page))["decks"] ?? []) as SavedDeck[]
    const byName = new Map(decks.map((deck) => [deck.name, deck]))
    const izzet = byName.get("E2E Izzet")
    const german = byName.get("E2E Deutsch")
    const brawl = byName.get("E2E Brawl")
    check(izzet?.source.text === ENGLISH_LIST, "deck import: the English list was not kept unchanged")
    check(izzet?.main.some((c) => c.name === "Island" && c.set === "dom" && c.collectorNumber === "254") === true, "deck import: Island (DAR) 254 not stored as dom 254")
    check(izzet?.main.some((c) => c.name === "A-Luminarch Aspirant" && c.oracleId === undefined) === true, "deck import: rebalanced card")
    check(JSON.stringify(izzet?.sideboard.map((c) => [c.count, c.name])) === JSON.stringify([[1, "Lurrus of the Dream-Den"], [2, "Shock"]]), `deck import: English sideboard ${JSON.stringify(izzet?.sideboard)}`)
    check(
      JSON.stringify(german?.main.map((c) => [c.count, c.name])) === JSON.stringify([[6, "Lightning Bolt"], [2, "Duress"], [2, "Rampant Growth"], [4, "Delver of Secrets"], [46, "Forest"]]),
      `deck import: German main ${JSON.stringify(german?.main)}`,
    )
    check(german?.source.text === GERMAN_LIST, "deck import: the German list (with the left-out line) was not kept")
    check(brawl?.format === "commander" && JSON.stringify(brawl.commander.map((c) => c.name)) === JSON.stringify(["Valki, God of Lies"]), `deck import: Brawl ${JSON.stringify(brawl?.commander)}`)
    results["stored"] = decks.map((deck) => ({ name: deck.name, format: deck.format, main: deck.main.length, sideboard: deck.sideboard.length, commander: deck.commander.length }))

    // Scryfall's API: only for the German list's two printings (and their German versions), each answered.
    results["scryfallApi"] = api
    const collections = api.filter((r) => r.url.endsWith("/cards/collection")).length
    check(collections === 1, `deck import: /cards/collection asked ${collections} times`)
    check(api.every((r) => r.status === 200 || (r.status === 404 && /\/cards\/[^/]+\/[^/]+\/de$/.test(r.url))), `deck import: Scryfall answered ${JSON.stringify(api)}`)
    // A 404 for a German version that does not exist is Scryfall's answer "none", not an error of the app.
    for (const error of pageLog.errors.filter((e) => !/api\.scryfall\.com\/cards\/[^/\s]+\/[^/\s]+\/de/.test(e) || !/404/.test(e))) check(false, `deck import: ${error}`)
    check([...pageLog.hosts].every((host) => [new URL(base).host, "cards.scryfall.io", "api.scryfall.com"].includes(host)), `deck import: requests to ${[...pageLog.hosts].join(", ")}`)

    // 9. The library, on these decks; the engine then plays the decks as they end up.
    report["deckLibrary"] = await deckLibrary(browser, context, page, pageLog, base, api)
    decks = ((await dumpDatabase(page))["decks"] ?? []) as SavedDeck[]

    // 10. Games against Forge's AI with these decks, in the browser.
    report["gameSession"] = await gameSession(browser, page, pageLog, base, id, decks)
    // 11. The player's preferences with these decks and the real engine.
    report["preferences"] = await preferences(browser, base, id, decks)
  } finally {
    await context.close()
  }

  // 4. Every saved deck in the real Forge engine (the module the build serves).
  const engineDir = path.join(dist, "engine", id)
  const played = []
  for (const deck of decks) {
    log(`  engine: ${deck.name} (${deck.format})`)
    const result = await playDeck(engineDir, deck)
    played.push(result)
    for (const problem of result.problems) check(false, `deck import: Forge and "${deck.name}": ${problem}`)
  }
  // The three imported decks (one renamed) and the copy whose list was imported again (9).
  check(played.length === 4, `deck import: ${played.length} decks played in the engine`)
  results["engine"] = played
  report["deckImport"] = results
}

// ── 9. Deck library (list, details, actions, export, import again, deck choice) ──

interface LibraryDeck extends SavedDeck {
  readonly id: string
  readonly createdAt: string
  readonly sideboard: readonly SavedCard[]
  readonly companion?: readonly SavedCard[]
}

/** The decks the library lists, in order (titles). */
async function libraryTitles(page: Page): Promise<string[]> {
  return page.getByRole("list", { name: "Gespeicherte Decks" }).getByRole("link").locator('[data-slot="card-title"]').allTextContents()
}

/** Waits until the library lists exactly these decks (the list follows the address and the database). */
async function expectTitles(page: Page, expected: readonly string[], label: string): Promise<void> {
  const deadline = Date.now() + 10_000
  let titles: string[] = []
  while (Date.now() < deadline) {
    titles = await libraryTitles(page)
    if (JSON.stringify(titles) === JSON.stringify(expected)) return
    await page.waitForTimeout(100)
  }
  check(false, `deck library (${label}): listed ${JSON.stringify(titles)}, expected ${JSON.stringify(expected)}`)
}

/** Until no dialog or menu is left: Radix keeps them for their closing animation (axe would see a closing one). */
async function overlaysGone(page: Page): Promise<void> {
  await page.waitForFunction(() => document.querySelector('[role="dialog"], [role="alertdialog"], [role="menu"]') === null)
}

/** An element's layout height (offsetHeight): what it takes on screen, unlike its box during a zoom animation. */
async function layoutHeight(locator: Locator): Promise<number> {
  return locator.evaluate((element) => (element as HTMLElement).offsetHeight)
}

async function deckMenu(page: Page, item: string): Promise<void> {
  await page.getByRole("button", { name: "Mehr" }).click()
  await page.getByRole("menuitem", { name: item }).click()
  // The menu fades out while what it opened appears (Radix keeps it in the DOM, half transparent):
  // checks that follow (axe's contrast above all) must see the page without it.
  await page.waitForFunction(() => document.querySelector('[role="menu"]') === null)
}

async function libraryDecks(page: Page): Promise<Map<string, LibraryDeck>> {
  const decks = ((await dumpDatabase(page))["decks"] ?? []) as LibraryDeck[]
  return new Map(decks.map((deck) => [deck.name, deck]))
}

/** A deck's cards as the engine gets them (and the printing), to compare decks. */
const cardsOf = (cards: readonly SavedCard[] | undefined) => JSON.stringify((cards ?? []).map((card) => [card.count, card.name, card.set ?? null, card.collectorNumber ?? null]))

/** Text of a download. */
async function downloaded(page: Page, click: () => Promise<void>): Promise<{ readonly name: string; readonly text: string }> {
  const [download] = await Promise.all([page.waitForEvent("download"), click()])
  const file = path.join(reportDir, download.suggestedFilename())
  await download.saveAs(file)
  return { name: download.suggestedFilename(), text: fs.readFileSync(file, "utf8") }
}

/** Scrolls through the page (pictures load lazily), then waits until no card picture in `scope` is still loading; how many loaded and failed. */
async function settlePictures(page: Page, scope: Locator): Promise<{ readonly loaded: number; readonly failed: number; readonly loading: number }> {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 400) {
      window.scrollTo(0, y)
      await new Promise((resolve) => setTimeout(resolve, 50))
    }
    window.scrollTo(0, 0)
  })
  const deadline = Date.now() + 30_000
  let states: string[] = []
  while (Date.now() < deadline) {
    states = await scope.locator('[data-slot="card-picture"]').evaluateAll((pictures) => pictures.map((picture) => picture.getAttribute("data-state") ?? ""))
    if (!states.includes("loading")) break
    await page.waitForTimeout(200)
  }
  return { loaded: states.filter((s) => s === "loaded").length, failed: states.filter((s) => s === "failed").length, loading: states.filter((s) => s === "loading").length }
}

/** A backup of these decks in the documented format (to take them into another browser profile). */
function decksBackup(decks: readonly unknown[]): Buffer {
  const now = new Date().toISOString()
  const lines = [
    { type: "header", format: "openmana-backup", formatVersion: 1, schemaVersion: SCHEMA_VERSION, createdAt: now, app: { version: "0.1.0", commit: null }, stores: ["decks", "settings", "matches", "matchLog"] },
    ...decks.map((record) => ({ type: "record", store: "decks", record })),
    { type: "end", counts: { decks: decks.length, settings: 0, matches: 0, matchLog: 0 }, records: decks.length },
  ]
  return gzipSync(`${lines.map((line) => JSON.stringify(line)).join("\n")}\n`)
}

async function deckLibrary(browser: Browser, context: BrowserContext, page: Page, pageLog: PageLog, base: string, api: readonly { url: string; status: number; method: string }[]): Promise<Record<string, unknown>> {
  log("Deck library (list, details, actions, export, import again, deck choice)")
  const results: Record<string, unknown> = {}
  const errorsBefore = pageLog.errors.length
  const apiBefore = api.length

  // 1. The list: every deck with format, counts, commander and companion.
  await page.goto(new URL("/decks", base).href, { waitUntil: "networkidle" })
  await expectTitles(page, ["E2E Brawl", "E2E Deutsch", "E2E Izzet"], "all")
  const list = page.getByRole("list", { name: "Gespeicherte Decks" })
  const row = async (name: string) => (await list.getByRole("link").filter({ has: page.getByText(name, { exact: true }) }).textContent()) ?? ""
  const rows = { izzet: await row("E2E Izzet"), brawl: await row("E2E Brawl"), german: await row("E2E Deutsch") }
  check(rows.izzet.includes("Normal · 60 Karten · Sideboard 3") && rows.izzet.includes("Gefährte: Lurrus aus der Traumhöhle"), `deck library: Izzet row ${rows.izzet}`)
  check(rows.brawl.includes("Commander · 59 Karten · Kommandeur 1") && rows.brawl.includes("Kommandeur: Valki, Gott der Lügen"), `deck library: Brawl row ${rows.brawl}`)
  check(rows.german.includes("Normal · 60 Karten · Sideboard 2"), `deck library: German row ${rows.german}`)
  results["rows"] = rows

  // Search by a card's German name; the query is in the address and survives a reload.
  await page.getByRole("searchbox", { name: "Suchen" }).fill("Zwang")
  await expectTitles(page, ["E2E Deutsch"], "search Zwang")
  check(new URL(page.url()).search === "?q=Zwang", `deck library: address ${page.url()}`)
  await page.reload({ waitUntil: "networkidle" })
  await expectTitles(page, ["E2E Deutsch"], "search after reload")
  check((await page.getByRole("searchbox", { name: "Suchen" }).inputValue()) === "Zwang", "deck library: search lost on reload")
  await page.getByText("1 von 3 Decks").waitFor()
  await page.getByRole("searchbox", { name: "Suchen" }).fill("")
  await page.getByRole("radio", { name: "Commander" }).click()
  await expectTitles(page, ["E2E Brawl"], "format Commander")
  await page.getByRole("radio", { name: "Alle" }).click()
  await expectTitles(page, ["E2E Brawl", "E2E Deutsch", "E2E Izzet"], "format all")
  results["listAxe"] = await accessibility(page, "deck library: list")
  await screenshots(page, "desktop-deck-library")

  // 2. A deck's details: parts, language, the pictures of the named printings (Scryfall's real API).
  await list.getByRole("link").filter({ has: page.getByText("E2E Izzet", { exact: true }) }).click()
  await page.getByRole("heading", { level: 1, name: "E2E Izzet" }).waitFor()
  await page.getByText(/^Lade (das Bild|die Bilder)/).waitFor({ state: "detached", timeout: 60_000 })
  const main = page.getByRole("region", { name: "Hauptdeck" })
  const companion = page.getByRole("region", { name: "Gefährte" })
  check((await main.textContent())?.includes("60 Karten") === true, "deck library: main deck not 60 cards")
  check((await companion.textContent())?.includes("Lurrus aus der Traumhöhle") === true, "deck library: companion not shown")
  check((await page.getByRole("region", { name: "Sideboard" }).textContent())?.includes("3 Karten") === true, "deck library: sideboard not 3 cards")
  const language = (await page.getByRole("region", { name: "Kartensprache" }).textContent()) ?? ""
  check(/\d+ von \d+ Karten nicht ganz deutsch/.test(language) && language.includes("A-Luminarch Aspirant"), `deck library: language ${language}`)
  const pictures = await settlePictures(page, page.locator("main"))
  check(pictures.loaded >= 12 && pictures.failed === 0, `deck library: pictures ${JSON.stringify(pictures)}`)
  const printCalls = api.slice(apiBefore)
  check(printCalls.filter((call) => call.url.endsWith("/cards/collection")).length <= 1, `deck library: /cards/collection asked ${printCalls.length} times`)
  check(printCalls.every((call) => call.status === 200 || (call.status === 404 && /\/cards\/[^/]+\/[^/]+\/de$/.test(call.url))), `deck library: Scryfall answered ${JSON.stringify(printCalls)}`)
  results["details"] = { pictures, scryfallApi: printCalls, language }
  // A card's full view.
  await main.getByRole("button", { name: /Geheimnisstöberer/ }).click()
  const cardDialog = page.getByRole("dialog", { name: "4 × Geheimnisstöberer" })
  await cardDialog.waitFor()
  check((await settlePictures(page, cardDialog)).loaded === 1, "deck library: the card view shows no picture")
  results["cardAxe"] = await accessibility(page, "deck library: card view")
  await page.keyboard.press("Escape")
  await overlaysGone(page)
  results["detailsAxe"] = await accessibility(page, "deck library: details")
  await screenshots(page, "desktop-deck-details")

  // 3. Rename.
  await deckMenu(page, "Umbenennen")
  const renameDialog = page.getByRole("dialog", { name: "Deck umbenennen" })
  await renameDialog.getByLabel("Name des Decks").fill("E2E Izzet Tempo")
  await renameDialog.getByRole("button", { name: "Speichern" }).click()
  await page.getByRole("heading", { level: 1, name: "E2E Izzet Tempo" }).waitFor()

  // 4. Export: copy and real downloads, both lists.
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: new URL(base).origin })
  await deckMenu(page, "Exportieren")
  const exportDialog = page.getByRole("dialog", { name: "Deck exportieren" })
  await exportDialog.waitFor()
  const listText = exportDialog.getByLabel("Deckliste")
  const normalized = await listText.inputValue()
  check(normalized.startsWith("About\nName E2E Izzet Tempo\n\nCompanion\n1 Lurrus of the Dream-Den (IKO) 226\n\nDeck\n4 Delver of Secrets (MID) 47\n"), `deck library: export starts ${JSON.stringify(normalized.slice(0, 160))}`)
  check(normalized.includes("\n20 Island (DAR) 254\n") && normalized.includes("\n1 Daryl, Hunter of Walkers") && normalized.includes("\n\nSideboard\n1 Lurrus of the Dream-Den (IKO) 226\n"), `deck library: export ${JSON.stringify(normalized)}`)
  results["exportAxe"] = await accessibility(page, "deck library: export")
  await page.screenshot({ path: path.join(reportDir, "screens", "desktop-deck-export.png") })
  await exportDialog.getByRole("button", { name: "Kopieren" }).click()
  await page.getByText("Liste kopiert").waitFor()
  check((await page.evaluate(() => navigator.clipboard.readText())) === normalized, "deck library: clipboard differs from the list")
  const normalizedFile = await downloaded(page, () => exportDialog.getByRole("button", { name: "Als Textdatei speichern" }).click())
  check(normalizedFile.name === "E2E Izzet Tempo.txt" && normalizedFile.text === normalized, `deck library: download ${normalizedFile.name}`)
  await exportDialog.getByRole("radio", { name: "Importierte Liste, unverändert" }).click()
  check((await listText.inputValue()) === ENGLISH_LIST, "deck library: the imported list is not shown unchanged")
  const originalFile = await downloaded(page, () => exportDialog.getByRole("button", { name: "Als Textdatei speichern" }).click())
  check(originalFile.name === "E2E Izzet Tempo (Original).txt" && originalFile.text === ENGLISH_LIST, `deck library: original download ${originalFile.name}`)
  await page.keyboard.press("Escape")
  results["export"] = { files: [normalizedFile.name, originalFile.name], normalizedLines: normalized.split("\n").length }

  // The exported list imported again: the same deck, every line clear, no question to Scryfall.
  const apiBeforeRoundTrip = api.length
  await page.goto(new URL("/decks/import", base).href, { waitUntil: "networkidle" })
  const roundTrip = await checkList(page, normalized, "export imported again")
  await roundTrip.getByText("Alle Zeilen geklärt").waitFor()
  check(api.length === apiBeforeRoundTrip, "deck library: importing the exported list asked Scryfall")
  await saveImported(page, "E2E Rundreise")
  let stored = await libraryDecks(page)
  const tempo = stored.get("E2E Izzet Tempo")
  const again = stored.get("E2E Rundreise")
  for (const part of ["main", "sideboard", "companion"] as const) {
    check(cardsOf(again?.[part]) === cardsOf(tempo?.[part]), `deck library: round trip ${part} ${cardsOf(again?.[part])} vs ${cardsOf(tempo?.[part])}`)
  }
  check(tempo?.companion?.length === 1, `deck library: the companion was not kept: ${JSON.stringify(tempo?.companion)}`)

  // 5. Duplicate.
  await page.goto(new URL("/decks", base).href, { waitUntil: "networkidle" })
  await list.getByRole("link").filter({ has: page.getByText("E2E Deutsch", { exact: true }) }).click()
  await page.getByRole("heading", { level: 1, name: "E2E Deutsch" }).waitFor()
  await deckMenu(page, "Duplizieren")
  await page.getByRole("heading", { level: 1, name: "E2E Deutsch (Kopie)" }).waitFor()
  stored = await libraryDecks(page)
  const original = stored.get("E2E Deutsch")
  const copy = stored.get("E2E Deutsch (Kopie)")
  check(copy !== undefined && copy.id !== original?.id && page.url().endsWith(`/decks/${copy.id}`), `deck library: copy ${copy?.id} at ${page.url()}`)
  check(cardsOf(copy?.main) === cardsOf(original?.main) && copy?.source.text === GERMAN_LIST, "deck library: the copy differs from its original")

  // 6. Import the copy's list again: "Zwang" as before, one line left out, confirmed; same id and creation.
  const apiBeforeUpdate = api.length
  await deckMenu(page, "Erneut importieren")
  await page.getByRole("heading", { level: 1, name: "Deck neu importieren" }).waitFor()
  const input = page.getByLabel("Liste im Arena-Format")
  check((await input.inputValue()) === GERMAN_LIST, "deck library: the import does not start from the saved list")
  const edited = GERMAN_LIST.replace("46 Wald", "44 Wald\n2 Insel")
  let summary = await checkList(page, edited, "import again")
  await summary.getByText("Eine Zeile ist noch zu klären").waitFor()
  const duress = await rowText(page.getByRole("region", { name: "Hauptdeck" }), "Zwang")
  check(duress.includes("Forge: Duress") && duress.includes("Wie bisher im Deck"), `deck library: Zwang not decided as before: ${duress}`)
  await page.getByRole("region", { name: "Zu klären" }).getByRole("button", { name: "Zeile 7 weglassen" }).click()
  summary = page.getByRole("region", { name: "Prüfbericht" })
  await summary.getByText("Alle Zeilen geklärt").waitFor()
  check((await page.getByLabel("Name des Decks").inputValue()) === "E2E Deutsch (Kopie)", "deck library: the deck's name is not kept")
  await page.getByRole("button", { name: "Deck ersetzen" }).click()
  const confirmReplace = page.getByRole("alertdialog", { name: "„E2E Deutsch (Kopie)“ ersetzen?" })
  await confirmReplace.waitFor()
  results["replaceAxe"] = await accessibility(page, "deck library: confirm replacing")
  await confirmReplace.getByRole("button", { name: "Deck ersetzen" }).click()
  await page.getByRole("heading", { level: 1, name: "E2E Deutsch (Kopie)" }).waitFor()
  check(api.length === apiBeforeUpdate, `deck library: importing again asked Scryfall ${api.length - apiBeforeUpdate} times (the printings are kept 30 days)`)
  stored = await libraryDecks(page)
  const replaced = stored.get("E2E Deutsch (Kopie)")
  check(replaced?.id === copy?.id && replaced?.createdAt === copy?.createdAt && replaced?.source.text === edited, "deck library: the replaced deck lost its id, creation or list")
  check(
    cardsOf(replaced?.main) === JSON.stringify([[6, "Lightning Bolt", "m11", "149"], [2, "Duress", null, null], [2, "Rampant Growth", "m10", "201"], [4, "Delver of Secrets", "mid", "47"], [44, "Forest", null, null], [2, "Island", null, null]]),
    `deck library: replaced main ${cardsOf(replaced?.main)}`,
  )

  // 7. Delete, after confirming.
  const deletedId = stored.get("E2E Rundreise")?.id
  await page.goto(new URL(`/decks/${deletedId}`, base).href, { waitUntil: "networkidle" })
  await page.getByRole("heading", { level: 1, name: "E2E Rundreise" }).waitFor()
  await deckMenu(page, "Löschen")
  const confirmDelete = page.getByRole("alertdialog", { name: "„E2E Rundreise“ löschen?" })
  await confirmDelete.waitFor()
  results["deleteAxe"] = await accessibility(page, "deck library: confirm deleting")
  await confirmDelete.getByRole("button", { name: "Endgültig löschen" }).click()
  await page.getByRole("heading", { level: 1, name: "Decks" }).waitFor()
  await expectTitles(page, ["E2E Brawl", "E2E Deutsch", "E2E Deutsch (Kopie)", "E2E Izzet Tempo"], "after deleting")
  check(!(await libraryDecks(page)).has("E2E Rundreise"), "deck library: the deleted deck is still stored")
  // The deletion leaves its mark in the same transaction (the ORYX cloud merge must not bring the deck back).
  const marks = ((await dumpDatabase(page))["deckTombstones"] ?? []) as { id?: string; deletedAt?: string }[]
  check(marks.length === 1 && marks[0]?.id === deletedId && /^\d{4}-\d{2}-\d{2}T/.test(marks[0]?.deletedAt ?? ""), `deck library: deletion marks ${JSON.stringify(marks)}`)
  results["deletionMarks"] = marks
  // Order by the last change: the deck imported again, then the renamed one.
  await page.getByRole("combobox", { name: "Sortieren" }).click()
  await page.getByRole("option", { name: "Zuletzt geändert" }).click()
  await expectTitles(page, ["E2E Deutsch (Kopie)", "E2E Izzet Tempo", "E2E Brawl", "E2E Deutsch"], "sorted by change")
  check(new URL(page.url()).search === "?sort=updated", `deck library: sort not in the address ${page.url()}`)

  // 8. Choosing the decks for a game (the page prewarms the engine: decks are there).
  await page.goto(new URL("/play", base).href, { waitUntil: "networkidle" })
  await page.getByText("Noch kein Deck gewählt.").waitFor()
  await page.getByRole("button", { name: "Dein Deck wählen" }).click()
  await page.getByRole("dialog", { name: "Dein Deck wählen" }).getByRole("button", { name: "E2E Izzet Tempo" }).click()
  await page.getByText("E2E Izzet Tempo – Normal · 60 Karten · Sideboard 3").waitFor()
  await page.getByText("Zufällig aus 2 Normal-Decks, jede Partie neu.").waitFor()
  const startGame = page.getByRole("button", { name: "Partie starten" }).first()
  check(await startGame.isEnabled(), "deck library: both decks are set, but a game cannot start")
  check(ENGINE_NOTES.includes(await startNote(page)), `deck library: start note "${await startNote(page)}"`)
  // Leave the page only with the prewarmed engine ready (a reload would cut its download short).
  await enginePanel(page).getByText("Bereit", { exact: true }).waitFor({ timeout: 180_000 })
  await page.getByRole("button", { name: "Deck der KI wählen" }).click()
  const aiDialog = page.getByRole("dialog", { name: "Deck der KI wählen" })
  // Prompt 61: the mode is set, so a Commander deck is left out and one line says so.
  check((await aiDialog.getByRole("button", { name: "E2E Brawl" }).count()) === 0, "deck library: a Commander deck is offered against a normal deck")
  check((await aiDialog.getByText("1 Deck passt nicht zu Normal.").count()) === 1, "deck library: the AI's picker does not say how many decks it leaves out")
  results["aiDialogAxe"] = await accessibility(page, "deck library: the AI's deck")
  await page.screenshot({ path: path.join(reportDir, "screens", "desktop-play-ai-deck.png") })
  await aiDialog.getByRole("button", { name: "E2E Deutsch", exact: true }).click()
  await page.getByText("E2E Deutsch – Normal · 60 Karten · Sideboard 2").waitFor()
  await page.reload({ waitUntil: "networkidle" })
  await page.getByText("E2E Izzet Tempo – Normal · 60 Karten · Sideboard 3").waitFor()
  await page.getByText("E2E Deutsch – Normal · 60 Karten · Sideboard 2").waitFor()
  // A Commander deck: the AI's normal deck no longer fits; random has nothing to draw; a mirror match does.
  await page.getByRole("button", { name: "Dein Deck wählen" }).click()
  await page.getByRole("dialog", { name: "Dein Deck wählen" }).getByRole("button", { name: "E2E Brawl" }).click()
  await page.getByText("Das Deck der KI passt nicht zum Modus deines Decks – wähle ein passendes.").waitFor()
  await page.getByRole("button", { name: "Deck der KI wählen" }).click()
  check(await aiDialog.getByRole("button", { name: "Zufällig" }).isDisabled(), "deck library: random offered without a second Commander deck")
    await aiDialog.getByRole("button", { name: "E2E Brawl" }).click()
  await page.getByText(/^E2E Brawl – Commander/).first().waitFor()
  await page.waitForFunction(() => document.getElementById("play-start-note")?.textContent?.startsWith("Forge"))
  check(await startGame.isEnabled(), "deck library: a mirror match cannot start")
  results["playAxe"] = await accessibility(page, "deck library: play")
  await screenshots(page, "desktop-play-decks")
  const settings = ((await dumpDatabase(page))["settings"] ?? []) as { key: string; value: unknown }[]
  const brawlId = (await libraryDecks(page)).get("E2E Brawl")?.id
  check(
    JSON.stringify(settings.filter((setting) => setting.key.startsWith("play.")).map((setting) => [setting.key, setting.value]).sort()) ===
      JSON.stringify([["play.aiDeck", { kind: "deck", deckId: brawlId }], ["play.humanDeck", brawlId]]),
    `deck library: stored choice ${JSON.stringify(settings)}`,
  )
  results["timings"] = checkTimes

  // 9. A phone with touch, in its own profile (the decks through a backup, no card data): action bars and touch sizes.
  const phoneDecks = ((await dumpDatabase(page))["decks"] ?? []) as LibraryDeck[]
  const phone = await newContext(browser, VIEWPORTS[0]!)
  const phonePage = await phone.newPage()
  const phoneLog = watch(phonePage)
  try {
    const card = await openLocalData(phonePage, base)
    await chooseBackup(card, "decks.jsonl.gz", decksBackup(phoneDecks))
    const dialog = phonePage.getByRole("dialog", { name: "Sicherung laden" })
    await dialog.getByRole("button", { name: "Zusammenführen", exact: true }).click()
    await phonePage.getByText("Sicherung geladen").waitFor()
    const tempoId = phoneDecks.find((deck) => deck.name === "E2E Izzet Tempo")?.id
    await phonePage.goto(new URL(`/decks/${tempoId}`, base).href, { waitUntil: "networkidle" })
    await phonePage.getByRole("heading", { level: 1, name: "E2E Izzet Tempo" }).waitFor()
    await phonePage.getByText("Ohne Kartendaten: englische Namen, keine Bilder").waitFor()
    const bar = phonePage.getByRole("region", { name: "Deck-Aktionen" })
    const tabBar = phonePage.getByRole("navigation", { name: "Hauptnavigation" })
    const placement: unknown[] = []
    for (const top of [0, 700]) {
      await phonePage.evaluate((y) => window.scrollTo(0, y), top)
      await phonePage.waitForTimeout(100)
      const [barBox, tabBox] = [await bar.boundingBox(), await tabBar.boundingBox()]
      placement.push({ top, bar: barBox, tabBar: tabBox })
      check(barBox !== null && tabBox !== null && barBox.y >= 0 && Math.abs(barBox.y + barBox.height - tabBox.y) <= 1, `deck library (phone): action bar not above the tab bar at ${top}px: ${JSON.stringify(placement.at(-1))}`)
    }
    const playHeight = await layoutHeight(bar.getByRole("button", { name: "Mit diesem Deck spielen" }))
    const moreHeight = await layoutHeight(bar.getByRole("button", { name: "Mehr" }))
    check(playHeight >= 44 && moreHeight >= 44, `deck library (phone): action bar buttons ${playHeight}/${moreHeight}px high`)
    await bar.getByRole("button", { name: "Mehr" }).click()
    const itemHeight = await layoutHeight(phonePage.getByRole("menuitem", { name: "Umbenennen" }))
    check(itemHeight >= 44, `deck library (phone): menu entry ${itemHeight}px high`)
    await phonePage.keyboard.press("Escape")
    await overlaysGone(phonePage)
    const overflow = await phonePage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    check(overflow <= 0, `deck library (phone): details overflow by ${overflow}px`)
    results["phoneDetailsAxe"] = await accessibility(phonePage, "deck library (phone): details")
    await phonePage.evaluate(() => window.scrollTo(0, 700))
    await phonePage.screenshot({ path: path.join(reportDir, "screens", "phone-deck-details.png") })
    // Play from the details: the deck is chosen on the play page, whose start stays at the bottom too.
    await bar.getByRole("button", { name: "Mit diesem Deck spielen" }).click()
    await phonePage.getByRole("heading", { level: 1, name: "Spielen" }).waitFor()
    await phonePage.getByText(/^E2E Izzet Tempo – Normal · 60 Karten/).waitFor()
    const startBar = phonePage.getByRole("region", { name: "Partie starten" })
    const [startBox, tabBox] = [await startBar.boundingBox(), await tabBar.boundingBox()]
    check(startBox !== null && tabBox !== null && Math.abs(startBox.y + startBox.height - tabBox.y) <= 1, `deck library (phone): start bar ${JSON.stringify(startBox)} tab bar ${JSON.stringify(tabBox)}`)
    results["phonePlayAxe"] = await accessibility(phonePage, "deck library (phone): play")
    await phonePage.screenshot({ path: path.join(reportDir, "screens", "phone-play-decks.png") })
    // The phone prewarms the engine too; leave only once it is ready (see 8).
    await enginePanel(phonePage).getByText("Bereit", { exact: true }).waitFor({ timeout: 180_000 })
    await phonePage.goto(new URL("/decks", base).href, { waitUntil: "networkidle" })
    await expectTitles(phonePage, ["E2E Brawl", "E2E Deutsch", "E2E Deutsch (Kopie)", "E2E Izzet Tempo"], "phone")
    const listOverflow = await phonePage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    check(listOverflow <= 0, `deck library (phone): list overflows by ${listOverflow}px`)
    results["phoneListAxe"] = await accessibility(phonePage, "deck library (phone): list")
    await screenshots(phonePage, "phone-deck-library")
    results["phone"] = { placement, playButton: playHeight, moreButton: moreHeight, menuEntry: itemHeight }
    for (const error of phoneLog.errors) check(false, `deck library (phone): ${error}`)
  } finally {
    await phone.close()
  }

  // No errors of the app; a 404 for a German version that does not exist is Scryfall's answer "none".
  for (const error of pageLog.errors.slice(errorsBefore).filter((e) => !/api\.scryfall\.com\/cards\/[^/\s]+\/[^/\s]+\/de/.test(e) || !/404/.test(e))) check(false, `deck library: ${error}`)
  results["scryfallApi"] = api.slice(apiBefore)
  return results
}

// ── 10. Game session (the real engine in the browser) ─────────────────────

/** The start button's note when a game can start (engine ready, booting or about to boot). */
const ENGINE_NOTES = ["Forge ist bereit.", "Forge lädt noch – die Partie beginnt, sobald Forge bereit ist.", "Forge startet dafür (einige Sekunden)."]

function enginePanel(page: Page): Locator {
  return page.getByRole("region", { name: "Forge-Engine" })
}

async function startNote(page: Page): Promise<string> {
  return (await page.locator("#play-start-note").first().textContent()) ?? ""
}

/** Engine workers alive at the same time in a page, from now on: never more than one (one engine, about 1 GB). */
function countWorkers(page: Page): { readonly max: () => number; readonly alive: () => number; readonly created: () => number; readonly trace: () => readonly Record<string, unknown>[] } {
  const alive = new Set<unknown>()
  const trace: Record<string, unknown>[] = []
  page.on("framenavigated", (frame) => { if (frame === page.mainFrame()) trace.push({ event: "navigation", at: Date.now(), url: frame.url(), reportedAlive: alive.size }) })
  let max = 0
  let created = 0
  page.on("worker", (worker) => {
    alive.add(worker)
    created++
    max = Math.max(max, alive.size)
    const number = created
    trace.push({ event: "created", at: Date.now(), number, url: worker.url(), document: page.url(), reportedAlive: alive.size })
    worker.on("close", () => { alive.delete(worker); trace.push({ event: "closed", at: Date.now(), number, reportedAlive: alive.size }) })
  })
  return { max: () => max, alive: () => alive.size, created: () => created, trace: () => trace }
}

/** Picks a deck in one of the two choice dialogs (an option's name is the deck's, plus "gewählt" if it is the current one). */
async function chooseDeck(page: Page, which: "Dein Deck wählen" | "Deck der KI wählen", deck: string): Promise<void> {
  await page.getByRole("button", { name: which }).click()
  const name = new RegExp(`^${deck.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}( gewählt)?$`)
  await page.getByRole("dialog", { name: which }).getByRole("button", { name }).click()
  await overlaysGone(page)
}

/** The running game's table (prompt 13): its header region, where the menu is. */
function tableHeader(page: Page): Locator {
  return page.getByRole("region", { name: "Spielstand" })
}

/** What the table shows of one player: life, zone sizes, the cards on the battlefield and in the hand. */
interface SideFacts {
  readonly life: number
  readonly hand: number
  readonly library: number
  readonly graveyard: number
  readonly exile: number
  /** The command zone's size (0 when the table shows none). */
  readonly command: number
  /** Cards on the battlefield (piles counted by their size), without the command zone. */
  readonly permanents: number
  /** The hand's cards as the table draws them: faces and backs. */
  readonly handFaces: number
  readonly handBacks: number
}

/** Reads the table's facts of both players from its regions (the player's bar "Du", the opponent's "Forge-KI"). */
async function tableFacts(page: Page): Promise<{ readonly me: SideFacts; readonly ai: SideFacts }> {
  return page.evaluate(() => {
    const region = (name: string) => document.querySelector(`section[aria-label="${name}"]`)
    const number = (element: Element | null | undefined) => {
      const match = /(-?\d+)\s*$/.exec(element?.textContent ?? "")
      return match ? Number(match[1]) : Number.NaN
    }
    const side = (bar: Element | null, field: Element | null, hand: Element | null) => {
      const count = (label: string) => (bar?.querySelector(`[title="${label}"]`) ? number(bar.querySelector(`[title="${label}"]`)) : 0)
      // A card is a figure (hidden) or a button (a card the player may see, prompt 14); its caption carries its facts.
      const figures = [...(field?.querySelectorAll('[data-slot="game-card"]') ?? [])]
      const caption = (figure: Element) => figure.querySelector('[data-slot="game-card-caption"]')?.getAttribute("title") ?? ""
      const permanents = figures.filter((figure) => !caption(figure).endsWith("Kommandozone")).reduce((sum, figure) => sum + (Number(/(\d+) Karten/.exec(caption(figure))?.[1] ?? 1) || 1), 0)
      return {
        life: number(bar?.querySelector('[title="Lebenspunkte"]')?.querySelector(".tabular-nums")),
        hand: count("Hand"),
        library: count("Bibliothek"),
        graveyard: count("Friedhof"),
        exile: count("Exil"),
        command: count("Kommandozone"),
        permanents,
        handFaces: hand?.querySelectorAll('[data-slot="game-card"]').length ?? 0,
        handBacks: hand?.querySelectorAll('[data-slot="game-card-back"]').length ?? 0,
      }
    }
    const opponentBar = region("Forge-KI")
    return {
      me: side(region("Du"), region("Dein Spielfeld"), region("Deine Hand")),
      ai: side(opponentBar, region("Spielfeld der Forge-KI"), opponentBar?.querySelector('ul[aria-label^="Hand der Forge-KI"]') ?? null),
    }
  })
}

/**
 * The table fits the screen (Bible §6): the page itself never scrolls, the
 * app's frame is gone (the table's own menu leads around the app), every
 * region lies inside the window with room to show something - and where the
 * table layout of the window's aspect ratio puts it (prompt 38,
 * checkTableArrangement). Returns the regions' boxes and the arrangement.
 */
async function checkTableFits(page: Page, label: string): Promise<Record<string, unknown>> {
  const layout = await page.evaluate(() => {
    const areas = Object.fromEntries(
      [...document.querySelectorAll('[data-slot="game-board-area"]')].map((area) => {
        const box = area.getBoundingClientRect()
        return [(area as HTMLElement).dataset["area"] ?? "?", { top: Math.round(box.top), left: Math.round(box.left), width: Math.round(box.width), height: Math.round(box.height) }]
      }),
    )
    // The rows of each battlefield, top to bottom (prompt 38: two rows from TWO_ROWS_MIN_HEIGHT, creatures next to the middle).
    const rows = Object.fromEntries(
      ["opponent-field", "field"].map((name) => [
        name,
        [...document.querySelectorAll(`[data-area="${name}"] [data-slot="game-card-row"]`)].map((row) => ({ label: row.getAttribute("aria-label") ?? "", top: Math.round(row.getBoundingClientRect().top) })).sort((a, b) => a.top - b.top).map((row) => row.label),
      ]),
    )
    return {
      window: { width: window.innerWidth, height: window.innerHeight },
      scroll: { width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight },
      frame: {
        tabBar: document.querySelectorAll('nav[aria-label="Hauptnavigation"]').length,
        sidebar: document.querySelectorAll('[data-slot="sidebar"]').length,
      },
      decision: document.querySelector('[data-slot="game-board"]')?.getAttribute("data-decision") ?? null,
      areas,
      rows,
    }
  })
  const { window: view, scroll, frame, areas } = layout
  check(scroll.width <= view.width && scroll.height <= view.height, `${label}: the page scrolls (${scroll.width}×${scroll.height} in ${view.width}×${view.height})`)
  check(frame.tabBar === 0 && frame.sidebar === 0, `${label}: the app's frame is still there ${JSON.stringify(frame)}`)
  const names = ["header", "opponent", "opponent-field", "center", "field", "me", "decision", "hand"]
  check(names.every((name) => name in areas), `${label}: regions ${Object.keys(areas).join(", ")}`)
  // In a low breit window a decision that needs room takes the stack's place (prompt 15): stack and combat step aside.
  const expanded = layout.decision === "expanded"
  const aside = expanded && tableLayoutOf(view.width, view.height) === "breit" && view.height <= SHORT_HEIGHT
  for (const [name, box] of Object.entries(areas)) {
    if (aside && name === "center") {
      check(box.height === 0, `${label}: stack and combat did not step aside for the decision ${JSON.stringify(box)}`)
      continue
    }
    check(box.top >= 0 && box.left >= 0 && box.top + box.height <= view.height + 1 && box.left + box.width <= view.width + 1, `${label}: region ${name} outside the window ${JSON.stringify(box)}`)
  }
  // Both battlefields get room for cards, the same in each half; the hand is there. A decision that needs room
  // (prompt 15: GameBoard decision="expanded") leaves them at least a row of cards.
  const opponentField = areas["opponent-field"]
  const field = areas["field"]
  const least = expanded ? 64 : 80
  check(opponentField !== undefined && field !== undefined && Math.min(opponentField.height, field.height) >= least, `${label}: battlefields ${opponentField?.height}/${field?.height}px high`)
  check((areas["hand"]?.height ?? 0) >= 80, `${label}: the hand ${areas["hand"]?.height}px high`)
  const arrangement = checkTableArrangement(label, view, areas, layout.decision, layout.rows)
  return { ...layout, arrangement }
}

/** The short: variant (src/index.css: at most 32rem high) in CSS pixels. */
const SHORT_HEIGHT = 512
/** The battlefield's height from which it shows two rows (TWO_ROWS_MIN_HEIGHT in src/game/game-table.tsx). */
const TWO_ROWS_MIN_HEIGHT = 176

type AreaBox = { readonly top: number; readonly left: number; readonly width: number; readonly height: number }

/**
 * The regions where the table layout of the window puts them (prompt 38,
 * docs/design/SPIELTISCH.md §3; layout from tableLayoutOf, the same decision
 * as the CSS variants): hoch one column with the decision at the very bottom;
 * quadrat the battlefields' column with the hand and a right column -
 * Zauberchronik next to the opponent, decision below (from the opponent's
 * battlefield down while expanded); breit a column on each side of the
 * battlefields; breit in a low window the side column of prompts 13-24. And
 * every battlefield shows two rows from TWO_ROWS_MIN_HEIGHT, its creatures
 * next to the middle, one row below.
 */
function checkTableArrangement(label: string, view: { readonly width: number; readonly height: number }, areas: Record<string, AreaBox>, decision: string | null, rows: Record<string, string[]>): Record<string, unknown> {
  const layout = tableLayoutOf(view.width, view.height)
  const short = view.height <= SHORT_HEIGHT
  const name = layout === "breit" && short ? "breit-short" : layout
  const a = (area: string) => areas[area]!
  const bottom = (area: string) => a(area).top + a(area).height
  const right = (area: string) => a(area).left + a(area).width
  const near = (x: number, y: number) => Math.abs(x - y) <= 1
  const failures: string[] = []
  const expect = (ok: boolean, what: string) => {
    if (!ok) failures.push(what)
  }
  /** These regions lie one below the other in this order (each starts where the one before ends, or below). */
  const stacked = (...order: string[]) => {
    for (let i = 1; i < order.length; i++) expect(a(order[i]!).top >= bottom(order[i - 1]!) - 1, `${order[i]} below ${order[i - 1]}`)
  }
  /** These regions share one column (same left edge and width). */
  const column = (...members: string[]) => {
    for (const member of members.slice(1)) expect(near(a(member).left, a(members[0]!).left) && near(a(member).width, a(members[0]!).width), `${member} in the column of ${members[0]}`)
  }
  expect(a("header").top === 0, "header at the top")
  if (layout === "hoch") {
    for (const area of Object.keys(areas)) expect(near(a(area).left, 0) && near(a(area).width, view.width), `${area} across the window`)
    stacked("header", "opponent", "opponent-field", "center", "field", "me", "hand", "decision")
    expect(near(bottom("decision"), view.height), "the decision at the very bottom")
  } else if (layout === "quadrat") {
    expect(near(a("header").width, view.width), "header across the window")
    column("opponent-field", "opponent", "field", "me", "hand")
    expect(near(a("opponent-field").left, 0), "the battlefields on the left")
    stacked("header", "opponent", "opponent-field", "field", "me", "hand")
    expect(near(bottom("hand"), view.height), "the hand at the bottom")
    column("center", "decision")
    expect(near(a("center").left, right("opponent-field")) && near(right("center"), view.width), "stack and combat in the right column")
    expect(near(a("center").top, a("opponent").top), "stack and combat next to the opponent")
    stacked("center", "decision")
    expect(near(bottom("decision"), view.height), "the decision down to the bottom")
    if (decision === "expanded") expect(near(a("decision").top, a("opponent-field").top), "an expanded decision from the opponent's battlefield down")
    else expect(a("decision").top >= bottom("opponent-field") - 1 && a("decision").top <= a("field").top + 1, "the decision from the centre line down")
  } else if (!short) {
    expect(near(a("header").width, view.width), "header across the window")
    column("opponent-field", "opponent", "field", "me", "hand")
    stacked("header", "opponent", "opponent-field", "field", "me", "hand")
    expect(near(bottom("hand"), view.height), "the hand at the bottom")
    expect(near(a("center").left, 0) && near(right("center"), a("opponent-field").left), "stack and combat in the left column")
    expect(near(a("decision").left, right("opponent-field")) && near(right("decision"), view.width), "the decision in the right column")
    for (const side of ["center", "decision"]) expect(near(a(side).top, bottom("header")) && near(bottom(side), view.height), `${side} from the header to the bottom`)
  } else {
    column("opponent-field", "header", "field", "hand")
    expect(near(a("opponent-field").left, 0), "the battlefields on the left")
    stacked("header", "opponent-field", "field", "hand")
    expect(near(bottom("hand"), view.height), "the hand at the bottom")
    const side = right("opponent-field")
    for (const area of ["opponent", "decision", "me", ...(a("center").height > 0 ? ["center"] : [])]) expect(near(a(area).left, side) && near(right(area), view.width), `${area} in the side column`)
    expect(near(a("opponent").top, 0) && near(bottom("me"), view.height), "the opponent next to the header, you next to the hand")
    if (decision === "expanded") expect(near(a("decision").top, a("opponent-field").top) && near(bottom("decision"), a("me").top), "an expanded decision takes both middle rows")
    else stacked("opponent", "center", "decision", "me")
  }
  // Two rows from TWO_ROWS_MIN_HEIGHT (a pixel's leeway at the threshold), the creatures' row next to the middle.
  for (const [area, labels] of Object.entries(rows)) {
    if (labels.length === 0) continue
    const height = a(area).height
    if (Math.abs(height - TWO_ROWS_MIN_HEIGHT) <= 1) continue
    if (height > TWO_ROWS_MIN_HEIGHT) {
      expect(labels.length === 2, `${area} (${height}px) shows two rows ${JSON.stringify(labels)}`)
      const creatures = labels.findIndex((row) => row.startsWith("Kreaturen"))
      expect(creatures === (area === "field" ? 0 : 1), `${area}: the creatures' row next to the middle ${JSON.stringify(labels)}`)
    } else expect(labels.length === 1, `${area} (${height}px) shows one row ${JSON.stringify(labels)}`)
  }
  check(failures.length === 0, `${label}: not the ${name} layout - ${failures.join("; ")} ${JSON.stringify(areas)}`)
  return { layout: name, decision, rows }
}

/**
 * The card pictures of the table: none failed, and every picture on screen
 * has loaded (pictures in a row's hidden part load when it is scrolled to).
 */
async function tablePictures(page: Page, label: string): Promise<{ readonly loaded: number; readonly lazy: number; readonly failed: number; readonly text: number }> {
  const deadline = Date.now() + 30_000
  let states = { loaded: 0, lazy: 0, failed: 0, text: 0, loadingOnScreen: 0 }
  while (Date.now() < deadline) {
    states = await page.evaluate(() => {
      const out = { loaded: 0, lazy: 0, failed: 0, text: 0, loadingOnScreen: 0 }
      for (const picture of document.querySelectorAll('[data-slot="card-picture"]')) {
        const state = picture.getAttribute("data-state")
        const box = picture.getBoundingClientRect()
        const row = picture.closest("ul")?.getBoundingClientRect()
        const onScreen = box.right > 0 && box.left < window.innerWidth && (row === undefined || (box.right > row.left && box.left < row.right))
        if (state === "loaded") out.loaded++
        else if (state === "failed") out.failed++
        else if (state === "missing") out.text++
        else if (onScreen) out.loadingOnScreen++
        else out.lazy++
      }
      return out
    })
    if (states.loadingOnScreen === 0) break
    await page.waitForTimeout(200)
  }
  check(states.failed === 0, `${label}: ${states.failed} card pictures failed`)
  check(states.loadingOnScreen === 0, `${label}: ${states.loadingOnScreen} card pictures on screen still loading`)
  return { loaded: states.loaded, lazy: states.lazy, failed: states.failed, text: states.text }
}

/**
 * Forge's first decision of a game, as the coin toss decides: the player won it
 * (play or draw, before the opening hands) or the AI did (the mulligan).
 */
const FIRST_DECISIONS: Readonly<Record<string, { readonly answers: string; readonly hand: number }>> = {
  "SpielenZiehen": { answers: "SpielenZiehen", hand: 0 },
  "BehaltenMulligan": { answers: "BehaltenMulligan", hand: 7 },
}

/**
 * Checks the running game's first decision and both players on the table
 * against what Forge must show before anyone has played: the decision with
 * Forge's own German words and answers, the life total, no card anywhere but
 * hand, library and (Commander) the command zone, hand + library = the deck;
 * the player's hand face up, the AI's only as backs.
 */
async function checkFirstDecision(page: Page, label: string, expect: { readonly life: number; readonly cards: number; readonly command: number }): Promise<Record<string, unknown>> {
  const decision = page.getByRole("region", { name: "Entscheidung" })
  // The region's words without the phases (prompt 41: a picture, aria-hidden - on the Phasen-Tafel above the question).
  const text = await decision.evaluate((region) => {
    const words = region.cloneNode(true) as Element
    for (const phases of words.querySelectorAll('[data-slot="phase-panel"]')) phases.remove()
    return words.textContent ?? ""
  })
  const answers = (await decision.getByLabel("Antworten, die Forge anbietet").textContent()) ?? ""
  const first = FIRST_DECISIONS[answers]
  check(first !== undefined, `${label}: the first decision offers "${answers}" (${text})`)
  check(text.startsWith("Forge wartet auf deine Entscheidung") && /\?/.test(text), `${label}: the first decision "${text}"`)
  const facts = await tableFacts(page)
  for (const [who, side] of Object.entries(facts)) {
    check(
      side.life === expect.life &&
        (first === undefined || side.hand === first.hand) &&
        side.hand + side.library === expect.cards &&
        side.permanents === 0 &&
        side.graveyard === 0 &&
        side.exile === 0 &&
        side.command === expect.command,
      `${label}: ${who} ${JSON.stringify(side)}`,
    )
  }
  // The player's hand face up, the AI's hand only as backs: Forge hides it (mayView), and so does the table.
  check(facts.me.handFaces === facts.me.hand && facts.me.handBacks === 0, `${label}: the player's hand ${JSON.stringify(facts.me)}`)
  check(facts.ai.handBacks === facts.ai.hand && facts.ai.handFaces === 0, `${label}: the AI's hand ${JSON.stringify(facts.ai)}`)
  const aiHandPictures = await page.locator('ul[aria-label^="Hand der Forge-KI"] img').count()
  check(aiHandPictures === 0, `${label}: ${aiHandPictures} pictures in the AI's hidden hand`)
  return { decision: text, answers, players: facts }
}

/**
 * Prompt 50: the start hand in full screen opens by itself at Forge's mulligan (start-hand-view.tsx). The checks that
 * play on the table close it - closing answers nothing, Forge's question stays in the decision region; `--starthand-only`
 * checks the panel itself. A card view over it closes first. True when something was closed.
 */
async function startHandAway(page: Page): Promise<boolean> {
  let closed = false
  for (let round = 0; round < 3 && (await page.locator('[data-slot="hand-spread"]').count()) > 0; round++) {
    await page.keyboard.press("Escape")
    await page.waitForTimeout(150)
    closed = true
  }
  await page.locator('[data-slot="hand-spread"]').waitFor({ state: "detached", timeout: 10_000 })
  return closed
}

/** Forge waits for the player ("Du bist dran" in the header); the start hand, if it opened, is closed (prompt 50: startHandAway). */
async function youAreAsked(page: Page): Promise<void> {
  await page.waitForFunction(() => [...(document.querySelector('section[aria-label="Spielstand"]')?.querySelectorAll('[data-slot="badge"]') ?? [])].some((badge) => (badge.textContent ?? "").trim() === "Du bist dran"), undefined, { timeout: 180_000 })
  await startHandAway(page)
}

/** Waits until Forge asks the player on the running game's table; if it does not, says what the page shows instead (a refusal, an abort, a silent engine …). */
async function waitForDecision(page: Page): Promise<void> {
  try {
    // The start hand (prompt 50) hides the table from the accessibility tree while it is open: wait for either, close it.
    await page.waitForFunction(() => document.querySelector('[data-slot="hand-spread"]') !== null || [...document.querySelectorAll('section[aria-label="Entscheidung"] h2')].some((heading) => (heading.textContent ?? "").trim() === "Forge wartet auf deine Entscheidung"), undefined, { timeout: 180_000 })
    await startHandAway(page)
    await page.getByRole("region", { name: "Entscheidung" }).getByRole("heading", { name: "Forge wartet auf deine Entscheidung" }).waitFor({ timeout: 180_000 })
  } catch (error) {
    const shown = ((await page.locator("body").innerText().catch(() => "")) || "").replace(/\s+/g, " ").slice(0, 800)
    await page.screenshot({ path: path.join(reportDir, "screens", "no-decision.png") }).catch(() => undefined)
    throw new Error(`no decision of Forge's within 180 s at ${page.url()}; the page shows: ${shown}`, { cause: error })
  }
}

/** Resize only presents: compare the original persisted stream, pending question and Worker identity. */
async function liveResizeCheck(page: Page, label: string): Promise<Record<string, unknown>> {
  await waitForDecision(page)
  await page.waitForTimeout(150) // allow the recorder's existing 100 ms batch to flush
  const before = (await dumpDatabase(page, ["matchLog"]))["matchLog"]
  const question = await page.locator('[data-slot="game-decision"]').getAttribute("data-question")
  check(question !== null && before?.some((entry) => (entry as { message?: { type?: string } }).message?.type === "state"), `${label}: no pending question/original recorded state to compare`)
  const workerRequests: string[] = []
  const request = (r: Request) => { if (r.url().endsWith("/engine-worker.js")) workerRequests.push(r.url()) }
  page.on("request", request)
  const original = page.viewportSize()!
  const layouts: unknown[] = []
  try {
    // The eight sizes and the foldable closed, opened and turned (prompt 38): only the arrangement changes.
    for (const viewport of [...RESPONSIVE_VIEWPORTS, ...FOLD_VIEWPORTS]) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height })
      await page.waitForTimeout(100)
      const layout = await checkTableFits(page, `${label} resize ${viewport.name}`)
      check(await page.locator('[data-slot="game-decision"]').getAttribute("data-question") === question, `${label}: resize changed the pending question`)
      const after = (await dumpDatabase(page, ["matchLog"]))["matchLog"]
      check(JSON.stringify(after) === JSON.stringify(before), `${label}: resize changed original engine state/log/input`)
      await page.screenshot({ path: path.join(reportDir, "screens", `resize-${label}-${viewport.name}.png`) })
      layouts.push({ viewport: viewport.name, layout, unchangedTranscript: JSON.stringify(after) === JSON.stringify(before) })
    }
    check(workerRequests.length === 0, `${label}: resize requested another Worker`)
    return { question, logEntries: before?.length, workerRequests, layouts, evidence: "Full original matchLog messages and accepted inputs byte-compared at every resize while Forge waits; no new Worker request." }
  } finally {
    page.off("request", request)
    await page.setViewportSize(original)
  }
}

/** Starts a game from the play page and waits for Forge's first decision; returns the milliseconds from the click. */
async function startAndWait(page: Page): Promise<number> {
  const started = Date.now()
  await page.getByRole("button", { name: "Partie starten" }).first().click()
  await page.waitForURL(/\/play\/game$/)
  await waitForDecision(page)
  return Date.now() - started
}

/**
 * Waits until the element's animations (and those inside it) have ended: a
 * dialog fading in is half transparent, and axe would measure the contrast of
 * that moment.
 */
async function animationsDone(locator: Locator): Promise<void> {
  await locator.evaluate((element) => Promise.all(element.getAnimations({ subtree: true }).map((animation) => animation.finished.catch(() => undefined))))
}

/** Opens the table's menu (the way around the app, Forge's notices, conceding). */
async function openTableMenu(page: Page): Promise<Locator> {
  await tableHeader(page).getByRole("button", { name: /^Menü/ }).click()
  const menu = page.getByRole("dialog", { name: "Partie" })
  await menu.waitFor()
  await animationsDone(menu)
  return menu
}

/** Concedes from the table's menu after confirming; returns the result region. */
async function concedeGame(page: Page, axeLabel?: string): Promise<{ readonly result: Locator; readonly axe: number | null }> {
  const menu = await openTableMenu(page)
  await menu.getByRole("button", { name: "Aufgeben" }).click()
  const dialog = page.getByRole("alertdialog", { name: "Partie aufgeben?" })
  await dialog.waitFor()
  await page.waitForFunction(() => document.querySelector('[role="dialog"]') === null)
  await animationsDone(dialog)
  const axe = axeLabel ? await accessibility(page, axeLabel) : null
  await dialog.getByRole("button", { name: "Aufgeben" }).click()
  await page.getByRole("heading", { level: 2, name: "Verloren" }).waitFor({ timeout: 60_000 })
  await overlaysGone(page)
  return { result: page.getByRole("region", { name: "Verloren" }), axe }
}

async function loadDecks(page: Page, base: string, decks: readonly unknown[]): Promise<void> {
  const card = await openLocalData(page, base)
  await chooseBackup(card, "decks.jsonl.gz", decksBackup(decks))
  await page.getByRole("dialog", { name: "Sicherung laden" }).getByRole("button", { name: "Zusammenführen", exact: true }).click()
  await page.getByText("Sicherung geladen").waitFor()
}

function engineWorkerRequests(pageLog: PageLog, id: string): number {
  return pageLog.requests.filter((p) => p === `/engine/${id}/engine-worker.js`).length
}

/**
 * Looking at a card in the real game sends nothing (prompt 14): the player's
 * commander or first hand card opens its card view - Forge's name and place,
 * the large picture, and in the first decision (play/draw or the mulligan)
 * nothing Forge offers for it -; closing it leaves Forge waiting as before,
 * without a notice. The view is checked with axe, its buttons for touch size.
 */
async function lookInRealGame(page: Page, label: string, touch = false): Promise<Record<string, unknown>> {
  const decisionBefore = (await page.getByRole("region", { name: "Entscheidung" }).textContent()) ?? ""
  const cards = page.locator('section[aria-label="Dein Spielfeld"] button[data-slot="game-card"], section[aria-label="Deine Hand"] button[data-slot="game-card"]')
  if ((await cards.count()) === 0) {
    // The player won the coin toss: Forge asks "play or draw" before the opening hands - no card of the player yet (a Commander game has its commander).
    check(decisionBefore.includes("SpielenZiehen"), `${label}: no card of the player to look at, and not before the opening hands ("${decisionBefore}")`)
    return { skipped: "no card before the opening hands (play or draw)" }
  }
  const card = cards.first()
  const name = (await card.getAttribute("aria-label")) ?? ""
  check((await card.getAttribute("aria-haspopup")) === "dialog", `${label}: the card "${name}" does not open its view`)
  // Where the card is its own: in the fanned hand the next card covers part of it (prompt 42).
  const position = await cardPoint(card)
  if (touch) await card.tap(position === undefined ? {} : { position })
  else await card.click(position === undefined ? {} : { position })
  const view = page.getByRole("dialog")
  await view.waitFor()
  await animationsDone(view)
  const title = (await view.getByRole("heading").first().textContent()) ?? ""
  const offer = (await view.getByRole("region", { name: "Was Forge anbietet" }).textContent()) ?? ""
  const buttons = await view.getByRole("button").allTextContents()
  // Prompt 47: the view in full screen - Forge's offer is a button under the card (none here), turning a double-faced card one more.
  const offerButtons = await view.locator('[data-slot="card-view-offer"]').getByRole("button").count()
  const turnButtons = await view.getByRole("button", { name: /^Umdrehen/ }).count()
  // Prompt 50: a card of the hand browses the hand - "Vorige Karte" and "Nächste Karte" only look, too.
  const fromHand = (await card.evaluate((element) => element.closest('section[aria-label="Deine Hand"]') !== null))
  const browseButtons = await view.getByRole("button", { name: /^(Vorige|Nächste) Karte$/ }).count()
  const picture = await view.locator('[data-slot="card-picture"]').getAttribute("data-state")
  check(name.startsWith(title) && title.length > 0, `${label}: the card view's title "${title}" for "${name}"`)
  check(offer === "Mit dieser Karte bietet Forge gerade nichts an." && offerButtons === 0 && browseButtons === (fromHand ? 2 : 0) && buttons.length === 1 + turnButtons + browseButtons, `${label}: in the first decision only close and inspection controls are offered ("${offer}", buttons ${buttons.join("|")})`)
  check(picture === "loaded" || picture === "missing", `${label}: the card view's picture ${picture}`)
  const focused = await page.evaluate(() => document.activeElement?.getAttribute("role"))
  check(focused === "dialog", `${label}: the card view does not hold the focus itself (${focused})`)
  const axe = await accessibility(page, `${label}: card view`)
  await page.screenshot({ path: path.join(reportDir, "screens", `${label.replace(/[^a-z]+/gi, "-").toLowerCase()}card-view.png`) })
  const close = view.getByRole("button", { name: "Schließen" })
  const closeHeight = await layoutHeight(close)
  if (touch) check(closeHeight >= 44, `${label}: the card view's "Schließen" ${closeHeight}px high`)
  if (touch) await close.tap()
  else await close.click()
  await page.waitForFunction(() => document.querySelector('[role="dialog"]') === null)
  // Nothing was sent: Forge still waits for the same decision, and no notice came.
  await page.getByRole("region", { name: "Spielstand" }).getByText("Du bist dran", { exact: true }).waitFor()
  const decisionAfter = (await page.getByRole("region", { name: "Entscheidung" }).textContent()) ?? ""
  check(decisionAfter === decisionBefore, `${label}: the decision changed after looking at a card`)
  check((await page.locator("[data-sonner-toast]").count()) === 0, `${label}: a notice appeared after looking at a card`)
  return { card: name, title, offer, picture, axe, closeHeight }
}

/** The decision region's buttons are armed this long after they appear (src/game/card-sheet.tsx ARMING_MS), plus a margin. */
const ARMED_AFTER_MS = 600

/** Forge's words for playing a land (the tap Forge offers for a land in the player's main phase; read by the test only). */
const PLAY_LAND = "Spiele ein Land"

/**
 * Answering Forge in the real game (prompt 15), only through the table: the
 * first decision with Forge's own buttons (play first, then keep the hand),
 * Forge's priority passed with its OK ("Weiter" since prompt 16, which also
 * checks the priority's words and the header's track of the turn's steps in
 * the real game) - attacks and blocks declined, a card
 * discarded when Forge asks - until a land of the player's hand can be
 * played, the land played through its card view (Forge's card.tap), and the
 * priority passed on once more. Every press waits until the buttons are
 * armed, and each one must be taken by Forge: the decision changes (Forge's
 * next question) - a refusal would leave it and fail the test. Nothing is
 * answered by the app itself: between the presses the decision stays as it is.
 */
async function playRealGame(page: Page, label: string, touch = false): Promise<Record<string, unknown>> {
  const started = Date.now()
  const decision = page.getByRole("region", { name: "Entscheidung" })
  const content = decision.locator('[data-slot="game-decision"]')
  const answers = decision.getByRole("group", { name: "Antworten, die Forge anbietet" })
  const hand = page.getByRole("region", { name: "Deine Hand" })
  const presses: string[] = []
  const heights: number[] = []
  const activate = async (locator: Locator) => {
    if (touch) await locator.tap()
    else await locator.click()
  }
  // A card of the fanned hand is pressed where no other card covers it (prompt 42, cardPoint).
  const activateCard = async (locator: Locator) => {
    const position = await cardPoint(locator)
    if (touch) await locator.tap(position === undefined ? {} : { position })
    else await locator.click(position === undefined ? {} : { position })
  }
  /** Waits until Forge waits for the player with a decision; returns its kind (the first line of the decision) and its question. */
  const next = async (): Promise<{ readonly kind: string; readonly question: string | null }> => {
    await youAreAsked(page)
    await waitForDecision(page)
    // The first line is the kind, then - after " · " - the asking card's name, if Forge names one.
    const line = ((await decision.locator('[data-slot="game-decision-header"] p').first().textContent()) ?? "").trim()
    return { kind: line.split(" · ")[0]!.trim(), question: await content.getAttribute("data-question") }
  }
  /** Presses one of Forge's buttons once armed; Forge must take it (its question goes). */
  const press = async (name: string, question: string | null) => {
    const button = answers.getByRole("button", { name, exact: true })
    await button.waitFor()
    heights.push(await layoutHeight(button))
    await page.waitForTimeout(ARMED_AFTER_MS)
    await activate(button)
    presses.push(name)
    await page.waitForFunction((before) => document.querySelector('[data-slot="game-decision"]')?.getAttribute("data-question") !== before, question, { timeout: 180_000 })
  }
  const first = ((await answers.textContent()) ?? "").trim()
  let track: string | null = null
  let land: string | null = null
  let landFrom: number | null = null
  for (let step = 0; step < 120 && land === null && Date.now() - started < 360_000; step++) {
    const { kind, question } = await next()
    if (kind === "Entscheidung") {
      // Play or draw (the player won the coin toss): play first.
      const labels = await answers.getByRole("button").allTextContents()
      await press(labels.includes("Spielen") ? "Spielen" : labels.includes("Nein") ? "Nein" : labels[0]!, question)
    } else if (kind === "Mulligan") {
      await press("Behalten", question)
    } else if (kind === "Priorität") {
      // A land of the hand Forge offers to play: through its card view. None: pass.
      const playable = hand.locator('button[data-slot="game-card"][aria-label$=", spielbar"]')
      for (let index = 0; index < (await playable.count()) && land === null; index++) {
        const card = playable.nth(index)
        const name = (await card.getAttribute("aria-label")) ?? ""
        await activateCard(card)
        const view = page.getByRole("dialog")
        await view.waitFor()
        const offer = view.getByRole("button", { name: PLAY_LAND, exact: true })
        if ((await offer.count()) === 1) {
          landFrom = (await tableFacts(page)).me.permanents
          await page.waitForTimeout(ARMED_AFTER_MS)
          await activate(offer)
          await page.waitForFunction(() => document.querySelector('[role="dialog"]') === null)
          land = name
        } else {
          await closeCardView(page)
        }
      }
      if (land === null) await press("Weiter", question)
    } else if (kind === "Angreifer wählen" || kind === "Angriff bestätigen" || kind === "Blocker wählen") {
      await press("OK", question)
    } else if (kind === "Auswahl") {
      // Forge asks for cards of the hand (discarding down to the hand size): one at a time, Forge ends it.
      await activateCard(hand.locator('button[data-slot="game-card"][data-mark="usable"]').first())
      presses.push("Handkarte wählen")
      await page.waitForTimeout(ARMED_AFTER_MS)
    } else {
      check(false, `${label}: an unexpected decision "${kind}" (${(await decision.textContent()) ?? ""})`)
      break
    }
  }
  check(land !== null, `${label}: no land became playable (${presses.length} presses: ${presses.join(", ")})`)
  let permanents: number | null = null
  if (land !== null) {
    // Forge played it: one more permanent on the player's battlefield, then the priority is passed on.
    await page.waitForFunction(
      (before) => {
        const field = document.querySelector('section[aria-label="Dein Spielfeld"]')
        const count = [...(field?.querySelectorAll('[data-slot="game-card"]') ?? [])].reduce((sum, figure) => {
          const caption = figure.querySelector('[data-slot="game-card-caption"]')?.getAttribute("title") ?? ""
          return caption.endsWith("Kommandozone") ? sum : sum + (Number(/(\d+) Karten/.exec(caption)?.[1] ?? 1) || 1)
        }, 0)
        return count > (before ?? 0)
      },
      landFrom,
      { timeout: 60_000 },
    )
    permanents = (await tableFacts(page)).me.permanents
    const { kind, question } = await next()
    check(kind === "Priorität", `${label}: after the land Forge asks "${kind}"`)
    // Prompt 16: the priority in words, not Forge's status line; the header's track shows Forge's step.
    const words = ((await decision.locator('[data-slot="game-decision-header"] p').nth(1).textContent()) ?? "").trim()
    // Since prompt 46 the player's own priority with an empty stack names the gestures and ends "– oder gib weiter."
    check(!words.startsWith("Priorität:") && /oder (?:weitergeben|gib weiter)\.$/.test(words), `${label}: the priority says "${words}"`)
    // Prompt 41: the track moved from the header into the decision region (Phasen-Tafel / action bar); the header keeps the words.
    track = await decision.locator('[data-slot="phase-track"]').getAttribute("data-phase")
    const current = await decision.locator('[data-slot="phase-track-step"][data-state="current"]').getAttribute("title")
    const line = ((await tableHeader(page).getByRole("button", { name: "Hilfe am Spieltisch", exact: true }).locator("span[id][title]").textContent()) ?? "").trim()
    check(track !== null && current !== null && line.endsWith(current), `${label}: the header's track (${track}, ${current}) and words (${line}) disagree`)
    await press("Weiter", question)
  }
  if (touch) for (const height of heights) check(height >= 44, `${label}: one of Forge's buttons ${height}px high`)
  check((await page.locator("[data-sonner-toast]").count()) === 0, `${label}: a notice appeared while playing (${(await page.locator("[data-sonner-toast]").allTextContents()).join(" | ")})`)
  // Prompt 21: real Forge events reach the session's history, with structured actor/source.
  await page.getByRole("button", { name: "Spielverlauf ansehen", exact: true }).click()
  const history = page.getByRole("dialog", { name: "Spielverlauf", exact: true })
  await history.waitFor()
  const liveEntries = await history.locator("[data-history-entry]").count()
  check(liveEntries > 0, `${label}: the real engine supplied no history`)
  check(await history.locator('[data-history-kind="LAND"][data-history-actor="me"]').count() > 0, `${label}: the player's real land event has no structured actor`)
  const historyAxe = await accessibility(page, `${label}: live Forge history`)
  await history.getByRole("button", { name: "Schließen", exact: true }).click()
  await history.waitFor({ state: "hidden" })
  return { liveHistory: { entries: liveEntries, axe: historyAxe }, first, presses, land, permanentsBefore: landFrom, permanentsAfter: permanents, track, buttonHeights: [Math.min(...heights), Math.max(...heights)], ms: Date.now() - started }
}

/** Verify the final committed traffic and Forge result of a real browser game. */
async function finishedRecordingCheck(page: Page, label: string): Promise<Record<string, unknown>> {
  await page.waitForTimeout(300)
  const data = await dumpDatabase(page)
  const headers = (data["matches"] ?? []) as { id: string; status: string; end: unknown; endedAt: string | null }[]
  const header = headers.find((v) => v.status === "finished")
  check(header !== undefined && header.end !== null && header.endedAt !== null, `${label}: final result was not committed`)
  const log = (data["matchLog"] ?? []).filter((v) => (v as { matchId: string }).matchId === header?.id) as { seq: number; from: string; message: { type: string } }[]
  check(log.every((e, i) => e.seq === i), `${label}: gap in original reception order`)
  for (const type of ["engine.ready", "match.start", "game.started", "state", "question", "concede", "events", "game.end", "match.finished"]) check(log.some((v) => v.message.type === type), `${label}: recording missing ${type}`)
  return { header, entries: log.length, inputs: log.filter((e) => e.from === "player").length, types: [...new Set(log.map((e) => e.message.type))] }
}

async function liveReplayCheck(page: Page, label: string): Promise<Record<string, unknown>> {
  await youAreAsked(page)
  await waitForDecision(page)
  await page.waitForTimeout(300) // flush the last received batch before comparing the read-only inspection
  const before = await dumpDatabase(page)
  const header = (before["matches"] ?? []).find((v) => (v as { status: string }).status === "running") as { id: string; seed: number; engine: { manifestSha256?: string }; human: { deck: unknown }; ai: { deck: unknown } } | undefined
  check(header !== undefined, `${label}: live game was not recorded`)
  if (!header) return { missing: true }
  check(/^[0-9a-f]{64}$/.test(header.engine.manifestSha256 ?? ""), `${label}: exact manifest hash not recorded`)
  const original = (before["matchLog"] ?? []).filter((v) => (v as { matchId: string }).matchId === header.id)
  check(original.some((v) => (v as { message: { type: string } }).message.type === "state") && original.some((v) => (v as { message: { type: string } }).message.type === "question"), `${label}: states or questions missing`)
  const menu = await openTableMenu(page)
  await menu.getByRole("link", { name: "Partien", exact: true }).click()
  await page.getByRole("list", { name: "Gespeicherte Partien" }).getByRole("link", { name: "Ansehen", exact: true }).first().click()
  await page.getByRole("heading", { level: 1, name: "Wiedergabe", exact: true }).waitFor()
  await page.getByRole("button", { name: "Nächster Schritt" }).click()
  const axe = await accessibility(page, `${label}: live match replay`)
  const after = await dumpDatabase(page)
  check(JSON.stringify((after["matchLog"] ?? []).filter((v) => (v as { matchId: string }).matchId === header.id)) === JSON.stringify(original), `${label}: replay sent an input or changed the running recording`)
  await page.getByRole("button", { name: "Wiedergabemenü" }).click()
  await page.getByRole("dialog", { name: "Wiedergabe", exact: true }).getByRole("link", { name: "Zurück zu Partien" }).click()
  await page.getByRole("link", { name: "Spielen", exact: true }).first().click()
  await page.getByRole("button", { name: "Zur laufenden Partie" }).first().click()
  await waitForDecision(page)
  return { matchId: header.id, entries: original.length, seed: header.seed, manifestSha256: header.engine.manifestSha256, axe, noInput: true }
}

async function gameSession(browser: Browser, page: Page, pageLog: PageLog, base: string, id: string, decks: readonly SavedDeck[]): Promise<Record<string, unknown>> {
  log("Game session (prewarm, start, running game, concede, result, reload, refusal, failed boot, phone)")
  const results: Record<string, unknown> = {}
  const errorsBefore = pageLog.errors.length
  const workers = countWorkers(page)

  // 1. Opening "Spielen" with decks prewarms the engine - no click (the choice from 9 is the Commander mirror).
  const opened = Date.now()
  await page.goto(new URL("/play", base).href, { waitUntil: "domcontentloaded" })
  await enginePanel(page).getByText("Bereit", { exact: true }).waitFor({ timeout: 180_000 })
  results["prewarmMs"] = Date.now() - opened
  check((await startNote(page)) === "Forge ist bereit.", `game: start note with a ready engine "${await startNote(page)}"`)
  const readyFacts = await enginePanel(page).locator("dl > div").evaluateAll((rows) => Object.fromEntries(rows.map((row) => [row.querySelector("dt")?.textContent ?? "", row.querySelector("dd")?.textContent ?? ""])))
  check(readyFacts["Sprache von Forge"] === "Deutsch" && readyFacts["Karten"] === "vollständig geladen", `game: engine facts ${JSON.stringify(readyFacts)}`)

  // 2. A Commander game (the mirror match chosen in 9: 59 cards and the commander): Forge's state and its first decision, in German,
  // on the game table (prompt 13): the whole screen, every region in view, the commander in the command zone with its picture.
  results["startCommanderMs"] = await startAndWait(page)
  results["commander"] = await checkFirstDecision(page, "game (Commander)", { life: 40, cards: 59, command: 1 })
  const table: Record<string, unknown> = { desktop: await checkTableFits(page, "game table (desktop)") }
  results["table"] = table
  results["tablePictures"] = await tablePictures(page, "game table (desktop)")
  results["help"] = await helpInteractions(page, "live-desktop", VIEWPORTS[2]!, true)
  const commanders = await page.locator('section[aria-label="Dein Spielfeld"] [data-slot="game-card"]').evaluateAll((figures) =>
    figures
      .filter((figure) => (figure.querySelector('[data-slot="game-card-caption"]')?.getAttribute("title") ?? "").endsWith("Kommandozone"))
      .map((figure) => ({ state: figure.querySelector('[data-slot="card-picture"]')?.getAttribute("data-state"), alt: figure.querySelector("img")?.getAttribute("alt") ?? null })),
  )
  results["commanderInCommandZone"] = commanders
  check(commanders.length === 1 && commanders[0]?.state === "loaded" && commanders[0].alt !== null, `game table: the commander in the command zone ${JSON.stringify(commanders)}`)
  results["playingAxe"] = await accessibility(page, "game: running")
  await page.screenshot({ path: path.join(reportDir, "screens", "desktop-game-table.png") })
  const look = await lookInRealGame(page, "game (desktop)")
  results["look"] = look
  check(!("skipped" in look), "game (desktop): the commander in the command zone could not be looked at")

  // The table follows the window without touching the game: a portrait window, a landscape one, back.
  await page.setViewportSize({ width: 884, height: 1104 })
  table["portraitWindow"] = await checkTableFits(page, "game table (portrait window)")
  await page.screenshot({ path: path.join(reportDir, "screens", "portrait-window-game-table.png") })
  await page.setViewportSize({ width: 1104, height: 884 })
  table["landscapeWindow"] = await checkTableFits(page, "game table (landscape window)")
  await page.setViewportSize({ width: VIEWPORTS[2]!.width, height: VIEWPORTS[2]!.height })
  await waitForDecision(page)
  check(workers.created() === 1, `game table: resizing the window changed the engine (${workers.created()} workers)`)
  results["resizeInvariance"] = await liveResizeCheck(page, "live-desktop")

  // 3. Around the app and back through the table's menu: the game keeps running in the session, the app's frame is back outside it.
  const menu = await openTableMenu(page)
  results["menuAxe"] = await accessibility(page, "game: the table's menu")
  await menu.getByRole("link", { name: "Decks" }).click()
  await page.getByRole("heading", { level: 1, name: "Decks" }).waitFor()
  check((await page.locator('[data-slot="sidebar"]').count()) > 0, "game: the app's frame did not come back outside the game")
  // The explicit launcher exit on Start must retain the provider's protection of a running match.
  await page.locator('[data-slot="sidebar"]').getByRole("link", { name: "Start", exact: true }).click()
  const leaveQuestion = page.waitForEvent("dialog", { timeout: 10_000 })
  const leaving = page.getByRole("button", { name: "Zurück zu ORYX", exact: true }).click()
  const question = await leaveQuestion
  results["oryxLeaveDialog"] = question.type()
  check(question.type() === "beforeunload", `game: ORYX exit did not protect the running match (${question.type()})`)
  await question.dismiss()
  await leaving
  check(new URL(page.url()).origin === new URL(base).origin, "game: cancelling ORYX exit left OpenMana")
  await page.locator('[data-slot="sidebar"] a', { hasText: "Spielen" }).click()
  await page.getByText("Eine Partie läuft", { exact: true }).waitFor()
  check(((await enginePanel(page).locator('[data-slot="badge"]').first().textContent()) ?? "") === "Spielt", "game: the engine panel does not say it plays")
  await page.getByRole("button", { name: "Zur laufenden Partie" }).first().click()
  await waitForDecision(page)
  await checkTableFits(page, "game table (back from the app)")

  results["liveRecordingReplay"] = await liveReplayCheck(page, "game desktop")

  // 4. Conceding needs a confirmation; the result in one word; the spent engine goes, a fresh one is prewarmed.
  const conceded = await concedeGame(page, "game: confirm conceding")
  results["concedeAxe"] = conceded.axe
  const resultText = (await conceded.result.textContent()) ?? ""
  check(resultText.includes("Du hast aufgegeben.") && resultText.includes("Du (E2E Brawl)40 Lebenspunkte"), `game: result "${resultText}"`)
  results["resultAxe"] = await accessibility(page, "game: result")
  await screenshots(page, "desktop-game-result")
  results["finishedRecording"] = await finishedRecordingCheck(page, "game desktop")
  await conceded.result.getByRole("button", { name: "Spielverlauf ansehen" }).click()
  const finishedHistory = page.getByRole("dialog", { name: "Spielverlauf", exact: true })
  await finishedHistory.waitFor()
  const finishedEntries = await finishedHistory.locator("[data-history-entry]").count()
  check(finishedEntries > 0 && await finishedHistory.locator('[data-history-kind="GAME_OUTCOME"]').count() > 0, "game: the finished match lost its Forge outcome history")
  results["finishedHistory"] = { entries: finishedEntries, axe: await accessibility(page, "game: finished history") }
  await finishedHistory.getByRole("button", { name: "Schließen", exact: true }).click()
  await finishedHistory.waitFor({ state: "hidden" })
  const deadline = Date.now() + 180_000
  while (workers.created() < 2 && Date.now() < deadline) await page.waitForTimeout(100)
  check(workers.created() === 2, `game: the next engine was not prewarmed after the result (${workers.created()} workers)`)

  // 5. A Constructed game against a random deck, drawn for this game.
  await conceded.result.getByRole("link", { name: "Zur Deckwahl" }).click()
  await page.getByRole("heading", { level: 1, name: "Spielen" }).waitFor()
  await chooseDeck(page, "Dein Deck wählen", "E2E Izzet Tempo")
  await chooseDeck(page, "Deck der KI wählen", "Zufällig")
  await page.getByText("Zufällig aus 2 Normal-Decks, jede Partie neu.").waitFor()
  await enginePanel(page).getByText("Bereit", { exact: true }).waitFor({ timeout: 180_000 })
  results["startConstructedMs"] = await startAndWait(page)
  results["constructed"] = await checkFirstDecision(page, "game (Constructed)", { life: 20, cards: 60, command: 0 })
  const matchup = await openTableMenu(page)
  const aiDeck = ((await matchup.locator("dl > div", { hasText: "Deck der Forge-KI" }).locator("dd").textContent()) ?? "").trim()
  await page.keyboard.press("Escape")
  await page.waitForFunction(() => document.querySelector('[role="dialog"]') === null)
  results["drawnAiDeck"] = aiDeck
  check(["E2E Deutsch (zufällig gezogen)", "E2E Deutsch (Kopie) (zufällig gezogen)"].includes(aiDeck), `game: the AI's random deck "${aiDeck}"`)
  // Answering Forge (prompt 15): keep, pass, play a land, pass - in the real game.
  results["played"] = await playRealGame(page, "game (Constructed, playing)")
  // Forge plays on after the last press: measure once it waits for the player again (the table stands still).
  await youAreAsked(page)
  results["playedAxe"] = await accessibility(page, "game (Constructed, playing)")
  await page.screenshot({ path: path.join(reportDir, "screens", "desktop-game-played.png") })

  // 6. Reloading ends the game: the browser asks first, afterwards the page says there is none.
  let dialogType: string | null = null
  page.once("dialog", (dialog) => {
    dialogType = dialog.type()
    void dialog.accept()
  })
  await page.reload({ waitUntil: "domcontentloaded" })
  await page.getByText("Gerade läuft keine Partie").waitFor()
  results["reloadDialog"] = dialogType
  check(dialogType === "beforeunload", `game: reloading during a game did not ask first (${dialogType})`)
  check(workers.max() <= 1, `game: ${workers.max()} engines at the same time`)
  results["workers"] = { created: workers.created(), maxAtOnce: workers.max(), trace: workers.trace() }
  for (const error of pageLog.errors.slice(errorsBefore)) if (!droppedPicture(error)) check(false, `game: ${error}`)

  // 7.-8. Failures in a fresh profile: a boot that fails, and a deck Forge refuses.
  results["failures"] = await gameFailures(browser, base, id, decks)
  // 9. A phone with touch.
  results["phone"] = await gamePhone(browser, base, decks)
  // 10. Playing by dragging (prompt 46): a land and a spell with a target, with the mouse and with a thumb.
  results["drag"] = { desktop: await dragInRealGame(browser, base, VIEWPORTS[2]!), phone: await dragInRealGame(browser, base, VIEWPORTS[0]!) }
  return results
}

/** The decks of dragInRealGame (prompt 46): lands and Shock - a spell with a target -, against an AI that only plays lands. */
function dragDecks(): readonly unknown[] {
  const now = new Date().toISOString()
  const deck = (name: string, main: readonly { readonly count: number; readonly name: string }[]) => ({
    id: randomUUID(),
    name,
    format: "constructed",
    main,
    sideboard: [],
    commander: [],
    source: { kind: "arena", text: `Deck\n${main.map((entry) => `${entry.count} ${entry.name}`).join("\n")}`, importedAt: now },
    createdAt: now,
    updatedAt: now,
  })
  return [
    deck("E2E Ziehen", [
      { count: 24, name: "Mountain" },
      { count: 36, name: "Shock" },
    ]),
    deck("E2E Ziehen Gegner", [{ count: 60, name: "Mountain" }]),
  ]
}

/**
 * Playing by dragging in a real game with the real engine (prompt 46) - with the mouse on a desktop, with a thumb
 * (Chrome's touch input) on a phone: in the player's main phase a playable card taken back into the hand and one
 * cancelled (Escape, a second finger) send nothing; a land dragged onto the battlefield is played (it lies there); a
 * card Forge does not mark playable (Shock without mana, a Mountain after the land of the turn) sends nothing; Shock dragged onto the
 * battlefield is cast and Forge asks for its target - answered with the AI's seat, the spell resolves (the AI's life
 * total falls). Every input counted in the game's recording (the player's messages).
 */
async function dragInRealGame(browser: Browser, base: string, viewport: Viewport): Promise<Record<string, unknown>> {
  const label = `game (${viewport.name}, dragging)`
  const touch = viewport.touch
  const context = await newContext(browser, viewport)
  const page = await context.newPage()
  const pageLog = watch(page)
  const started = Date.now()
  const results: Record<string, unknown> = {}
  try {
    await loadDecks(page, base, dragDecks())
    await page.goto(new URL("/play", base).href, { waitUntil: "domcontentloaded" })
    await chooseDeck(page, "Dein Deck wählen", "E2E Ziehen")
    await chooseDeck(page, "Deck der KI wählen", "E2E Ziehen Gegner")
    await enginePanel(page).getByText("Bereit", { exact: true }).waitFor({ timeout: 180_000 })
    results["startMs"] = await startAndWait(page)
    const decision = page.getByRole("region", { name: "Entscheidung" })
    const answers = decision.getByRole("group", { name: "Antworten, die Forge anbietet" })
    const card = (id: number) => page.locator(`[data-area="hand"] button[data-slot="game-card"][data-card="${id}"]`)
    /** The player's messages in the game's recording so far. */
    const inputs = async () => ((await dumpDatabase(page, ["matchLog"]))["matchLog"] ?? []).filter((entry) => (entry as { from: string }).from === "player").length
    const activate = async (locator: Locator) => (touch ? locator.tap() : locator.click())
    const press = async (name: string) => {
      const button = answers.getByRole("button", { name, exact: true })
      await button.waitFor()
      await page.waitForTimeout(ARMED_AFTER_MS)
      await activate(button)
    }
    /** Forge waits for the player again with a decision other than `question`. */
    const nextQuestion = (question: string | null) => page.waitForFunction((before) => document.querySelector('[data-slot="game-decision"]')?.getAttribute("data-question") !== before, question, { timeout: 120_000 })
    const named = (label: string, names: readonly string[]) => names.some((name) => label.startsWith(name))
    const steps: string[] = []
    let cancels: Record<string, unknown> | null = null
    let land: Record<string, unknown> | null = null
    let unplayable: Record<string, unknown> | null = null
    let spell: Record<string, unknown> | null = null
    let casting = false
    let aiLife: number | null = null
    for (let step = 0; step < 120 && aiLife === null && Date.now() - started < 420_000; step++) {
      await youAreAsked(page)
      await waitForDecision(page)
      await page.waitForTimeout(150)
      const view = await readTable(page)
      steps.push(view.kind)
      if (view.kind === "Entscheidung") {
        await press(view.answers.some((button) => button.name === "Spielen") ? "Spielen" : view.answers.find((button) => button.enabled)!.name)
      } else if (view.kind === "Mulligan") {
        await press("Behalten")
      } else if (view.kind === "Priorität") {
        const field = await battlefieldPoint(page)
        const stackEmpty = view.answers.some((button) => button.meaning === "pass" && button.name === "Weiter")
        const mine = view.owner === "me" && (view.phase === "MAIN1" || view.phase === "MAIN2") && stackEmpty
        const playable = view.hand.filter((each) => each.mark === "usable")
        const shock = playable.find((each) => named(each.label, ["Schock", "Shock"]))
        if (casting && !stackEmpty) {
          await press("Verrechnen lassen")
          continue
        }
        if (casting) {
          // Shock resolved: the AI's life total fell.
          const life = (await tableFacts(page)).ai.life
          aiLife = life
          check(life < 20, `${label}: after Shock the AI has ${life} life`)
          break
        }
        if (mine && cancels === null && playable.length > 0) {
          // Taken back into the hand, and cancelled (Escape / a second finger): nothing is sent, nothing opens.
          const before = await inputs()
          const target = card(playable[0]!.id)
          await dragCard(page, target, field, touch, "hand")
          await page.waitForTimeout(600)
          await dragCard(page, target, field, touch, touch ? "finger" : "escape")
          await page.waitForTimeout(600)
          const after = await inputs()
          const question = await decision.locator('[data-slot="game-decision"]').getAttribute("data-question")
          cancels = { card: playable[0]!.label, before, after, question: question === view.question, dialogs: await page.getByRole("dialog").count() }
          check(after === before && question === view.question && (await page.getByRole("dialog").count()) === 0, `${label}: taking a card back or cancelling the drag sent or opened something ${JSON.stringify(cancels)}`)
          continue
        }
        const stuck = view.hand.find((each) => each.mark !== "usable")
        if (mine && unplayable === null && stuck !== undefined) {
          // A card Forge does not mark playable (Shock without mana, a Mountain after the land of the turn): dropped, nothing is
          // sent, no words made up - since prompt 51 one toast says why: Forge's land reason or that Forge offers nothing.
          const before = await inputs()
          await dragCard(page, card(stuck.id), field, touch)
          await page.waitForTimeout(800)
          const after = await inputs()
          const notices = await toastTexts(page)
          unplayable = { card: stuck.label, before, after, notices, inHand: (await card(stuck.id).count()) === 1 }
          const honest = notices.length === 1 && [LIMIT_WORDS, TIMING_WORDS, UNOFFERED_ACTION_WORDS].includes(notices[0]!)
          check(after === before && honest && (await card(stuck.id).count()) === 1, `${label}: dropping a card Forge does not mark playable ${JSON.stringify(unplayable)}`)
          continue
        }
        const landCard = playable.find((each) => named(each.label, ["Gebirge", "Mountain"]))
        if (mine && land === null && landCard !== undefined) {
          await dragCard(page, card(landCard.id), field, touch)
          await page.waitForFunction((id) => document.querySelector(`section[aria-label="Dein Spielfeld"] [data-card="${id}"], section[aria-label="Dein Spielfeld"] [data-pile-cards~="${id}"]`) !== null, String(landCard.id), { timeout: 60_000 })
          land = { card: landCard.label, turn: view.turn }
          continue
        }
        if (mine && land !== null && shock !== undefined) {
          // Shock dragged onto the battlefield: cast - Forge asks for its target.
          const before = await inputs()
          await dragCard(page, card(shock.id), field, touch)
          await nextQuestion(view.question)
          await waitForDecision(page)
          const asked = await readTable(page)
          const target = page.locator('[data-area="opponent"] button[data-slot="game-player"][data-mark="usable"]')
          check(asked.kind === "Auswahl" && (await target.count()) === 1, `${label}: after Shock Forge asks "${asked.line}" (${asked.text}), the AI's seat ${await target.count()}`)
          spell = { card: shock.label, asked: asked.line, text: asked.text, inputs: (await inputs()) - before }
          check((await inputs()) - before === 1, `${label}: dropping Shock sent ${(await inputs()) - before} inputs`)
          casting = true
          if ((await target.count()) === 1) {
            await page.waitForTimeout(ARMED_AFTER_MS)
            await activate(target)
          }
          continue
        }
        await press(stackEmpty ? "Weiter" : "Verrechnen lassen")
      } else if (view.kind === "Auswahl") {
        // The target chosen: Forge's OK, where it asks for one; a card of the hand to discard otherwise.
        const ok = view.answers.find((button) => button.enabled && button.name === "OK")
        if (ok !== undefined) await press("OK")
        else if (!casting) await activate(page.locator('[data-area="hand"] button[data-slot="game-card"][data-mark="usable"]').first())
        else {
          const target = page.locator('[data-area="opponent"] button[data-slot="game-player"][data-mark="usable"]')
          await page.waitForTimeout(ARMED_AFTER_MS)
          await activate(target)
        }
        await page.waitForTimeout(ARMED_AFTER_MS)
      } else if (view.kind === "Kosten bezahlen") {
        await press(view.answers.find((button) => button.enabled && button.name !== "Abbrechen")!.name)
      } else if (view.kind === "Angreifer wählen" || view.kind === "Angriff bestätigen" || view.kind === "Blocker wählen") {
        await press("OK")
      } else {
        check(false, `${label}: an unexpected decision "${view.kind}" (${view.line} ${view.text})`)
        break
      }
    }
    check(cancels !== null && land !== null && unplayable !== null && spell !== null && aiLife !== null, `${label}: not everything was dragged ${JSON.stringify({ cancels, land, unplayable, spell, aiLife, steps })}`)
    await page.screenshot({ path: path.join(reportDir, "screens", `${viewport.name}-game-dragged.png`) })
    await concedeGame(page)
    for (const error of pageLog.errors) if (!droppedPicture(error)) check(false, `${label}: ${error}`)
    return { cancels, land, unplayable, spell, aiLife, steps: steps.length, ms: Date.now() - started }
  } finally {
    await context.close()
  }
}

/** Prompt 49: the decks of the opponent's-turn game - the player's lands and Shock (a reaction), the AI's lands, an Elf and Bears to cast and attack with. */
function opponentDecks(): readonly unknown[] {
  const now = new Date().toISOString()
  const deck = (name: string, main: readonly { readonly count: number; readonly name: string }[]) => ({
    id: randomUUID(),
    name,
    format: "constructed",
    main,
    sideboard: [],
    commander: [],
    source: { kind: "arena", text: `Deck\n${main.map((entry) => `${entry.count} ${entry.name}`).join("\n")}`, importedAt: now },
    createdAt: now,
    updatedAt: now,
  })
  return [
    deck("E2E Gegnerzug", [
      { count: 26, name: "Mountain" },
      { count: 34, name: "Shock" },
    ]),
    deck("E2E Gegnerzug KI", [
      { count: 24, name: "Forest" },
      { count: 18, name: "Llanowar Elves" },
      { count: 18, name: "Grizzly Bears" },
    ]),
  ]
}

/** What the page saw of the stage and the turn band (an init script records every step's appearance with its time). */
interface StageSeen {
  readonly key: string
  readonly kind: string
  readonly actor: string
  readonly title: string
  readonly at: number
  readonly cards: number
  /** How it went on (`data-stage-mode`, 2026-10-14): tempo, stepwise, paused, replay. */
  readonly status: string
  /** When the step stopped being shown by itself (released or gone). */
  readonly end?: number
}

/** Records every step of the opponent's stage, every turn band and every "Zuletzt" line the page shows, with page time (prompt 49; the line since 2026-10-14). */
function stageRecorder(): void {
  const state = { key: null as string | null, band: null as string | null, line: null as string | null }
  const seen: unknown[] = []
  const again: unknown[] = []
  const bands: unknown[] = []
  const lines: unknown[] = []
  const together: unknown[] = []
  ;(window as unknown as { __again: unknown[] }).__again = again
  ;(window as unknown as { __lines: unknown[]; __together: unknown[] }).__lines = lines
  ;(window as unknown as { __lines: unknown[]; __together: unknown[] }).__together = together
  ;(window as unknown as { __stage: unknown[]; __bands: unknown[] }).__stage = seen
  ;(window as unknown as { __stage: unknown[]; __bands: unknown[] }).__bands = bands
  const look = () => {
    const stage = document.querySelector<HTMLElement>('[data-slot="opponent-stage"]')
    const key = stage?.dataset["step"] ?? null
    // How long a step was shown before the game went on: from its appearance until it is gone (since 2026-10-14 the stage goes with the release).
    const open = seen.at(-1) as { key: string; end?: number } | undefined
    if (open !== undefined && open.end === undefined && open.key !== key) open.end = performance.now()
    if (key !== state.key) {
      state.key = key
      // A step counts once, at its first appearance (a step shown again would be a step played back over a newer moment: flagged).
      if (stage !== null && key !== null && seen.some((each) => (each as { key: string }).key === key)) again.push({ key, at: performance.now() })
      else if (stage !== null && key !== null) {
        seen.push({ key, kind: stage.dataset["kind"], actor: stage.dataset["actor"], title: (stage.querySelector("h2")?.textContent ?? "").trim(), at: performance.now(), cards: Number(stage.dataset["cards"] ?? 0), status: stage.dataset["stageMode"] ?? "" })
      }
    }
    const band = document.querySelector<HTMLElement>('[data-slot="turn-band"]')
    const text = band === null ? null : (band.textContent ?? "").trim()
    if (text !== state.band) {
      state.band = text
      if (text !== null) bands.push({ text, seat: band?.dataset["seat"], at: performance.now() })
    }
    // The "Zuletzt" line: every text it showed, and whether it ever stood beside a held stage (it must not).
    const line = document.querySelector<HTMLElement>('[data-slot="last-move"]')
    const lineText = line === null ? null : (line.textContent ?? "").trim()
    if (lineText !== state.line) {
      state.line = lineText
      if (lineText !== null) lines.push({ text: lineText, rests: line?.hasAttribute("data-rests") ?? false, at: performance.now() })
    }
    if (line !== null && stage !== null) together.push({ key, line: lineText, at: performance.now() })
  }
  const start = () => new MutationObserver(look).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["data-step", "data-slot"] })
  if (document.documentElement) start()
  else document.addEventListener("DOMContentLoaded", start)
}

async function stageLog(page: Page): Promise<{
  readonly steps: readonly StageSeen[]
  readonly again: readonly { readonly key: string }[]
  readonly bands: readonly { readonly text: string; readonly seat: string; readonly at: number }[]
  readonly lines: readonly { readonly text: string; readonly rests: boolean; readonly at: number }[]
  readonly together: readonly { readonly key: string; readonly line: string }[]
}> {
  return page.evaluate(() => {
    const w = window as unknown as { __stage: StageSeen[]; __again: { key: string }[]; __bands: { text: string; seat: string; at: number }[]; __lines: { text: string; rests: boolean; at: number }[]; __together: { key: string; line: string }[] }
    return { steps: w.__stage, again: w.__again, bands: w.__bands, lines: w.__lines, together: w.__together }
  })
}

/** The "Zuletzt" line (2026-10-14) where it stands: one line inside the board, never over the hand, the decision or the header, no control in it. Null: none shown. */
async function lastMoveFacts(page: Page): Promise<Record<string, unknown> | null> {
  return page.evaluate(() => {
    const line = document.querySelector<HTMLElement>('[data-slot="last-move"]')
    if (line === null || line.getClientRects().length === 0) return null
    const r = line.getBoundingClientRect()
    const board = document.querySelector('[data-slot="game-board"]')!.getBoundingClientRect()
    const overlaps = (name: string) => {
      const area = document.querySelector(`section[data-area="${name}"]`)?.getBoundingClientRect()
      return area !== undefined && !(area.bottom <= r.top + 1 || area.top >= r.bottom - 1 || area.right <= r.left + 1 || area.left >= r.right - 1)
    }
    return {
      text: (line.textContent ?? "").trim(),
      box: { left: Math.round(r.left), top: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) },
      insideBoard: r.left >= board.left - 1 && r.top >= board.top - 1 && r.right <= board.right + 1 && r.bottom <= board.bottom + 1,
      oneLine: r.height <= 28,
      controls: line.querySelectorAll("button, a, input, [tabindex], [data-stage-next]").length,
      insideStage: line.closest('[data-slot="opponent-stage"]') !== null,
      overHand: overlaps("hand"),
      overDecision: overlaps("decision"),
      overHeader: overlaps("header"),
    }
  })
}

/** The stage, its box, its cards' boxes and its "Weiter" (prompt 49): whole, inside the board, never over the hand or the decision. */
async function stageFacts(page: Page): Promise<Record<string, unknown> | null> {
  return page.evaluate(() => {
    const stage = document.querySelector<HTMLElement>('[data-slot="opponent-stage"]')
    if (stage === null) return null
    const box = (element: Element | null) => {
      const r = element?.getBoundingClientRect()
      return r === undefined ? null : { left: Math.round(r.left), top: Math.round(r.top), right: Math.round(r.right), bottom: Math.round(r.bottom), width: Math.round(r.width), height: Math.round(r.height) }
    }
    const inside = (inner: DOMRect, outer: DOMRect) => inner.left >= outer.left - 1 && inner.top >= outer.top - 1 && inner.right <= outer.right + 1 && inner.bottom <= outer.bottom + 1
    const stageBox = stage.getBoundingClientRect()
    const board = document.querySelector('[data-slot="game-board"]')!.getBoundingClientRect()
    const cards = [...stage.querySelectorAll<HTMLElement>(".table-stage-card")].filter((card) => card.getClientRects().length > 0).map((card) => {
      const r = card.getBoundingClientRect()
      const picture = card.querySelector('[data-slot="card-picture"], [data-slot="game-card-back"]')?.getBoundingClientRect()
      return { width: Math.round(r.width), height: Math.round(r.height), inside: inside(r, stageBox), whole: picture !== undefined && Math.abs(picture.width / picture.height - 63 / 88) < 0.02 && inside(picture, stageBox) }
    })
    const next = stage.querySelector<HTMLElement>("[data-stage-next]")
    const overlaps = (name: string) => {
      const area = document.querySelector(`section[data-area="${name}"]`)?.getBoundingClientRect()
      return area !== undefined && !(area.bottom <= stageBox.top + 1 || area.top >= stageBox.bottom - 1 || area.right <= stageBox.left + 1 || area.left >= stageBox.right - 1)
    }
    const text = stage.querySelector(".table-stage-body")
    return {
      key: stage.dataset["step"],
      kind: stage.dataset["kind"],
      title: (stage.querySelector("h2")?.textContent ?? "").trim(),
      lines: [...stage.querySelectorAll("li")].map((li) => (li.textContent ?? "").trim()),
      stage: box(stage),
      insideBoard: inside(stageBox, board),
      cards,
      next: next === null ? null : box(next),
      textOverflows: text !== null && text.scrollHeight > text.clientHeight + 1,
      overHand: overlaps("hand"),
      overDecision: overlaps("decision"),
      overHeader: overlaps("header"),
      // Since 2026-10-14 (compact): in hoch never over the player's battlefield or the stack bar.
      overField: overlaps("field"),
      overCenter: overlaps("center"),
      mode: stage.dataset["stageMode"],
      animations: stage.getAnimations({ subtree: true }).length,
      badge: [...document.querySelectorAll('section[aria-label="Spielstand"] [data-slot="badge"]')].map((badge) => (badge.textContent ?? "").trim()),
    }
  })
}

/** The player's inputs of the running game's recording (matchLog), by type. */
async function recordedInputs(page: Page): Promise<Record<string, number>> {
  await page.waitForTimeout(150) // the recorder's 100 ms batch
  const log = ((await dumpDatabase(page, ["matchLog"]))["matchLog"] ?? []) as { from: string; message: { type: string } }[]
  const counts: Record<string, number> = {}
  for (const entry of log) if (entry.from === "player") counts[entry.message.type] = (counts[entry.message.type] ?? 0) + 1
  return counts
}

/** Opens the table's menu and sets the opponent's tempo and the waiting after every action (prompt 49), as a player does. */
async function setOpponentTempo(page: Page, tempo: "Langsam" | "Normal" | "Schnell", stepwise: boolean): Promise<void> {
  const menu = await openTableMenu(page)
  const section = menu.getByRole("region", { name: "Gegnerzug" }).or(menu.locator('section[aria-labelledby="game-opponent-turn-title"]'))
  const radio = section.getByRole("radio", { name: new RegExp(`^${tempo}`) })
  await radio.click()
  await page.waitForFunction((element) => element?.getAttribute("aria-checked") === "true", await radio.elementHandle(), { timeout: 10_000 })
  const toggle = section.getByRole("switch", { name: "Nach jeder Gegneraktion warten" })
  if ((await toggle.getAttribute("aria-checked")) !== String(stepwise)) await toggle.click()
  await page.waitForFunction(([wanted]) => document.querySelector('[role="switch"]')?.getAttribute("aria-checked") === wanted, [String(stepwise)])
  await page.keyboard.press("Escape")
  await page.waitForFunction(() => document.querySelector('[role="dialog"]') === null)
}

/**
 * The opponent's turn in a real game with the real engine (prompt 49, `--opponent-only`): the Forge AI plays lands,
 * casts creatures and attacks while the player plays a land per turn and answers a spell with Shock.
 *  - Every public action of the AI appears on the stage one after the other, at the tempo (Normal by default; then
 *    Schnell and Langsam switched in the menu during the game), and the game never runs on unseen: the engine holds
 *    (the header says "Gegnerzug") until the stage released the action.
 *  - Stepwise ("Nach jeder Gegneraktion warten"): the stage waits however long the player looks; a double tap or a
 *    key held down moves on exactly one step; "Weiter" sends only observation.release, never an answer or a pass.
 *  - A real decision of the player (Forge asks about the AI's spell on the stack) interrupts: the stage is gone, the
 *    "Unterbrechung" line and Forge's controls are there at once, and Shock is cast in answer.
 *  - Each of the player's lands lies in its own turn ("Zug N · Dein Zug" different), with the AI's turn shown between.
 *  - While the stage holds: the table at hoch, quadrat, breit and a small landscape phone (the stage whole inside the
 *    board, cards whole, never over the hand, the decision or the header; "Weiter" at least 44 px on touch), axe, a tab
 *    in the background (nothing moves on), less motion (no animation, "Weiter" works).
 *  - The settings: saved at once, read back after a reload, never in the ORYX cloud's collection (display.*).
 *  - The recording replays the same public steps, read only.
 */
async function opponentTurnInRealGame(browser: Browser, base: string, viewport: Viewport): Promise<Record<string, unknown>> {
  const label = `opponent's turn (${viewport.name})`
  const touch = viewport.touch
  const context = await newContext(browser, viewport)
  await context.addInitScript(stageRecorder)
  const page = await context.newPage()
  const pageLog = watch(page)
  const started = Date.now()
  const results: Record<string, unknown> = {}
  const shots: string[] = []
  const shot = async (name: string) => {
    const file = path.join(reportDir, "screens", `opponent-${viewport.name}-${name}.png`)
    await page.screenshot({ path: file })
    shots.push(path.relative(reportDir, file))
  }
  try {
    await loadDecks(page, base, opponentDecks())
    // The desktop game with the card data (the stage's cards as real pictures), the phone's without (Forge's words).
    if (!touch) results["cardDataInstallMs"] = await installFromSettings(await openCardData(page, base), label)
    // The settings page: Normal is the default; a choice is saved at once and read back after a reload.
    await page.goto(new URL("/settings", base).href, { waitUntil: "domcontentloaded" })
    const card = page.getByRole("region", { name: "Gegnerzug" })
    await card.waitFor()
    check((await card.getByRole("radio", { name: /^Normal/ }).getAttribute("aria-checked")) === "true", `${label}: Normal is not the default tempo`)
    // Once the settings are read (the controls are enabled), each choice is saved at once.
    await page.waitForFunction(() => document.querySelector('[aria-labelledby="settings-opponent-turn-title"] [role="radio"]:not([disabled])') !== null)
    await card.getByRole("radio", { name: /^Schnell/ }).click()
    await page.waitForFunction(() => [...document.querySelectorAll('[aria-labelledby="settings-opponent-turn-title"] [role="radio"]')].some((radio) => radio.getAttribute("aria-checked") === "true" && (radio.getAttribute("aria-labelledby") ?? "") !== "" && document.getElementById(radio.getAttribute("aria-labelledby")!)?.textContent?.startsWith("Schnell")), undefined, { timeout: 10_000 })
    await card.getByRole("switch", { name: "Nach jeder Gegneraktion warten" }).click()
    await page.waitForFunction(() => document.querySelector('[aria-labelledby="settings-opponent-turn-title"] [role="switch"]')?.getAttribute("aria-checked") === "true", undefined, { timeout: 10_000 })
    await page.reload({ waitUntil: "domcontentloaded" })
    await page.waitForFunction(() => document.querySelector('[aria-labelledby="settings-opponent-turn-title"] [role="radio"]:not([disabled])') !== null)
    await card.waitFor()
    const reloaded = {
      fast: (await card.getByRole("radio", { name: /^Schnell/ }).getAttribute("aria-checked")) === "true",
      stepwise: (await card.getByRole("switch", { name: "Nach jeder Gegneraktion warten" }).getAttribute("aria-checked")) === "true",
    }
    const stored = ((await dumpDatabase(page, ["settings"]))["settings"] ?? []) as { key: string; value: unknown }[]
    check(reloaded.fast && reloaded.stepwise, `${label}: the tempo settings were not read back after a reload ${JSON.stringify(reloaded)}`)
    check(stored.some((record) => record.key === "display.opponentTempo" && record.value === "fast") && stored.some((record) => record.key === "display.opponentStepwise" && record.value === true), `${label}: the settings are not stored under display.* ${JSON.stringify(stored.map((record) => record.key))}`)
    if (viewport.touch) {
      const radio = await card.getByRole("radio", { name: /^Langsam/ }).boundingBox()
      const option = await card.locator('label:has([role="radio"])').first().boundingBox()
      check(option !== null && option.height >= 44, `${label}: a tempo option is smaller than 44 px (${JSON.stringify({ radio, option })})`)
    }
    results["settingsAxe"] = await accessibility(page, `${label}: settings`)
    await card.screenshot({ path: path.join(reportDir, "screens", `opponent-${viewport.name}-settings.png`) })
    // Back to the default for the game: Normal, without waiting.
    await card.getByRole("radio", { name: /^Normal/ }).click()
    await card.getByRole("switch", { name: "Nach jeder Gegneraktion warten" }).click()
    await page.waitForFunction(() => document.querySelector('[aria-labelledby="settings-opponent-turn-title"] [role="switch"]')?.getAttribute("aria-checked") === "false", undefined, { timeout: 10_000 })
    await page.waitForTimeout(300)
    const back = Object.fromEntries((((await dumpDatabase(page, ["settings"]))["settings"] ?? []) as { key: string; value: unknown }[]).map((record) => [record.key, record.value]))
    check(back["display.opponentTempo"] === "normal" && back["display.opponentStepwise"] === false, `${label}: the settings did not go back to Normal without waiting ${JSON.stringify(back)}`)
    results["settingsReload"] = { ...reloaded, keys: stored.map((record) => record.key).filter((key) => key.startsWith("display.")) }
    // The desktop game with Forge's auto-pass "Bei Zauber und Angriff der KI anhalten": Forge then asks at the AI's spell
    // even when the player could only pass - the setting reaches Forge (match.start, settings.applied) and the
    // interruption is sure to come.
    if (!touch) {
      await card.getByRole("radio", { name: /^Bei Zauber und Angriff der KI anhalten/ }).click()
      await page.waitForFunction(() => [...document.querySelectorAll('[aria-labelledby="settings-opponent-turn-title"] [role="radio"]')].some((radio) => radio.getAttribute("aria-checked") === "true" && (document.getElementById(radio.getAttribute("aria-labelledby") ?? "")?.textContent ?? "").startsWith("Bei Zauber")), undefined, { timeout: 10_000 })
    }

    await page.goto(new URL("/play", base).href, { waitUntil: "domcontentloaded" })
    await chooseDeck(page, "Dein Deck wählen", "E2E Gegnerzug")
    await chooseDeck(page, "Deck der KI wählen", "E2E Gegnerzug KI")
    await enginePanel(page).getByText("Bereit", { exact: true }).waitFor({ timeout: 180_000 })
    results["startMs"] = await startAndWait(page)
    {
      await page.waitForTimeout(200)
      const log = ((await dumpDatabase(page, ["matchLog"]))["matchLog"] ?? []) as { from: string; message: Record<string, unknown> }[]
      const start = log.find((entry) => entry.message["type"] === "match.start")?.message["match"] as { settings?: unknown } | undefined
      const applied = log.find((entry) => entry.from === "engine" && entry.message["type"] === "settings.applied")?.message
      const wanted = touch ? "noActions" : "noActionsRespectInterrupts"
      results["matchSettings"] = { request: start?.settings, applied }
      check(JSON.stringify(start?.settings) === JSON.stringify({ observation: "hold", autoPass: wanted }) && applied?.["observation"] === "hold" && applied["autoPass"] === wanted, `${label}: the game's settings did not reach Forge ${JSON.stringify(results["matchSettings"])}`)
    }
    const decision = page.getByRole("region", { name: "Entscheidung" })
    const answers = decision.getByRole("group", { name: "Antworten, die Forge anbietet" })
    const handCard = (id: number) => page.locator(`[data-area="hand"] button[data-slot="game-card"][data-card="${id}"]`)
    const activate = async (locator: Locator) => (touch ? locator.tap() : locator.click())
    const press = async (name: string) => {
      const button = answers.getByRole("button", { name, exact: true })
      await button.waitFor()
      await page.waitForTimeout(ARMED_AFTER_MS)
      await activate(button)
    }
    const named = (text: string, names: readonly string[]) => names.some((name) => text.startsWith(name))
    const stage = page.locator('[data-slot="opponent-stage"]')
    const lands: { turn: number; owner: string }[] = []
    let reaction: Record<string, unknown> | null = null
    let casting = false
    let phase: "normal" | "fast" | "slow" | "stepwise" | "done" = "normal"
    let stepwiseFacts: Record<string, unknown> | null = null
    let heldKeyFacts: Record<string, unknown> | null = null
    const layouts: Record<string, unknown> = {}
    let background: Record<string, unknown> | null = null
    let lessMotion: Record<string, unknown> | null = null
    const tempoMarks: Record<string, number> = {}
    const stackMoments: Record<string, unknown>[] = []
    let lastTurn = 0
    for (let step = 0; step < 400 && Date.now() - started < 900_000; step++) {
      // Forge waits for the player with a question, or the stage shows a held action of the AI.
      const now = await page
        .waitForFunction(
          () => {
            if (document.querySelector('[data-slot="opponent-stage"] [data-stage-next]') !== null) return "stage"
            const waiting = [...(document.querySelector('section[aria-label="Spielstand"]')?.querySelectorAll('[data-slot="badge"]') ?? [])].some((badge) => (badge.textContent ?? "").trim() === "Du bist dran")
            const asked = [...document.querySelectorAll("h2")].some((heading) => (heading.textContent ?? "").trim() === "Forge wartet auf deine Entscheidung")
            if ([...document.querySelectorAll("h2")].some((heading) => /^(Gewonnen|Verloren|Unentschieden)$/.test((heading.textContent ?? "").trim()))) return "ended"
            return waiting && asked ? "asked" : false
          },
          undefined,
          { timeout: 180_000, polling: 50 },
        )
        .then((handle) => handle.jsonValue() as Promise<string>)
      if (now === "ended") break
      if (now === "stage") {
        if (phase === "stepwise") {
          // Stepwise: the stage waits for "Weiter" however long the player looks; the engine holds. Checked at a step with a
          // card (a land, a spell, an attack); a change of turn before it is passed with one "Weiter" - on a desktop with the
          // held key (prompt 52: the first held step that comes, so a game that ends right after the next card step still
          // gets both checks).
          const facts = await stageFacts(page)
          const noCards = ((facts?.["cards"] as unknown[] | undefined) ?? []).length === 0
          if (!touch && heldKeyFacts === null && (stepwiseFacts !== null || noCards)) {
            // A key held down on "Weiter" (keyboard): one step, however often the key repeats.
            await page.waitForTimeout(ARMED_AFTER_MS)
            const before3 = (await stageLog(page)).steps.length
            const inputs3 = await recordedInputs(page)
            await stage.locator("[data-stage-next]").focus()
            await page.keyboard.down("Enter")
            for (let repeat = 0; repeat < 6; repeat++) await page.keyboard.down("Enter")
            await page.keyboard.up("Enter")
            await page.waitForTimeout(400)
            const moved3 = (await stageLog(page)).steps.length - before3
            const released3 = ((await recordedInputs(page))["observation.release"] ?? 0) - (inputs3["observation.release"] ?? 0)
            check(moved3 + released3 === 1, `${label}: a held Enter on "Weiter" moved ${moved3} steps and released ${released3}`)
            heldKeyFacts = { moved: moved3, released: released3, step: facts?.["key"] }
            if (stepwiseFacts !== null) {
              stepwiseFacts["heldKey"] = heldKeyFacts
              phase = "done"
              await setOpponentTempo(page, "Normal", false).catch(() => undefined)
            }
            continue
          }
          if (noCards) {
            await page.waitForTimeout(ARMED_AFTER_MS)
            await activate(stage.locator("[data-stage-next]"))
            await page.waitForTimeout(300)
            continue
          }
          const before = await recordedInputs(page)
          const first = facts?.["key"]
          await page.waitForTimeout(4000)
          const still = await stageFacts(page)
          const held = still?.["key"] === first && ((still?.["badge"] as string[] | undefined) ?? []).includes("Gegnerzug")
          // The table at every layout while the stage holds: whole, inside the board, nothing of the hand or the decision covered.
          if (Object.keys(layouts).length === 0) {
            for (const size of [...RESPONSIVE_VIEWPORTS, ...FOLD_VIEWPORTS]) {
              await page.setViewportSize({ width: size.width, height: size.height })
              await page.waitForTimeout(250)
              const at = await stageFacts(page)
              const layout = tableLayoutOf(size.width, size.height)
              layouts[size.name] = { layout, ...at }
              const cards = (at?.["cards"] as { inside: boolean; whole: boolean; width: number }[] | undefined) ?? []
              const next = at?.["next"] as { height: number; width: number } | null
              check(at !== null && at["key"] === first, `${label}: resizing to ${size.name} changed or lost the held step (${String(at?.["key"])} instead of ${String(first)})`)
              check(at?.["insideBoard"] === true && at["overHand"] === false && at["overDecision"] === false && at["overHeader"] === false, `${label}: the stage at ${size.name} leaves the board or covers the hand, the decision or the header ${JSON.stringify(at)}`)
              // A small preview (2026-10-14): whole, at least 44 px, at most 6 rem wide.
              check(cards.length > 0 && cards.every((each) => each.inside && each.whole && each.width >= 44 && each.width <= 96), `${label}: a stage card at ${size.name} is cut, too small, too large or missing ${JSON.stringify(cards)}`)
              const stageBox = at?.["stage"] as { top: number; bottom: number; height: number } | undefined
              // Compact: only as tall as its content - in hoch a bar above the stack bar, never over the player's battlefield or that bar.
              check(stageBox !== undefined && stageBox.height <= (layout === "hoch" ? 100 : 200), `${label}: the stage at ${size.name} is not compact ${JSON.stringify(stageBox)}`)
              check(layout !== "hoch" || (at?.["overField"] === false && at["overCenter"] === false), `${label}: the stage at ${size.name} (hoch) covers the player's battlefield or the stack bar ${JSON.stringify(at)}`)
              check(next !== null && next.height >= (touch ? 44 : 24) && stageBox !== undefined && (next as unknown as { top: number }).top >= stageBox.top && (next as unknown as { bottom: number }).bottom <= stageBox.bottom, `${label}: "Weiter" at ${size.name} is too small or cut ${JSON.stringify({ next, stageBox })}`)
              await page.screenshot({ path: path.join(reportDir, "screens", `opponent-${viewport.name}-stage-${size.name}.png`) })
            }
            await page.setViewportSize({ width: viewport.width, height: viewport.height })
            await page.waitForTimeout(250)
            results["stageAxe"] = await accessibility(page, `${label}: the stage, held`)
          }
          const afterLook = await recordedInputs(page)
          check(held && (afterLook["observation.release"] ?? 0) === (before["observation.release"] ?? 0), `${label}: stepwise, the stage moved on or released by itself ${JSON.stringify({ first, still: still?.["key"], before, afterLook })}`)
          // A double tap / double click on "Weiter": exactly one step on.
          const next = stage.locator("[data-stage-next]")
          await page.waitForTimeout(ARMED_AFTER_MS)
          const steps = (await stageLog(page)).steps.length
          // At the button's place twice in quick succession, as a thumb does (the second tap lands on whatever is there then).
          const at = await next.boundingBox()
          if (at === null) throw new Error("\"Weiter\" has no box")
          if (touch) {
            await page.touchscreen.tap(at.x + at.width / 2, at.y + at.height / 2)
            await page.waitForTimeout(90)
            await page.touchscreen.tap(at.x + at.width / 2, at.y + at.height / 2)
          } else await page.mouse.dblclick(at.x + at.width / 2, at.y + at.height / 2)
          await page.waitForTimeout(400)
          // A second tap that landed on a card of the table only looks at it (the card view sends nothing): closed again.
          const looked = (await page.getByRole("dialog").count()) > 0
          if (looked) {
            await page.keyboard.press("Escape")
            await page.waitForFunction(() => document.querySelector('[role="dialog"]') === null)
          }
          const afterDouble = await recordedInputs(page)
          const movedSteps = (await stageLog(page)).steps.length - steps
          const releases = (afterDouble["observation.release"] ?? 0) - (afterLook["observation.release"] ?? 0)
          check(movedSteps + releases === 1, `${label}: a double tap on "Weiter" moved ${movedSteps} steps and released ${releases} observations`)
          const others = Object.entries(afterDouble).filter(([type]) => type !== "observation.release").map(([type, n]) => n - (afterLook[type] ?? 0))
          check(others.every((n) => n === 0), `${label}: "Weiter" sent more than a release ${JSON.stringify({ afterLook, afterDouble })}`)
          stepwiseFacts = { heldMs: 4000, held, first, movedSteps, releases, secondTapLooked: looked, inputsBefore: afterLook, inputsAfter: afterDouble, ...(heldKeyFacts !== null ? { heldKey: heldKeyFacts } : {}) }
          await shot("stepwise")
          // The keyboard (desktop) at the next held step, if no change of turn came first; a thumb is done.
          if (touch || heldKeyFacts !== null) {
            phase = "done"
            await setOpponentTempo(page, "Normal", false).catch(() => undefined)
          }
          continue
        }
        if (phase === "normal" && background === null && (await stageLog(page)).steps.length >= 4) {
          // A tab in the background: the engine keeps holding, nothing moves on; back in front the step runs afresh.
          const facts = await stageFacts(page)
          // Headless Chrome keeps every tab visible (another tab in front changes nothing): the page is told it is hidden the
          // way the browser tells it - visibilityState and the visibilitychange event.
          const visibility = (hidden: boolean) =>
            page.evaluate((hide) => {
              if (hide) {
                Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" })
                Object.defineProperty(document, "hidden", { configurable: true, get: () => true })
              } else {
                delete (document as unknown as Record<string, unknown>)["visibilityState"]
                delete (document as unknown as Record<string, unknown>)["hidden"]
              }
              document.dispatchEvent(new Event("visibilitychange"))
              return document.visibilityState
            }, hidden)
          const hidden = await visibility(true)
          const steps = (await stageLog(page)).steps.length
          const releasesBefore = (await recordedInputs(page))["observation.release"] ?? 0
          await page.waitForTimeout(5000)
          const stillSteps = (await stageLog(page)).steps.length
          const stillKey = (await stageFacts(page))?.["key"]
          const status = await stage.getAttribute("data-stage-mode")
          const releasesHidden = ((await recordedInputs(page))["observation.release"] ?? 0) - releasesBefore
          const shown = await visibility(false)
          await page.waitForFunction((key) => document.querySelector('[data-slot="opponent-stage"]')?.getAttribute("data-step") !== key, facts?.["key"], { timeout: 15_000 }).catch(() => undefined)
          const movedOn = await page.evaluate((key) => document.querySelector('[data-slot="opponent-stage"]')?.getAttribute("data-step") !== key, facts?.["key"])
          background = { simulated: "visibilityState + visibilitychange", key: facts?.["key"], hidden, shown, status, stepsBefore: steps, stepsWhileHidden: stillSteps - steps, releasesWhileHidden: releasesHidden, keyAfterHidden: stillKey, movedOnAfterShown: movedOn }
          check(hidden === "hidden" && status === "paused" && stillSteps === steps && releasesHidden === 0 && stillKey === facts?.["key"] && movedOn, `${label}: in the background the stage moved on ${JSON.stringify(background)}`)
          continue
        }
        if (phase === "normal" && lessMotion === null) {
          await page.emulateMedia({ reducedMotion: "reduce" })
          const next = await page.waitForFunction(() => document.querySelector('[data-slot="opponent-stage"]')?.getAttribute("data-step"), undefined, { timeout: 60_000 }).then((h) => h.jsonValue())
          await page.waitForTimeout(100)
          const facts = await stageFacts(page)
          lessMotion = { key: next, animations: facts?.["animations"], timer: await page.locator(".table-stage-timer").count() }
          check(facts?.["animations"] === 0, `${label}: under less motion the stage animates ${JSON.stringify(lessMotion)}`)
          await shot("less-motion")
          await page.emulateMedia({ reducedMotion: "no-preference" })
          continue
        }
        // Let the tempo run.
        await page.waitForTimeout(200)
        continue
      }
      await startHandAway(page)
      const view = await readTable(page)
      if (view.turn !== lastTurn) {
        lastTurn = view.turn
        // Switch the tempo during the game: Schnell, then Langsam, then stepwise - each from the next turn of the AI on.
        const seen = (await stageLog(page)).steps.filter((each) => each.actor === "opponent").length
        if (phase === "normal" && background !== null && lessMotion !== null && seen >= 6) {
          tempoMarks["fast"] = (await stageLog(page)).steps.length
          await setOpponentTempo(page, "Schnell", false)
          phase = "fast"
        } else if (phase === "fast" && (await stageLog(page)).steps.length - (tempoMarks["fast"] ?? 0) >= 3) {
          tempoMarks["slow"] = (await stageLog(page)).steps.length
          await setOpponentTempo(page, "Langsam", false)
          phase = "slow"
        } else if (phase === "slow" && (await stageLog(page)).steps.length - (tempoMarks["slow"] ?? 0) >= 3) {
          tempoMarks["stepwise"] = (await stageLog(page)).steps.length
          await setOpponentTempo(page, "Normal", true)
          phase = "stepwise"
        }
      }
      if (view.kind === "Mulligan") {
        await press("Behalten")
      } else if (view.kind === "Priorität") {
        const stackEmpty = view.answers.some((button) => button.meaning === "pass" && button.name === "Weiter")
        const mine = view.owner === "me" && (view.phase === "MAIN1" || view.phase === "MAIN2") && stackEmpty
        const playable = view.hand.filter((each) => each.mark === "usable")
        const shock = playable.find((each) => named(each.label, ["Schock", "Shock"]))
        const interrupt = page.locator("[data-interrupt]")
        if (!stackEmpty && stackMoments.length < 30) stackMoments.push({ turn: view.turn, owner: view.owner, phase: view.phase, interrupt: await interrupt.count(), shock: shock !== undefined, casting, text: view.text })
        if (casting) {
          await press(stackEmpty ? "Weiter" : "Verrechnen lassen")
          if (stackEmpty) casting = false
          continue
        }
        if (reaction === null && !stackEmpty && view.owner === "ai" && (await interrupt.count()) > 0 && shock !== undefined) {
          // A real decision of the player's in the AI's turn: the interruption is shown, Forge's controls are there at once.
          const words = ((await interrupt.textContent()) ?? "").trim()
          const stageGone = (await stage.count()) === 0
          await shot("interrupt")
          await dragCard(page, handCard(shock.id), await battlefieldPoint(page), touch)
          await page.waitForFunction((question) => document.querySelector('[data-slot="game-decision"]')?.getAttribute("data-question") !== question, view.question, { timeout: 60_000 })
          await waitForDecision(page)
          const target = page.locator('[data-area="opponent"] button[data-slot="game-player"][data-mark="usable"]')
          if ((await target.count()) === 1) {
            await page.waitForTimeout(ARMED_AFTER_MS)
            await activate(target)
          }
          reaction = { words, stageGone, turn: view.turn, spellOnStack: view.text }
          check(stageGone && words.startsWith("Unterbrechung"), `${label}: the interruption is not shown ${JSON.stringify(reaction)}`)
          casting = true
          continue
        }
        const land = playable.find((each) => named(each.label, ["Gebirge", "Mountain"]))
        if (mine && land !== undefined && !lands.some((each) => each.turn === view.turn)) {
          await dragCard(page, handCard(land.id), await battlefieldPoint(page), touch)
          await page.waitForFunction((id) => document.querySelector(`section[aria-label="Dein Spielfeld"] [data-card="${id}"], section[aria-label="Dein Spielfeld"] [data-pile-cards~="${id}"]`) !== null, String(land.id), { timeout: 60_000 })
          lands.push({ turn: view.turn, owner: view.owner })
          continue
        }
        await press(stackEmpty ? "Weiter" : "Verrechnen lassen")
      } else if (view.kind === "Auswahl") {
        const ok = view.answers.find((button) => button.enabled && button.name === "OK")
        if (ok !== undefined) await press("OK")
        else {
          const target = page.locator('[data-area="opponent"] button[data-slot="game-player"][data-mark="usable"]')
          await page.waitForTimeout(ARMED_AFTER_MS)
          if ((await target.count()) > 0) await activate(target.first())
          else await activate(page.locator('[data-area="hand"] button[data-slot="game-card"][data-mark="usable"]').first())
        }
        await page.waitForTimeout(ARMED_AFTER_MS)
      } else if (view.kind === "Kosten bezahlen") {
        await press(view.answers.find((button) => button.enabled && button.name !== "Abbrechen")!.name)
      } else if (view.kind === "Angreifer wählen" || view.kind === "Angriff bestätigen" || view.kind === "Blocker wählen") {
        await press(view.answers.find((button) => button.enabled)!.name)
      } else {
        await press(view.answers.find((button) => button.enabled)!.name)
      }
      const log = await stageLog(page)
      const kinds = new Set(log.steps.filter((each) => each.actor === "opponent").map((each) => each.kind))
      if (phase === "done" && reaction !== null && lands.length >= 2 && kinds.has("land") && kinds.has("cast") && kinds.has("attack") && log.steps.some((each) => each.kind === "resolve")) break
    }
    const log = await stageLog(page)
    const opponentSteps = log.steps.filter((each) => each.actor === "opponent")
    const kinds = [...new Set(log.steps.map((each) => each.kind))]
    // The tempo: how long each step stood by itself (its appearance until it was released or replaced), for the steps
    // that went on by the tempo (data-stage-mode "tempo").
    const gaps = (from: number, to: number) =>
      log.steps
        .slice(from, to)
        .filter((each) => each.status === "tempo" && each.end !== undefined)
        .map((each) => each.end! - each.at)
    const median = (values: readonly number[]) => (values.length === 0 ? null : [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]!)
    const tempo = {
      normal: median(gaps(0, tempoMarks["fast"] ?? log.steps.length)),
      fast: tempoMarks["fast"] !== undefined ? median(gaps(tempoMarks["fast"], tempoMarks["slow"] ?? log.steps.length)) : null,
      slow: tempoMarks["slow"] !== undefined ? median(gaps(tempoMarks["slow"], tempoMarks["stepwise"] ?? log.steps.length)) : null,
    }
    results["tempoMedianMs"] = tempo
    check(tempo.normal !== null && tempo.normal >= 1600 && tempo.normal <= 2600, `${label}: Normal does not hold each step for about 1.7 s ${JSON.stringify(tempo)}`)
    check(tempo.fast === null || (tempo.fast >= 700 && tempo.fast <= 1400), `${label}: Schnell does not hold each step for about 0.8 s ${JSON.stringify(tempo)}`)
    check(tempo.slow === null || (tempo.slow >= 3000 && tempo.slow <= 4500), `${label}: Langsam does not hold each step for about 3.2 s ${JSON.stringify(tempo)}`)
    check(tempo.fast === null || (tempo.normal !== null && tempo.fast < tempo.normal), `${label}: Schnell is not faster than Normal ${JSON.stringify(tempo)}`)
    check(tempo.slow === null || (tempo.normal !== null && tempo.slow > tempo.normal), `${label}: Langsam is not slower than Normal ${JSON.stringify(tempo)}`)
    check(opponentSteps.some((each) => each.kind === "land") && opponentSteps.some((each) => each.kind === "cast") && log.steps.some((each) => each.kind === "resolve"), `${label}: the AI's land, spell and resolution were not all shown ${JSON.stringify(kinds)}`)
    check(opponentSteps.some((each) => each.kind === "attack"), `${label}: the AI's attack was not shown ${JSON.stringify(kinds)}`)
    check(log.steps.some((each) => each.kind === "turn") || log.bands.length > 0, `${label}: no change of turn was shown`)
    check(log.again.length === 0, `${label}: a step was shown again after it was gone ${JSON.stringify(log.again.slice(0, 5))}`)
    // The "Zuletzt" line (2026-10-14): the AI's moves and the player's own in past words, never beside a held stage, no control, one line.
    check(log.lines.some((each) => each.text.startsWith("Zuletzt: Die Forge-KI hat ")) && log.lines.some((each) => each.text.startsWith("Zuletzt: Du hast ")), `${label}: the "Zuletzt" line never named the AI's and the player's moves ${JSON.stringify(log.lines.slice(-8))}`)
    check(log.together.length === 0, `${label}: the "Zuletzt" line stood beside a held stage ${JSON.stringify(log.together.slice(0, 5))}`)
    const lastMove = await lastMoveFacts(page)
    check(lastMove === null || (lastMove["insideBoard"] === true && lastMove["oneLine"] === true && lastMove["controls"] === 0 && lastMove["insideStage"] === false && lastMove["overHand"] === false && lastMove["overDecision"] === false && lastMove["overHeader"] === false), `${label}: the "Zuletzt" line is out of place ${JSON.stringify(lastMove)}`)
    const ownTurns = [...new Set(lands.map((each) => each.turn))]
    check(lands.length >= 2 && ownTurns.length === lands.length && lands.every((each) => each.owner === "me"), `${label}: the player's lands are not in distinct own turns ${JSON.stringify(lands)}`)
    // Between two lands of the player the AI's turn was shown (its beginning on the stage or as a band).
    const aiTurnShown = log.steps.some((each) => each.kind === "turn" && each.actor === "opponent") || log.bands.some((each) => each.seat === "opponent")
    check(aiTurnShown, `${label}: the AI's turn beginning was never shown`)
    check(reaction !== null, `${label}: no real decision interrupted the AI's turn`)
    check(stepwiseFacts !== null && (touch || stepwiseFacts["heldKey"] !== undefined), `${label}: the stepwise mode (and on a desktop the held key) was not reached ${JSON.stringify(stepwiseFacts)}`)
    results["lands"] = lands
    results["reaction"] = reaction
    results["stackMoments"] = stackMoments
    results["stepwise"] = stepwiseFacts
    results["background"] = background
    results["lessMotion"] = lessMotion
    results["layouts"] = layouts
    results["stageSteps"] = log.steps.map((each) => ({ key: each.key, kind: each.kind, actor: each.actor, title: each.title, cards: each.cards, status: each.status, at: Math.round(each.at), shownMs: each.end === undefined ? null : Math.round(each.end - each.at) }))
    results["bands"] = log.bands
    results["lastMoveLines"] = log.lines
    results["lastMove"] = lastMove
    results["inputs"] = await recordedInputs(page)
    await shot("end")

    // The recording replays the same public steps, read only.
    const matchId = (((await dumpDatabase(page, ["matches"]))["matches"] ?? []) as { id: string }[])[0]?.id
    const over = (await page.getByRole("heading", { level: 2, name: /^(Gewonnen|Verloren|Unentschieden)$/ }).count()) > 0
    results["endedBy"] = over ? ((await page.getByRole("heading", { level: 2, name: /^(Gewonnen|Verloren|Unentschieden)$/ }).first().textContent()) ?? "") : "conceded"
    if (!over) await concedeGame(page)
    // The recording is complete once nothing more arrives (match.finished follows the result).
    let logEntries: { seq: number; from: string; message: { type: string; hold?: boolean } }[] = []
    for (let tries = 0; tries < 20; tries++) {
      await page.waitForTimeout(500)
      const read = ((await dumpDatabase(page, ["matchLog"]))["matchLog"] ?? []) as typeof logEntries
      if (read.length === logEntries.length && tries > 0) break
      logEntries = read
    }
    const before = JSON.stringify(logEntries)
    if (matchId !== undefined) {
      await page.goto(new URL(`/matches/${matchId}`, base).href, { waitUntil: "domcontentloaded" })
      await page.getByRole("button", { name: "Nächster Schritt", exact: true }).waitFor({ timeout: 60_000 })
      // The frame of the first held observation: entries before the first state make no frame.
      const firstState = logEntries.findIndex((entry) => entry.from === "engine" && entry.message.type === "state")
      const held = logEntries.findIndex((entry) => entry.from === "engine" && entry.message.type === "observation" && entry.message.hold === true)
      const frame = held - firstState + 1
      await page.getByRole("button", { name: "Wiedergabemenü" }).click()
      await page.getByLabel(/Schritt wählen/).fill(String(frame))
      await page.getByRole("button", { name: "Zum Schritt" }).click()
      await page.keyboard.press("Escape")
      await page.waitForFunction(() => document.querySelector('[role="dialog"]') === null)
      const replayStage = page.locator('[data-slot="opponent-stage"]')
      await replayStage.waitFor({ timeout: 10_000 })
      const replayFacts = await stageFacts(page)
      const replayLabel = await replayStage.getAttribute("aria-label")
      await page.screenshot({ path: path.join(reportDir, "screens", `opponent-${viewport.name}-replay.png`) })
      const after = JSON.stringify(((await dumpDatabase(page, ["matchLog"]))["matchLog"] ?? []))
      results["replay"] = { frame, label: replayLabel, step: replayFacts?.["title"], unchanged: after === before, axe: await accessibility(page, `${label}: replay stage`) }
      check(replayLabel === "Aufgezeichnete Aktion" && after === before, `${label}: the replay's stage is not read only ${JSON.stringify(results["replay"])}`)
    }
    for (const error of pageLog.errors) if (!droppedPicture(error)) check(false, `${label}: ${error}`)
    results["ms"] = Date.now() - started
    results["screens"] = shots
    return results
  } catch (error) {
    await page.screenshot({ path: path.join(reportDir, "screens", `opponent-${viewport.name}-failure.png`) }).catch(() => undefined)
    check(false, `${label}: ${error instanceof Error ? error.message : String(error)}`)
    return { ...results, error: String(error) }
  } finally {
    await context.close()
  }
}

/** A failed engine boot never looks frozen and can be retried; a deck Forge refuses is reported, and the same engine plays the next game. */
async function gameFailures(browser: Browser, base: string, id: string, decks: readonly SavedDeck[]): Promise<Record<string, unknown>> {
  const results: Record<string, unknown> = {}
  const context = await newContext(browser, VIEWPORTS[2]!)
  const page = await context.newPage()
  const pageLog = watch(page)
  const workers = countWorkers(page)
  const now = new Date().toISOString()
  const unknown = {
    id: randomUUID(),
    name: "E2E Unbekannt",
    format: "constructed",
    main: [
      { count: 56, name: "Mountain" },
      { count: 4, name: "No Such Card Of E2E" },
    ],
    sideboard: [],
    commander: [],
    source: { kind: "arena", text: "Deck\n56 Mountain\n4 No Such Card Of E2E", importedAt: now },
    createdAt: now,
    updatedAt: now,
  }
  const wasm = `/engine/${id}/openmana-engine.js.wasm`
  try {
    await loadDecks(page, base, [...decks, unknown])
    // 7. The engine module cannot be downloaded (a server error).
    await context.route(`**${wasm}`, (route) => route.fulfill({ status: 500, contentType: "text/plain", body: "E2E: engine download refused" }))
    await page.goto(new URL("/play", base).href, { waitUntil: "domcontentloaded" })
    await chooseDeck(page, "Dein Deck wählen", "E2E Izzet Tempo")
    // Not "random": that could draw the deck Forge refuses (8).
    await chooseDeck(page, "Deck der KI wählen", "E2E Deutsch")
    await enginePanel(page).getByText("Abgebrochen", { exact: true }).waitFor({ timeout: 180_000 })
    const panelText = (await enginePanel(page).textContent()) ?? ""
    results["prewarmFailed"] = panelText
    check(panelText.includes("Die Engine konnte nicht starten"), `game failures: engine panel "${panelText}"`)
    check((await startNote(page)) === "Forge wird dafür neu gestartet (einige Sekunden).", `game failures: start note "${await startNote(page)}"`)
    await page.getByRole("button", { name: "Partie starten" }).first().click()
    await page.waitForURL(/\/play\/game$/)
    const failed = page.getByRole("region", { name: "Die Partie konnte nicht starten" })
    await failed.waitFor({ timeout: 180_000 })
    const failedText = (await failed.textContent()) ?? ""
    results["startFailed"] = failedText
    check(failedText.includes("Die Engine konnte nicht starten"), `game failures: failed start "${failedText}"`)
    results["failedAxe"] = await accessibility(page, "game failures: failed start")
    await screenshots(page, "desktop-game-failed-start")
    // Once the module is there again, a new game starts.
    await context.unroute(`**${wasm}`)
    const retried = Date.now()
    await failed.getByRole("button", { name: "Neue Partie" }).click()
    await waitForDecision(page)
    results["retryStartMs"] = Date.now() - retried
    const { result } = await concedeGame(page)
    await result.getByRole("link", { name: "Zur Deckwahl" }).click()

    // 8. A deck with a card Forge does not know: Forge's report, and the same engine for the next game.
    await page.getByRole("heading", { level: 1, name: "Spielen" }).waitFor()
    await chooseDeck(page, "Dein Deck wählen", "E2E Unbekannt")
    await chooseDeck(page, "Deck der KI wählen", "E2E Izzet Tempo")
    await enginePanel(page).getByText("Bereit", { exact: true }).waitFor({ timeout: 180_000 })
    const workerScripts = engineWorkerRequests(pageLog, id)
    await page.getByRole("button", { name: "Partie starten" }).first().click()
    const refused = page.getByRole("region", { name: "Die Partie hat nicht begonnen" })
    await refused.waitFor({ timeout: 60_000 })
    const refusedText = (await refused.textContent()) ?? ""
    results["refused"] = refusedText
    check(refusedText.includes("Forge kennt eine Karte aus „E2E Unbekannt“ nicht: No Such Card Of E2E."), `game failures: refusal "${refusedText}"`)
    check((await refused.getByRole("link", { name: "Deck ansehen" }).getAttribute("href")) === `/decks/${unknown.id}`, "game failures: the refused deck is not linked")
    results["refusedAxe"] = await accessibility(page, "game failures: refused")
    await screenshots(page, "desktop-game-refused")
    await refused.getByRole("link", { name: "Zur Deckwahl" }).click()
    await page.getByRole("heading", { level: 1, name: "Spielen" }).waitFor()
    // The heading mounts before IndexedDB has restored the selected decks and their start note.
    await page.getByText("Forge ist bereit.", { exact: true }).waitFor()
    const afterRefusal = await startNote(page)
    check(afterRefusal === "Forge ist bereit.", `game failures: after the refusal "${afterRefusal}"`)
    await chooseDeck(page, "Dein Deck wählen", "E2E Deutsch")
    await startAndWait(page)
    check(engineWorkerRequests(pageLog, id) === workerScripts, "game failures: the refused game's engine was not used for the next game")
    await concedeGame(page)
    results["workers"] = { created: workers.created(), maxAtOnce: workers.max(), trace: workers.trace() }
    check(workers.max() <= 1, `game failures: ${workers.max()} engines at the same time`)
    // After each engine abort the app asks the server once whether its engine is still there (a HEAD for the manifest,
    // engine-release.ts). Chromium reports every HEAD as net::ERR_ABORTED although it is answered (measured 2026-10-15:
    // fetch resolves with 200, the page still sees requestfailed) - expected here, and it must have been asked.
    const manifest = `/engine/${id}/engine-manifest.json net::ERR_ABORTED`
    const releaseChecks = pageLog.errors.filter((e) => e.startsWith("[requestfailed] ") && e.endsWith(manifest)).length
    results["engineReleaseChecks"] = releaseChecks
    check(releaseChecks >= 1, "game failures: after the engine abort the app did not ask whether its engine is still on the server")
    // The server error of 7 was the test's; anything else is a failure.
    for (const error of pageLog.errors.filter((e) => !(e.includes(wasm) && /\[http 500\]|Failed to load resource/.test(e)) && !(e.startsWith("[requestfailed] ") && e.endsWith(manifest)))) check(false, `game failures: ${error}`)
    results["engineLog"] = pageLog.engineLog.filter((line) => !line.includes("was not assigned to any set")).slice(0, 20)
  } finally {
    await context.close()
  }
  return results
}

/** The game on a phone with touch: no overflow, touch sizes, the result's action bar above the tab bar. */
async function gamePhone(browser: Browser, base: string, decks: readonly SavedDeck[]): Promise<Record<string, unknown>> {
  const results: Record<string, unknown> = {}
  const context = await newContext(browser, VIEWPORTS[0]!)
  const page = await context.newPage()
  const pageLog = watch(page)
  try {
    await loadDecks(page, base, decks)
    // The card data too, so the table shows the cards' pictures (without it: Forge's words for each card).
    results["catalogInstallMs"] = await installFromSettings(await openCardData(page, base), "game (phone): card data")
    await page.goto(new URL("/play", base).href, { waitUntil: "domcontentloaded" })
    await chooseDeck(page, "Dein Deck wählen", "E2E Izzet Tempo")
    await enginePanel(page).getByText("Bereit", { exact: true }).waitFor({ timeout: 180_000 })
    results["startMs"] = await startAndWait(page)
    // The table on the phone: the whole screen (no tab bar), every region in view, a 44 px menu button.
    results["table"] = await checkTableFits(page, "game table (phone)")
    results["tablePictures"] = await tablePictures(page, "game table (phone)")
    results["help"] = await helpInteractions(page, "live-phone", VIEWPORTS[0]!, true)
    const menuHeight = await layoutHeight(tableHeader(page).getByRole("button", { name: /^Menü/ }))
    check(menuHeight >= 44, `game table (phone): the menu button ${menuHeight}px high`)
    results["playingAxe"] = await accessibility(page, "game (phone): running")
    // Only the first screen here: Playwright's full-page screenshot resets the touch
    // emulation (pointer: coarse is false afterwards), which would shrink what is measured next.
    await page.screenshot({ path: path.join(reportDir, "screens", "phone-game-table.png") })
    // A hand card looked at by a tap: the view comes from below, sends nothing (prompt 14).
    results["look"] = await lookInRealGame(page, "game (phone)", true)
    // Turned sideways and back: the table follows, the game goes on untouched.
    await page.setViewportSize({ width: VIEWPORTS[0]!.height, height: VIEWPORTS[0]!.width })
    results["tableLandscape"] = await checkTableFits(page, "game table (phone, landscape)")
    results["landscapeAxe"] = await accessibility(page, "game (phone, landscape): running")
    await page.screenshot({ path: path.join(reportDir, "screens", "phone-landscape-game-table.png") })
    await page.setViewportSize({ width: VIEWPORTS[0]!.width, height: VIEWPORTS[0]!.height })
    await waitForDecision(page)
    // Answering Forge by touch (prompt 15): keep, pass, play a land, pass; Forge's buttons 44 px or more.
    results["resizeInvariance"] = await liveResizeCheck(page, "live-phone")
    results["played"] = await playRealGame(page, "game (phone, playing)", true)
    results["liveRecordingReplay"] = await liveReplayCheck(page, "game phone")
    await page.screenshot({ path: path.join(reportDir, "screens", "phone-game-played.png") })
    const { result } = await concedeGame(page)
    const bar = page.getByRole("region", { name: "Neue Partie" })
    const tabBar = page.getByRole("navigation", { name: "Hauptnavigation" })
    const [barBox, tabBox] = [await bar.boundingBox(), await tabBar.boundingBox()]
    check(barBox !== null && tabBox !== null && Math.abs(barBox.y + barBox.height - tabBox.y) <= 1, `game (phone): action bar ${JSON.stringify(barBox)} tab bar ${JSON.stringify(tabBox)}`)
    const againHeight = await layoutHeight(bar.getByRole("button", { name: "Neue Partie" }))
    check(againHeight >= 44, `game (phone): "Neue Partie" ${againHeight}px high`)
    check((await result.getByRole("button", { name: "Neue Partie" }).count()) === 0, "game (phone): the next game's button twice")
    const resultOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    check(resultOverflow <= 0, `game (phone): result overflows by ${resultOverflow}px`)
    results["resultAxe"] = await accessibility(page, "game (phone): result")
    await screenshots(page, "phone-game-result")
    results["finishedRecording"] = await finishedRecordingCheck(page, "game phone")
    results["sizes"] = { menu: menuHeight, again: againHeight, bar: barBox, tabBar: tabBox }
    for (const error of pageLog.errors) if (!droppedPicture(error)) check(false, `game (phone): ${error}`)
  } finally {
    await context.close()
  }
  return results
}

// ── 11. Preferences (AI profile, card language, less motion, diagnostics) ──

/** The settings store as the page keeps it (key → value). */
function storedSettings(page: Page): Promise<Record<string, unknown>> {
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("openmana")
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
    const records = await new Promise<{ key: string; value: unknown }[]>((resolve, reject) => {
      const request = db.transaction("settings").objectStore("settings").getAll()
      request.onsuccess = () => resolve(request.result as { key: string; value: unknown }[])
      request.onerror = () => reject(request.error)
    })
    db.close()
    return Object.fromEntries(records.map((record) => [record.key, record.value]))
  })
}

/** Label → value of the engine panel's facts (once it is ready). */
async function engineFacts(page: Page): Promise<Record<string, string>> {
  return enginePanel(page)
    .locator("dl > div")
    .evaluateAll((rows) => Object.fromEntries(rows.map((row) => [row.querySelector("dt")?.textContent ?? "", row.querySelector("dd")?.textContent ?? ""])))
}

/** The names of a radio group's options, as the player hears them (their titles). */
async function radioNames(group: Locator): Promise<string[]> {
  return group.getByRole("radio").evaluateAll((radios) => radios.map((radio) => document.getElementById(radio.getAttribute("aria-labelledby") ?? "")?.textContent ?? ""))
}

/** Waits until a setting is stored with this value (the page saves at once, asynchronously). */
async function settingStored(page: Page, key: string, value: unknown, label: string): Promise<void> {
  const deadline = Date.now() + 10_000
  let stored: unknown
  while (Date.now() < deadline) {
    stored = (await storedSettings(page))[key]
    if (JSON.stringify(stored) === JSON.stringify(value)) return
    await page.waitForTimeout(100)
  }
  check(false, `${label}: ${key} stored as ${JSON.stringify(stored)}, expected ${JSON.stringify(value)}`)
}

/** The animation a freshly opened dialog plays (tw-animate-css: "enter"; none with less motion). */
async function dialogAnimation(page: Page, open: () => Promise<void>, dialogName: string): Promise<string> {
  await open()
  const dialog = page.getByRole("dialog", { name: dialogName })
  await dialog.waitFor()
  const animation = await dialog.evaluate((element) => getComputedStyle(element).animationName)
  await page.keyboard.press("Escape")
  await overlaysGone(page)
  return animation
}

async function preferences(browser: Browser, base: string, id: string, decks: readonly SavedDeck[]): Promise<Record<string, unknown>> {
  log("Preferences (AI profile, card language, less motion, diagnostics)")
  const results: Record<string, unknown> = {}
  const context = await newContext(browser, VIEWPORTS[2]!)
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: new URL(base).origin })
  const page = await context.newPage()
  const pageLog = watch(page)
  const workers = countWorkers(page)
  try {
    await loadDecks(page, base, decks)
    await installFromSettings(await openCardData(page, base), "preferences")

    // 1. Settings: Forge's four verified profiles and random; the choices are saved at once.
    await page.goto(new URL("/settings", base).href, { waitUntil: "domcontentloaded" })
    const profiles = page.getByRole("radiogroup", { name: "KI-Profil" })
    await profiles.getByRole("radio").first().waitFor()
    results["profiles"] = await radioNames(profiles)
    check(JSON.stringify(results["profiles"]) === JSON.stringify(["Standard (Vorgabe)", "Vorsichtig", "Waghalsig", "Experimentell", "Zufällig"]), `preferences: profiles ${JSON.stringify(results["profiles"])}`)
    check((await page.getByText(/Forge kennt keine Schwierigkeitsstufen/).count()) === 1, "preferences: the note that Forge has no difficulty levels is missing")
    await profiles.getByRole("radio", { name: /^Waghalsig/ }).click()
    await settingStored(page, "ai.profile", { kind: "profile", name: "Reckless" }, "preferences")
    await page.getByRole("radiogroup", { name: "Kartensprache" }).getByRole("radio", { name: /^Englisch/ }).click()
    await settingStored(page, "display.cardLanguage", "en", "preferences")
    results["settingsAxe"] = await accessibility(page, "preferences: settings")
    await screenshots(page, "desktop-settings")

    // 2. The card language in the app: the deck list names the commander in English now.
    await page.goto(new URL("/decks", base).href, { waitUntil: "domcontentloaded" })
    const brawl = page.getByRole("list", { name: "Gespeicherte Decks" }).getByRole("link", { name: /E2E Brawl/ })
    await brawl.waitFor()
    const brawlText = (await brawl.textContent()) ?? ""
    results["englishDeck"] = brawlText
    check(brawlText.includes("Kommandeur: Valki, God of Lies") && !brawlText.includes("nicht ganz deutsch"), `preferences: English deck row "${brawlText}"`)

    // 3. Play: the profile is shown (no step before the start), the engine boots with English cards.
    await page.goto(new URL("/play", base).href, { waitUntil: "domcontentloaded" })
    await chooseDeck(page, "Dein Deck wählen", "E2E Izzet Tempo")
    await chooseDeck(page, "Deck der KI wählen", "E2E Deutsch")
    await page.getByText(/^Profil Waghalsig – Spielt auf Angriff/).waitFor()
    await enginePanel(page).getByText("Bereit", { exact: true }).waitFor({ timeout: 180_000 })
    const english = await engineFacts(page)
    results["englishEngine"] = english
    check(
      english["Sprache von Forge"] === "Deutsch" && english["Karten in Forges Texten"] === "Englisch" && english["KI-Profile"] === "Vorsichtig, Standard, Experimentell, Waghalsig",
      `preferences: engine facts ${JSON.stringify(english)}`,
    )

    // 4. A game: Forge confirms the profile it plays (game.started), shown on the AI's side.
    results["startMs"] = await startAndWait(page)
    // Prompt 39: the profile is a chip of the AI's strip (data-strip-fact="profile"), no longer a badge.
    const aiBadges = await page.getByRole("region", { name: "Forge-KI" }).locator('[data-strip-fact="profile"]').allTextContents()
    results["aiBadges"] = aiBadges
    check(aiBadges[0] === "Waghalsig", `preferences: the AI's profile on the table ${JSON.stringify(aiBadges)}`)
    results["playingAxe"] = await accessibility(page, "preferences: running game")
    await concedeGame(page)

    // 5. German cards again while the next engine is warm: it is replaced by one with German cards - never two at once.
    await page.goto(new URL("/settings", base).href, { waitUntil: "domcontentloaded" })
    await page.getByRole("radiogroup", { name: "Kartensprache" }).getByRole("radio", { name: /^Deutsch/ }).click()
    await settingStored(page, "display.cardLanguage", "de", "preferences")
    await page.goto(new URL("/play", base).href, { waitUntil: "domcontentloaded" })
    await enginePanel(page).getByText("Bereit", { exact: true }).waitFor({ timeout: 180_000 })
    const german = await engineFacts(page)
    results["germanEngine"] = german
    check(german["Karten in Forges Texten"] === "Deutsch", `preferences: after switching back ${JSON.stringify(german)}`)

    // 6. Random: a profile is drawn for the game, and the game says so.
    await page.getByRole("button", { name: "KI-Profil ändern" }).click()
    const dialog = page.getByRole("dialog", { name: "KI-Profil wählen" })
    await dialog.getByRole("radio", { name: /^Zufällig/ }).click()
    await settingStored(page, "ai.profile", { kind: "random" }, "preferences")
    results["profileDialogAxe"] = await accessibility(page, "preferences: profile dialog")
    await dialog.getByRole("button", { name: "Fertig" }).click()
    await overlaysGone(page)
    await startAndWait(page)
    const drawnBadges = await page.getByRole("region", { name: "Forge-KI" }).locator('[data-strip-fact="profile"]').allTextContents()
    results["drawnBadges"] = drawnBadges
    check(/^(Standard|Vorsichtig|Waghalsig|Experimentell) \(zufällig\)$/.test(drawnBadges[0] ?? ""), `preferences: the drawn profile ${JSON.stringify(drawnBadges)}`)
    await concedeGame(page)
    results["workers"] = { created: workers.created(), maxAtOnce: workers.max(), trace: workers.trace() }
    check(workers.max() <= 1, `preferences: ${workers.max()} engines at the same time`)

    // 7. Less motion: the dialogs animate by default; not with the setting.
    await page.goto(new URL("/play", base).href, { waitUntil: "domcontentloaded" })
    const openProfiles = () => page.getByRole("button", { name: "KI-Profil ändern" }).click()
    const animated = await dialogAnimation(page, openProfiles, "KI-Profil wählen")
    await page.goto(new URL("/settings", base).href, { waitUntil: "domcontentloaded" })
    await page.getByRole("switch", { name: "Bewegungen reduzieren" }).click()
    await settingStored(page, "display.motion", "reduce", "preferences")
    // The page reads the stored setting back and then marks <html>.
    const marked = await page
      .waitForFunction(() => document.documentElement.hasAttribute("data-reduced-motion"), undefined, { timeout: 10_000 })
      .then(() => true, () => false)
    check(marked, "preferences: <html data-reduced-motion> missing")
    await page.goto(new URL("/play", base).href, { waitUntil: "domcontentloaded" })
    const reduced = await dialogAnimation(page, openProfiles, "KI-Profil wählen")
    results["motion"] = { byDefault: animated, withTheSetting: reduced }
    check(animated === "enter" && reduced === "none", `preferences: dialog animation ${JSON.stringify(results["motion"])}`)

    // 8. Diagnostics: every version, copied as it is shown.
    await page.goto(new URL("/settings", base).href, { waitUntil: "domcontentloaded" })
    await page.getByRole("button", { name: "Diagnose anzeigen" }).click()
    const diagnostics = page.getByRole("dialog", { name: "Diagnose" })
    const text = await diagnostics.getByRole("textbox", { name: "Diagnose" }).inputValue()
    results["diagnostics"] = text
    for (const line of [
      "[App]",
      `Kennung: ${id}`,
      "Forge: 2.0.15, Stand ed0333fecb1fea0671b3e50cadc1da4f71db5798",
      `Protokoll: Version ${PROTOCOL_VERSION}`,
      "KI-Profil: zufällig (jede Partie neu)",
      "Kartensprache: Deutsch",
      "Bewegungen reduzieren: immer (Gerät wünscht es: nein)",
      "Isoliert (COOP/COEP): ja",
    ]) {
      check(text.includes(line), `preferences: the diagnostics lack "${line}"`)
    }
    results["diagnosticsAxe"] = await accessibility(page, "preferences: diagnostics")
    await diagnostics.getByRole("button", { name: "Kopieren" }).click()
    await page.getByText("Diagnose kopiert").waitFor()
    const copied = await page.evaluate(() => navigator.clipboard.readText())
    check(copied === text, "preferences: the copied diagnostics differ from the shown ones")
    for (const error of pageLog.errors) check(false, `preferences: ${error}`)
  } finally {
    await context.close()
  }
  results["deviceMotion"] = await deviceMotion(browser, base)
  results["phone"] = await preferencesPhone(browser, base)
  return results
}

/** A device that asks for less motion: OpenMana follows it without the setting, and says so. */
async function deviceMotion(browser: Browser, base: string): Promise<Record<string, unknown>> {
  const viewport = VIEWPORTS[2]!
  const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, locale: "de-DE", reducedMotion: "reduce" })
  const page = await context.newPage()
  const pageLog = watch(page)
  try {
    await page.goto(new URL("/settings", base).href, { waitUntil: "domcontentloaded" })
    const said = page.getByText(/Dein Gerät wünscht weniger Bewegung/)
    await said.waitFor()
    const toggle = page.getByRole("switch", { name: "Bewegungen reduzieren" })
    check(!(await toggle.isChecked()), "device motion: the switch is on without the player")
    const animation = await dialogAnimation(page, () => page.getByRole("button", { name: "Diagnose anzeigen" }).click(), "Diagnose")
    check(animation === "none", `device motion: the dialog animates (${animation})`)
    for (const error of pageLog.errors) check(false, `device motion: ${error}`)
    return { animation }
  } finally {
    await context.close()
  }
}

/** The settings on a phone with touch: every option a large enough target, nothing overflows. */
async function preferencesPhone(browser: Browser, base: string): Promise<Record<string, unknown>> {
  const context = await newContext(browser, VIEWPORTS[0]!)
  const page = await context.newPage()
  const pageLog = watch(page)
  try {
    await page.goto(new URL("/settings", base).href, { waitUntil: "domcontentloaded" })
    await page.getByRole("radiogroup", { name: "KI-Profil" }).getByRole("radio").first().waitFor()
    // Measured before any full-page screenshot (it resets the touch emulation).
    const rows = page.locator('[data-slot="field-label"]:has([role="radio"], [role="switch"])')
    const heights: number[] = []
    for (let i = 0; i < (await rows.count()); i++) heights.push(await layoutHeight(rows.nth(i)))
    // The eight rows of prompt 12 plus the opponent's turn (prompt 49: three tempos, waiting after every action, Forge's three
    // auto-pass settings). The table's background (2026-10-12 to prompt 56) is gone with the arena: no such group any more.
    const backgrounds = await page.getByRole("radiogroup", { name: "Spieltisch-Hintergrund" }).count()
    const opponentTurn = page.getByRole("region", { name: "Gegnerzug" })
    const opponentRows = (await opponentTurn.getByRole("radio").count()) + (await opponentTurn.getByRole("switch").count())
    check(backgrounds === 0 && opponentRows === 7 && heights.length === 8 + opponentRows && heights.every((height) => height >= 44), `preferences (phone): option rows ${JSON.stringify(heights)} (${backgrounds} table background groups, ${opponentRows} for the opponent's turn)`)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    check(overflow <= 0, `preferences (phone): overflow ${overflow}px`)
    const axe = await accessibility(page, "preferences (phone): settings")
    await screenshots(page, "phone-settings")
    for (const error of pageLog.errors) check(false, `preferences (phone): ${error}`)
    return { heights, overflow, axe }
  } finally {
    await context.close()
  }
}

// ── 12. Game table (recorded real scenes in the real table, every size) ────

/** The recorded real scenes (src/test/table-scenes.ts, scripts/record-table-scenes.ts); since prompt 15 also one per kind of Forge's decisions the recorded games reach. */
const TABLE_SCENES = [
  "opening",
  "main-phase",
  "stack",
  "blockers",
  "defend",
  "commander-late",
  "command-effects",
  "play-draw",
  "target",
  "target-player",
  "yes-no",
  "discard",
  "choose-mode",
  "scry",
  "ability",
  "damage",
  // Priority, stack and phases (prompt 16): the player's priority in the AI's turn, with the AI's spell on top, with the player's answer on top of it.
  "opponent-turn",
  "respond",
  "respond-own",
  // Targets and payment (prompt 17): players Forge takes, two targets, the payment with the pool and with life, X while casting.
  "target-both",
  "payment",
  "payment-pool",
  "payment-life",
  "cast-x",
  // Declaring attackers (prompt 18): Forge's reasons why creatures stay back, declared attackers, a planeswalker as the defender.
  "attack",
  "attack-declared",
  "attack-planeswalker",
  "block-start",
  "block-multiple",
  // Prompt 43: Forge's next state after attack-planeswalker - its creature attacks the planeswalker -, rebuilt from Forge's
  // own messages (src/test/built-scenes.ts, marked as built; BUILT_STATES below): an attack arrow that ends at a card.
  "attack-planeswalker-declared",
] as const

/** Forge's questions the recorded games do not reach, built after the schema on the recorded "main-phase" state (src/test/built-questions.ts) - marked as built. */
const BUILT_SCENES = ["confirm", "input", "order", "block-order", "reveal", "choose-many", "select-outside", "arrange-anywhere", "distribute-limits"] as const

/** The sizes at which every kind of question is also answered (decisionInteractions); the layout is checked at all. */
const DECISION_VIEWPORTS: readonly string[] = ["small-phone", "phone-landscape", "desktop"]

/** The sizes the table must fit: phones upright and turned, a small phone, an unfolded foldable upright, a tablet turned, a desktop. */
const TABLE_VIEWPORTS: readonly Viewport[] = [
  VIEWPORTS[0]!,
  { name: "phone-landscape", width: 915, height: 412, touch: true, scale: 2.625 },
  { name: "small-phone", width: 360, height: 740, touch: true, scale: 3 },
  VIEWPORTS[1]!,
  { name: "tablet-landscape", width: 1104, height: 884, touch: true, scale: 2 },
  RESPONSIVE_VIEWPORTS[3]!,
  RESPONSIVE_VIEWPORTS[4]!,
  VIEWPORTS[2]!,
]

/**
 * The table's layout by aspect ratio (prompt 36, docs/design/SPIELTISCH.md §3): the eight sizes above, the foldable
 * (closed, open upright, open turned) and the borders - 3:4 and 13:10 themselves are quadrat, a pixel beyond is not.
 */
const TABLE_LAYOUT_SIZES: readonly (readonly [string, number, number, TableLayout])[] = [
  ["small-phone", 360, 740, "hoch"],
  ["phone", 412, 915, "hoch"],
  ["phone-landscape", 915, 412, "breit"],
  ["fold-portrait", 690, 829, "quadrat"],
  ["fold-landscape", 829, 690, "quadrat"],
  ["tablet", 884, 1104, "quadrat"],
  ["tablet-landscape", 1104, 884, "quadrat"],
  ["desktop", 1440, 900, "breit"],
  ["fold-closed", 480, 1040, "hoch"],
  ["fold-open", 870, 960, "quadrat"],
  ["fold-open-turned", 960, 870, "quadrat"],
  ["border-3:4-minus", 299, 400, "hoch"],
  ["border-3:4", 300, 400, "quadrat"],
  ["border-13:10", 1300, 1000, "quadrat"],
  ["border-13:10-plus", 1301, 1000, "breit"],
]

/**
 * Forge's marks in the recorded scenes (prompt 14): the playable land, the attacker blockers go to, Krenko who can still
 * attack; since prompt 16 the answers the player holds in the AI's turn (four red instants, two once it answered); since
 * prompt 17 the players Forge takes or highlights (their seats).
 */
const SCENE_MARKS: Partial<Record<(typeof TABLE_SCENES)[number], { readonly usable: number; readonly selected: number; readonly players?: number }>> = {
  opening: { usable: 0, selected: 0 },
  "main-phase": { usable: 1, selected: 0 },
  defend: { usable: 0, selected: 2 },
  "block-start": { usable: 3, selected: 1 },
  "block-multiple": { usable: 0, selected: 3 },
  // Prompt 18: Krenko and the 13 goblins attack (chosen, "greift an" - combat keeps them out of piles); Forge highlights the player attacked.
  "commander-late": { usable: 0, selected: 14, players: 1 },
  "opponent-turn": { usable: 4, selected: 0 },
  respond: { usable: 4, selected: 0 },
  "respond-own": { usable: 2, selected: 0 },
  // Prompt 17: the creatures Dismember may target; both players for Shock; creatures and players for Magma Jet; the mana
  // source Forge marks; none while floating mana pays; the sources and the player's life for Phyrexian mana.
  target: { usable: 5, selected: 0 },
  "target-player": { usable: 0, selected: 0, players: 2 },
  "target-both": { usable: 2, selected: 0, players: 2 },
  payment: { usable: 1, selected: 0 },
  "payment-pool": { usable: 0, selected: 0 },
  "payment-life": { usable: 2, selected: 0, players: 1 },
  // Prompt 18: the one creature Forge would declare (three stay back with its reasons), the player attacked; then declared;
  // a planeswalker attacked with the creature ready, another planeswalker and the opponent a tap away.
  attack: { usable: 1, selected: 0, players: 1 },
  "attack-declared": { usable: 0, selected: 1, players: 1 },
  "attack-planeswalker": { usable: 2, selected: 1, players: 1 },
}

/**
 * The cards as touch and click targets (prompt 14): every card the player
 * may see is a button of its row; the smallest keeps WCAG 2.2's minimum
 * target size (2.5.8: 24 × 24 px). Cards are sized by their rows, so they
 * stay below the 44 px of buttons on small phones - a mis-tap only opens the
 * card view, and the steps that tap at once take a tap back.
 */
async function cardTargets(page: Page, label: string): Promise<{ readonly count: number; readonly smallest: { readonly width: number; readonly height: number } | null }> {
  // Only cards on screen are targets: a region the layout sets aside (stack and combat beside a big question in a low
  // landscape window, prompt 15) takes its cards - since prompt 16 also those of the stack - out of the page.
  const boxes = await page.evaluate(() =>
    [...document.querySelectorAll('button[data-slot="game-card"]')]
      .filter((card) => card.checkVisibility())
      .map((card) => {
        const box = card.getBoundingClientRect()
        return { width: Math.round(box.width), height: Math.round(box.height) }
      }),
  )
  if (boxes.length === 0) return { count: 0, smallest: null }
  const smallest = { width: Math.min(...boxes.map((box) => box.width)), height: Math.min(...boxes.map((box) => box.height)) }
  check(smallest.width >= 24 && smallest.height >= 24, `${label}: a card target of ${smallest.width}×${smallest.height}px`)
  return { count: boxes.length, smallest }
}

/** A fanned hand's own strip of a card at least this wide (px, src/game/table/hand-fan.ts MIN_STRIP: WCAG 2.5.8's 24 px), less rounding. */
const HAND_MIN_STRIP = 23.5

/**
 * The player's hand as a fan (prompt 42, docs/design/SPIELTISCH.md §4.10) at one size: every card keeps at least 24 px
 * of its own (from its left edge to the next card's), and that strip is the card under a pointer there; in the fan
 * (data-fan="fan") the cards fit the hand's width - no sideways scrolling, every card inside the hand's region and the
 * window - and sink below the hand's lower edge, none rises at rest; only a row of more cards than fit (data-fan="row")
 * scrolls, its cards inside the hand. The toolbar keeps its name "Deine Hand: N Karten".
 */
async function handFacts(page: Page, label: string): Promise<Record<string, unknown> | null> {
  const info = await page.evaluate(() => {
    const region = document.querySelector('[data-slot="game-board-area"][data-area="hand"]')
    const row = region?.querySelector<HTMLElement>(".table-hand") ?? null
    if (region === null || row === null) return null
    const area = region.getBoundingClientRect()
    const origin = row.getBoundingClientRect().left + row.clientLeft - row.scrollLeft
    const items = [...row.querySelectorAll<HTMLElement>(":scope > [data-hand-card]")]
    return {
      mode: row.dataset["fan"] ?? null,
      name: row.getAttribute("aria-label"),
      area: { left: area.left, right: area.right, top: area.top, bottom: area.bottom },
      window: { width: innerWidth, height: innerHeight },
      scrolls: row.scrollWidth > row.clientWidth + 1,
      lifted: items.filter((item) => item.hasAttribute("data-lifted")).length,
      cards: items.map((item, index) => {
        const box = item.getBoundingClientRect()
        const next = items[index + 1]
        const left = origin + item.offsetLeft
        const right = next === undefined ? left + item.offsetWidth : origin + next.offsetLeft
        // The middle of the card's own strip, low on the card (above the hand's lower edge): the card itself is hit there.
        const y = Math.min(box.top + box.height * 0.6, area.bottom - 4)
        const hit = document.elementFromPoint((left + right) / 2, y)
        return { strip: Math.round((right - left) * 10) / 10, left: box.left, right: box.right, top: box.top, bottom: box.bottom, own: hit !== null && item.contains(hit) }
      }),
    }
  })
  if (info === null) return null
  const count = info.cards.length
  check(info.name === `Deine Hand: ${count === 1 ? "1 Karte" : `${count} Karten`}`, `${label}: the hand's toolbar is named "${info.name}"`)
  check(info.lifted === 0, `${label}: a card of the hand is lifted at rest`)
  const narrowest = Math.min(...info.cards.map((card) => card.strip))
  check(narrowest >= HAND_MIN_STRIP, `${label}: a card of the hand keeps only ${narrowest}px of its own`)
  const hidden = info.cards.filter((card) => !card.own && card.left >= 0 && card.right <= info.window.width).length
  check(hidden === 0, `${label}: ${hidden} cards of the hand are not hit on their own strip`)
  if (info.mode === "fan") {
    check(!info.scrolls, `${label}: the fanned hand scrolls sideways`)
    check(info.cards.every((card) => card.left >= info.area.left - 1 && card.right <= info.area.right + 1 && card.left >= -1 && card.right <= info.window.width + 1), `${label}: a card of the fan leaves the hand sideways ${JSON.stringify(info.cards.map((card) => [Math.round(card.left), Math.round(card.right)]))} in ${JSON.stringify(info.area)}`)
    check(info.cards.every((card) => card.bottom > info.area.bottom && card.top >= info.area.top - 4), `${label}: the fan's cards do not stand on the hand's edge ${JSON.stringify(info.cards.map((card) => [Math.round(card.top), Math.round(card.bottom)]))} in ${JSON.stringify(info.area)}`)
  } else {
    check(info.mode === "row" && info.cards.every((card) => card.top >= info.area.top - 1 && card.bottom <= info.area.bottom + 1), `${label}: the hand's row (${info.mode}) leaves the hand`)
  }
  return { mode: info.mode, cards: count, narrowest, scrolls: info.scrolls }
}

/**
 * The cards on the battlefields (prompt 40, docs/design/SPIELTISCH.md §4.7-4.8) at one size: every card keeps to its
 * row - its chips above the picture, never on it, and an attacker moved towards its opponent too -, a pile says "×N"
 * above it and draws the cards behind its front card, Forge's values lie on the plaque on the printed value box
 * (bottom right; turned: bottom left, upright) clear of the artist and copyright line, shown from a card width of 44 px
 * and hidden below; the cards of a row share one width, and a row scrolls sideways only once its cards are at the
 * minimum of 44 px (or smaller, where the row's height allows no more).
 */
async function cardFaces(page: Page, label: string): Promise<Record<string, unknown>> {
  const rows = await page.evaluate(() => {
    const box = (element: Element) => {
      const r = element.getBoundingClientRect()
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height }
    }
    return [...document.querySelectorAll('[data-slot="game-board-area"] .table-field-row')]
      .filter((row) => row.checkVisibility())
      .map((row) => ({
        label: row.getAttribute("aria-label") ?? "",
        box: box(row),
        scrolls: row.scrollWidth > row.clientWidth + 1,
        cards: [...row.querySelectorAll('[data-slot="game-card"]')].map((card) => {
          const caption = card.querySelector('[data-slot="game-card-caption"]')
          const plaque = card.querySelector('[data-slot="game-card-plaque"]')
          return {
            id: card.getAttribute("data-card") ?? "hidden",
            tapped: card.getAttribute("data-tapped") === "true",
            card: box(card),
            picture: box(card.querySelector('[data-slot="game-card-picture"]')!),
            caption: caption === null ? null : box(caption),
            chips: caption?.textContent ?? "",
            pile: Number(/(\d+) Karten/.exec(caption?.getAttribute("title") ?? "")?.[1] ?? 1),
            layers: card.querySelectorAll('[data-slot="game-card-layer"]').length,
            plaque: plaque === null ? null : { shown: plaque.checkVisibility(), ...box(plaque) },
          }
        }),
      }))
  })
  let plaques = 0
  let hidden = 0
  let smallest = Number.POSITIVE_INFINITY
  for (const row of rows) {
    const widths: number[] = []
    for (const card of row.cards) {
      const where = `${label}: ${row.label}, card ${card.id}`
      const picture = card.picture
      // The card's width: a tapped card lies turned, its picture's box is as tall as the card is wide.
      const width = card.tapped ? picture.height : picture.width
      widths.push(width)
      check(card.card.top >= row.box.top - 1 && card.card.bottom <= row.box.bottom + 1, `${where}: leaves its row ${JSON.stringify({ card: card.card, row: row.box })}`)
      check(card.caption === null || card.caption.bottom <= picture.top + 1, `${where}: the chips lie on the picture ${JSON.stringify({ caption: card.caption, picture })}`)
      if (card.pile > 1) check(card.chips.startsWith(`×${card.pile}`) && card.layers === Math.min(card.pile, 3) - 1, `${where}: a pile of ${card.pile} shows "${card.chips}" and ${card.layers} cards behind`)
      if (card.plaque === null) continue
      const plaque = card.plaque
      if (width >= 44.5) check(plaque.shown, `${where}: no plaque on a card ${width.toFixed(1)}px wide`)
      if (width < 43.5) check(!plaque.shown, `${where}: a plaque on a card only ${width.toFixed(1)}px wide`)
      if (!plaque.shown) {
        hidden++
        continue
      }
      plaques++
      check(plaque.left >= picture.left - 0.5 && plaque.right <= picture.right + 0.5 && plaque.top >= picture.top - 0.5 && plaque.bottom <= picture.bottom + 0.5, `${where}: the plaque leaves the picture ${JSON.stringify({ plaque, picture })}`)
      const fromRight = picture.right - plaque.right
      const fromLeft = plaque.left - picture.left
      const fromBottom = picture.bottom - plaque.bottom
      if (!card.tapped) {
        // On the printed value box at the bottom right; below it the artist and copyright line (the bottom 4 %) stays free.
        check(fromRight <= 0.03 * picture.width + 2 && fromBottom >= 0.04 * picture.height && fromBottom <= 0.043 * picture.height + 2, `${where}: the plaque is not on the value box ${JSON.stringify({ fromRight, fromBottom, picture })}`)
      } else {
        // Turned: the box lies at the bottom left, upright; the copyright edge (now the left 4.3 %) stays free.
        check(fromLeft >= 0.05 * picture.width && fromLeft <= 0.06 * picture.width + 2 && fromBottom >= 0.09 * picture.height && fromBottom <= 0.1 * picture.height + 2, `${where}: the plaque is not on the turned value box ${JSON.stringify({ fromLeft, fromBottom, picture })}`)
      }
    }
    if (widths.length === 0) continue
    const least = Math.min(...widths)
    smallest = Math.min(smallest, least)
    check(Math.max(...widths) - least <= 1, `${label}: ${row.label}: cards of different widths ${JSON.stringify(widths)}`)
    check(!row.scrolls || least <= 44.5, `${label}: ${row.label} scrolls sideways with cards ${least.toFixed(1)}px wide`)
  }
  return { rows: rows.length, cards: rows.reduce((sum, row) => sum + row.cards.length, 0), plaques, hidden, smallest: Number.isFinite(smallest) ? Math.round(smallest * 10) / 10 : null }
}

/**
 * The strips and the header of prompt 39 at one size: each player is a life medallion (the ring drawn, Forge's life in
 * `[title="Lebenspunkte"] .tabular-nums`), the zones are piles and counters; every one of them - and the header's zone,
 * history and help buttons - is at least 44 px on a touch screen, inside the window and inside its strip, and no strip
 * spills sideways.
 */
async function stripFacts(page: Page, label: string, touch: boolean): Promise<Record<string, unknown>> {
  const facts = await page.evaluate(() => {
    const box = (element: Element) => {
      const r = element.getBoundingClientRect()
      return { width: Math.round(r.width), height: Math.round(r.height), left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom) }
    }
    const sides = ["Forge-KI", "Du"].map((name) => {
      const region = document.querySelector(`section[aria-label="${name}"]`)
      const medallion = region?.querySelector('[data-slot="game-player"].table-medallion') ?? null
      const strip = region?.querySelector(".table-strip") ?? null
      return {
        name,
        region: region === null ? null : box(region),
        medallion: medallion === null ? null : { ...box(medallion), life: medallion.querySelector('[title="Lebenspunkte"] .tabular-nums')?.textContent ?? null, ring: medallion.querySelector('use[href="#table-art-medallion"]') !== null },
        library: region?.querySelector('[data-zone-pile="Bibliothek"]') !== null,
        piles: [...(region?.querySelectorAll("button[data-zone-pile]") ?? [])].map((pile) => ({ zone: pile.getAttribute("data-zone-pile"), ...box(pile) })),
        spills: strip === null ? true : strip.scrollWidth > strip.clientWidth + 1,
      }
    })
    const header = document.querySelector('section[aria-label="Spielstand"]')
    const buttons = ["Zonen ansehen", "Spielverlauf ansehen", "Hilfe am Spieltisch"].map((name) => {
      const button = header?.querySelector(`button[aria-label="${name}"]`)
      return { name, ...(button ? box(button) : { width: 0, height: 0, left: 0, right: 0, top: 0, bottom: 0 }) }
    })
    return { sides, buttons, symbols: document.querySelectorAll("#table-art-back, #table-art-medallion, #table-art-emblem").length, view: { width: innerWidth, height: innerHeight } }
  })
  const inside = (b: { left: number; right: number; top: number; bottom: number }) => b.left >= -1 && b.top >= -1 && b.right <= facts.view.width + 1 && b.bottom <= facts.view.height + 1
  check(facts.symbols === 3, `${label}: the table's drawn pieces are defined ${facts.symbols} times (expected once each)`)
  for (const side of facts.sides) {
    const where = `${label}: ${side.name}`
    check(side.medallion !== null && side.medallion.ring && side.medallion.life !== null && /^-?\d+$/.test(side.medallion.life.trim()), `${where}: no life medallion ${JSON.stringify(side.medallion)}`)
    check(side.library, `${where}: no library pile`)
    check(!side.spills, `${where}: the strip spills sideways`)
    for (const control of [...(side.medallion === null ? [] : [{ zone: "medallion", ...side.medallion }]), ...side.piles]) {
      check(inside(control), `${where}: ${control.zone} outside the window ${JSON.stringify(control)}`)
      if (side.region !== null) check(control.left >= side.region.left - 1 && control.right <= side.region.right + 1, `${where}: ${control.zone} outside its strip ${JSON.stringify(control)}`)
      // At least 44 px on a touch screen, at least the 24 px of WCAG 2.5.8 everywhere.
      const least = touch ? 44 : 24
      check(control.width >= least && control.height >= least, `${where}: ${control.zone} only ${control.width}×${control.height}px`)
    }
  }
  for (const button of facts.buttons) {
    check(button.width > 0 && inside(button), `${label}: header button ${button.name} missing or outside ${JSON.stringify(button)}`)
    if (touch) check(button.width >= 44 && button.height >= 44, `${label}: header button ${button.name} only ${button.width}×${button.height}px`)
  }
  return facts
}

/** What the end-to-end test reads of a scene's state: the stack, combat and the players' zones (the original envelopes). */
interface SceneState {
  readonly stack: readonly { readonly id: number; readonly targets: readonly { readonly kind: "card" | "player"; readonly id: number }[] }[]
  readonly combat: readonly { readonly attacker: number; readonly defender: number | null; readonly defenderKind: "player" | "card" | null; readonly blockers: readonly number[] }[]
  readonly players: readonly { readonly me: boolean; readonly zones: Readonly<Record<"graveyard" | "exile", readonly { readonly id?: number }[]>> }[]
}

/**
 * Scenes rebuilt from Forge's next messages (src/test/built-scenes.ts, prompt 43): the recorded scene they start from
 * and Forge's combat of the next state (the attackers game, transcript of publish-35d, message 589).
 */
const BUILT_STATES: Readonly<Record<string, { readonly base: string; readonly combat: SceneState["combat"] }>> = {
  "attack-planeswalker-declared": { base: "attack-planeswalker", combat: [{ attacker: 17, defender: 68, defenderKind: "card", blockers: [] }] },
}

/** The state of a scene the harness shows: the original recording, or a rebuilt one's base with Forge's next combat. */
function sceneState(scene: string): SceneState {
  const recorded = JSON.parse(fs.readFileSync(path.join(root, "src/test/fixtures/table-scenes.json"), "utf8")) as { scenes: { name: string; state: SceneState }[] }
  const built = BUILT_STATES[scene]
  const state = recorded.scenes.find((record) => record.name === (built?.base ?? scene))!.state
  return built === undefined ? state : { ...state, combat: built.combat }
}

/** Forge's stack of a recorded scene, top first (the original recording, never the table's words). */
function recordedStackIds(scene: string): number[] {
  return sceneState(scene).stack.map((item) => item.id)
}

/** Recorded scenes whose decision has a main button (prompt 41): the player's priority (pass) and the confirmations of attack, block and the mulligan. */
// "blockers": since prompt 48 nothing is asked there (the attack's buttons are withdrawn once it is declared).
const SCENE_MAIN_BUTTON: ReadonlySet<string> = new Set(["opening", "main-phase", "defend", "commander-late", "opponent-turn", "respond", "respond-own", "attack", "attack-declared", "attack-planeswalker", "block-start", "block-multiple", "attack-planeswalker-declared"])

/**
 * Prompt 41 (docs/design/SPIELTISCH.md §4.11-4.14): the Zauberchronik and the Phasen-Tafel in every scene and size.
 * One phase track, in the decision region: in hoch the action bar with the compact phases beside the answers and the
 * main button right of them in the same row; beside the battlefields the Phasen-Tafel with the phases above Forge's
 * question. The main button - pass and the confirmations of attack, block and the mulligan, never another - is golden
 * Cinzel and lies in the window. The chronicle shows one entry per stack item in Forge's order (top first, highlighted),
 * each with its card or back; in hoch side by side, beside the battlefields one below the other.
 */
async function panelFacts(page: Page, label: string, scene: string | null, stack: readonly number[] | null): Promise<Record<string, unknown>> {
  const facts = await page.evaluate(() => {
    const box = (element: Element) => {
      const r = element.getBoundingClientRect()
      return { left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom) }
    }
    const decision = document.querySelector('[data-area="decision"]')!
    const panel = decision.querySelector<HTMLElement>('[data-slot="phase-panel"]')
    const header = decision.querySelector('[data-slot="game-decision-header"]')
    const center = document.querySelector('[data-area="center"]')!
    return {
      view: { width: innerWidth, height: innerHeight },
      tracks: document.querySelectorAll('[data-slot="phase-track"]').length,
      inDecision: decision.querySelector('[data-slot="phase-track"]') !== null,
      place: panel?.dataset["place"] ?? null,
      folded: panel?.dataset["folded"] === "true",
      inBar: panel?.closest('[data-slot="game-decision-bar"]') != null,
      hidden: panel?.getAttribute("aria-hidden") ?? null,
      panel: panel === null ? null : box(panel),
      header: header === null ? null : box(header),
      main: [...decision.querySelectorAll<HTMLElement>("[data-main]")].map((button) => ({
        text: (button.textContent ?? "").trim(),
        meaning: button.dataset["meaning"] ?? null,
        group: button.closest('[role="group"]')?.getAttribute("aria-label") ?? null,
        gold: getComputedStyle(button).backgroundImage.includes("gradient"),
        cinzel: getComputedStyle(button).fontFamily.includes("Cinzel"),
        ...box(button),
      })),
      entries: [...center.querySelectorAll<HTMLElement>("[data-stack-item]")].map((entry) => ({
        id: Number(entry.dataset["stackItem"]),
        highlighted: entry.hasAttribute("data-top"),
        card: entry.querySelector('[data-stack-card], [data-slot="game-card-back"]') !== null,
        ...box(entry),
      })),
      chronicle: center.querySelector('[data-slot="table-panel"]') !== null,
    }
  })
  const layout = tableLayoutOf(facts.view.width, facts.view.height)
  const hoch = layout === "hoch"
  check(facts.tracks === 1 && facts.inDecision && facts.hidden === "true", `${label}: the phases are not one picture in the decision region ${JSON.stringify(facts)}`)
  check(facts.place === (hoch ? "bar" : "panel") && facts.inBar === hoch, `${label}: the phases are not in the ${hoch ? "action bar" : "Phasen-Tafel"} ${JSON.stringify({ place: facts.place, inBar: facts.inBar })}`)
  check(facts.chronicle, `${label}: no Zauberchronik panel`)
  if (scene !== null) check(facts.main.length === (SCENE_MAIN_BUTTON.has(scene) ? 1 : 0), `${label}: ${facts.main.length} main buttons ${JSON.stringify(facts.main)}`)
  check(facts.main.length <= 1, `${label}: more than one main button ${JSON.stringify(facts.main)}`)
  for (const main of facts.main) {
    check(main.group === "Antworten, die Forge anbietet" && (main.meaning === null || main.meaning === "pass" || main.meaning === "declare"), `${label}: the main button is not Forge's pass or confirmation ${JSON.stringify(main)}`)
    check(main.gold && main.cinzel, `${label}: the main button is not golden Cinzel ${JSON.stringify(main)}`)
    check(main.top >= 0 && main.left >= 0 && main.bottom <= facts.view.height + 1 && main.right <= facts.view.width + 1, `${label}: the main button outside the window ${JSON.stringify(main)}`)
    if (hoch && facts.panel !== null) check(main.left >= facts.panel.right - 1 && main.top < facts.panel.bottom && main.bottom > facts.panel.top, `${label}: the main button is not right of the compact phases ${JSON.stringify({ main, phases: facts.panel })}`)
  }
  if (!hoch && facts.panel !== null && facts.header !== null) check(facts.panel.bottom <= facts.header.top + 1, `${label}: the phases are not above Forge's question ${JSON.stringify({ phases: facts.panel, question: facts.header })}`)
  if (stack !== null) check(JSON.stringify(facts.entries.map((entry) => entry.id)) === JSON.stringify(stack), `${label}: the chronicle's entries ${JSON.stringify(facts.entries.map((entry) => entry.id))}, Forge's stack ${JSON.stringify(stack)}`)
  check(facts.entries.every((entry, index) => entry.card && entry.highlighted === (index === 0)), `${label}: a chronicle entry without its card or the top not first ${JSON.stringify(facts.entries)}`)
  for (let index = 1; index < facts.entries.length; index++) {
    const [before, entry] = [facts.entries[index - 1]!, facts.entries[index]!]
    check(hoch ? entry.left >= before.right - 1 && Math.abs(entry.top - before.top) <= 1 : entry.top >= before.bottom - 1, `${label}: the chronicle's entries are not ${hoch ? "side by side" : "one below the other"} ${JSON.stringify(facts.entries)}`)
  }
  return { place: facts.place, folded: facts.folded, main: facts.main.map((main) => main.text), entries: facts.entries.length }
}

/** One arrow Forge's state asks for (prompt 43): its kind, start and end as the arrows name them (`stack:N`, `card:N`, `player:N`). */
interface ExpectedArrow {
  readonly kind: "target" | "attack" | "block"
  readonly from: string
  readonly to: string
  /** A card target in a graveyard or exile: the pile it points at instead (`pile:<seat>:<zone>`). */
  readonly pile: string | null
}

/** The arrows of a scene, read from the original envelopes - independent of the table's own code (arrows.ts). */
function expectedArrows(state: SceneState): ExpectedArrow[] {
  const pileOf = (id: number): string | null => {
    for (const player of state.players) for (const zone of ["graveyard", "exile"] as const) if (player.zones[zone].some((card) => card.id === id)) return `pile:${player.me ? "me" : "opponent"}:${zone}`
    return null
  }
  const arrows: ExpectedArrow[] = []
  for (const item of state.stack) for (const target of item.targets) arrows.push({ kind: "target", from: `stack:${item.id}`, to: `${target.kind}:${target.id}`, pile: target.kind === "card" ? pileOf(target.id) : null })
  for (const entry of state.combat) if (entry.defender !== null && entry.defenderKind !== null) arrows.push({ kind: "attack", from: `card:${entry.attacker}`, to: `${entry.defenderKind}:${entry.defender}`, pile: null })
  for (const entry of state.combat) for (const blocker of entry.blockers) arrows.push({ kind: "block", from: `card:${blocker}`, to: `card:${entry.attacker}`, pile: null })
  return arrows
}

/**
 * Prompt 43 (docs/design/SPIELTISCH.md §4.15): the arrows of a scene as the page shows them. One arrow per relation of
 * Forge's state - a stack entry's targets, attackers to whom they attack, blockers to their attackers - whose start
 * and end the player sees (a card scrolled out of its row gets none; a target in a graveyard or exile points at its
 * pile); none other. Each arrow's tip lies in the window, beside its end - never on the end's box -, and no head lies
 * on a card picture. The arrows are hidden from screen readers and take no pointer events: a point on a line hits
 * what lies under it.
 */
/** The scenes whose whole table is walked with the keyboard (prompt 45): the main button, the stack, medallions as controls, a crowded commander table. */
const KEYBOARD_SCENES: readonly string[] = ["main-phase", "stack", "target-player", "commander-late"]

/** The regions in the page's (and focus) order - hoch's, the same in every layout (prompt 38). */
const FOCUS_ORDER = ["header", "opponent", "opponent-field", "center", "field", "me", "hand", "decision"] as const

/**
 * The whole table with the keyboard and its names for screen readers (prompt 45, docs/design/SPIELTISCH.md §6): Tab from
 * the page's start walks every region in the focus order (a card row is one stop), every stop shows its focus and has a
 * name, Tab leaves the table at its end, and nothing is tapped or answered on the way. The names: each medallion says
 * who and the life total with "Lebenspunkte", each zone pile what it opens and how many cards, each card and each
 * Zauberchronik entry its name ("… ansehen"), the main button its words.
 */
async function tableKeyboardTour(page: Page, label: string): Promise<Record<string, unknown>> {
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  const stops: { area: string; name: string; shown: boolean }[] = []
  let left = false
  try {
    for (let step = 0; step < 80; step++) {
      await page.keyboard.press("Tab")
      const at = await page.evaluate(() => {
        const element = document.activeElement as HTMLElement | null
        if (element === null || element === document.body || !element.closest('[data-slot="game-board"]')) return null
        const style = getComputedStyle(element)
        return {
          area: element.closest('[data-slot="game-board-area"]')?.getAttribute("data-area") ?? "board",
          shown: element.matches(":focus-visible") && (style.outlineStyle !== "none" || style.boxShadow !== "none"),
        }
      })
      if (at === null) {
        left = true
        break
      }
      // The accessible name as the browser computes it (role "name" in Playwright's ARIA snapshot).
      const snapshot = (await page.locator(":focus").ariaSnapshot()).split("\n")[0] ?? ""
      const name = /^- \S+ "(.*?)"(?::|$)/.exec(snapshot.replace(/^- '(.*)'(:.*)?$/, "- $1"))?.[1] ?? ""
      stops.push({ ...at, name })
    }
    check(left, `${label}: Tab did not leave the table after ${stops.length} stops`)
    const order = stops.map((stop) => FOCUS_ORDER.indexOf(stop.area as (typeof FOCUS_ORDER)[number]))
    check(order.every((index, at) => index >= 0 && (at === 0 || index >= order[at - 1]!)), `${label}: focus order ${JSON.stringify(stops.map((stop) => stop.area))}`)
    const nameless = stops.filter((stop) => stop.name.trim() === "")
    check(nameless.length === 0, `${label}: focus stops without a name ${JSON.stringify(nameless)}`)
    const hidden = stops.filter((stop) => !stop.shown)
    check(hidden.length === 0, `${label}: focus not shown at ${JSON.stringify(hidden)}`)
    // Every region with something to focus on the screen is reached (a region that steps aside, e.g. an empty
    // Zauberchronik in a low window, has nothing to reach).
    const focusable = await page.evaluate(() => {
      const shown = (element: Element) => {
        const box = element.getBoundingClientRect()
        return box.width > 0 && box.height > 0 && element.checkVisibility({ visibilityProperty: true })
      }
      return [...document.querySelectorAll<HTMLElement>('[data-slot="game-board-area"]')]
        .filter((area) => [area, ...area.querySelectorAll("button:not([disabled]), a[href], [tabindex]")].some((element) => element.matches("button:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])") && shown(element)))
        .map((area) => area.getAttribute("data-area"))
    })
    const missed = focusable.filter((area) => !stops.some((stop) => stop.area === area))
    check(missed.length === 0, `${label}: the keyboard never reaches ${missed.join(", ")}`)
    check((await harnessTaps(page)).length === 0 && (await harnessAnswers(page)).length === 0 && (await harnessPlayerTaps(page)).length === 0, `${label}: walking with Tab sent an input`)
  } finally {
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  }
  // The names of the table's parts.
  const medallions = await Promise.all((await page.locator('[data-slot="game-player"][data-player]').all()).map(async (medallion) => (await medallion.ariaSnapshot()).replace(/\s+/g, " ")))
  check(medallions.length >= 2 && medallions.every((text) => /\d+ Lebenspunkte/.test(text) && /Forge-KI|Du\b/.test(text)), `${label}: medallion names ${JSON.stringify(medallions)}`)
  const names = await page.evaluate(() => {
    const named = (element: Element) => (element.getAttribute("aria-label") ?? element.textContent ?? "").replace(/\s+/g, " ").trim()
    return {
      piles: [...document.querySelectorAll('button[data-zone-pile]')].map(named),
      cards: [...document.querySelectorAll('button[data-slot="game-card"]')].map(named),
      chronicle: [...document.querySelectorAll("button[data-stack-card]")].map(named),
      main: [...document.querySelectorAll("[data-main]")].map((button) => ({ name: named(button), text: (button.textContent ?? "").replace(/\s+/g, " ").trim() })),
    }
  })
  check(names.piles.length > 0 && names.piles.every((name) => /ansehen: \d+ Karten?\b/.test(name)), `${label}: zone pile names ${JSON.stringify(names.piles)}`)
  check(names.cards.every((name) => name.length > 0), `${label}: a card without a name`)
  check(names.chronicle.every((name) => name.endsWith(" ansehen")), `${label}: Zauberchronik names ${JSON.stringify(names.chronicle)}`)
  check(names.main.every(({ name, text }) => name.length > 0 && name.includes(text)), `${label}: main button names ${JSON.stringify(names.main)}`)
  return { stops: stops.length, areas: [...new Set(stops.map((stop) => stop.area))], names: stops.map((stop) => `${stop.area}: ${stop.name}`), medallions, piles: names.piles, cards: names.cards.length, chronicle: names.chronicle, main: names.main }
}

async function arrowFacts(page: Page, label: string, scene: string): Promise<Record<string, unknown>> {
  const expected = expectedArrows(sceneState(scene))
  // A fresh drawing on the final layout: a scroll on the board asks for one (the hand's fan and the pictures may settle after the first).
  await page.evaluate(() => new Promise<void>((resolve) => {
    document.querySelector('[data-slot="game-board"]')?.dispatchEvent(new Event("scroll"))
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  }))
  const facts = await page.evaluate((wanted) => {
    const board = document.querySelector<HTMLElement>('[data-slot="game-board"]')!
    const wrapper = board.querySelector<HTMLElement>(':scope > [data-slot="table-arrows"]')
    const origin = board.getBoundingClientRect()
    const clipping = new Set(["hidden", "clip", "auto", "scroll"])
    type Box = { left: number; top: number; right: number; bottom: number }
    const cut = (a: Box, b: Box): Box | null => {
      const r = { left: Math.max(a.left, b.left), top: Math.max(a.top, b.top), right: Math.min(a.right, b.right), bottom: Math.min(a.bottom, b.bottom) }
      return r.right > r.left && r.bottom > r.top ? r : null
    }
    // What the player sees of an element: its box cut by every clipping ancestor and the board.
    const seen = (element: Element | null | undefined): Box | null => {
      if (!element) return null
      let box: Box | null = element.getBoundingClientRect()
      for (let a = element.parentElement; a !== null && a !== board && box !== null; a = a.parentElement) {
        const style = getComputedStyle(a)
        if (clipping.has(style.overflowX) || clipping.has(style.overflowY)) box = cut(box, a.getBoundingClientRect())
      }
      box = box === null ? null : cut(box, origin)
      return box !== null && box.right - box.left >= 8 && box.bottom - box.top >= 8 ? box : null
    }
    const onTable = (element: Element) => element.closest('[data-area="decision"]') === null
    const find = (key: string): Element | null => {
      const [kind, id, zone] = key.split(":")
      if (kind === "stack") return board.querySelector(`[data-area="center"] [data-stack-item="${id}"]`)
      if (kind === "player") return [...board.querySelectorAll(`[data-slot="game-player"][data-player="${id}"]`)].find(onTable) ?? null
      if (kind === "pile") return board.querySelector(`[data-area="${id === "me" ? "me" : "opponent"}"] [data-zone-pile="${zone === "graveyard" ? "Friedhof" : "Exil"}"]`)
      return [...board.querySelectorAll(`[data-card="${id}"], [data-stack-card="${id}"]`)].find(onTable)?.querySelector('[data-slot="game-card-face"]') ?? null
    }
    const pictures = [...board.querySelectorAll('[data-slot="card-picture"], [data-slot="game-card-back"]')].map(seen).filter((box): box is Box => box !== null)
    const area = (a: Box, b: Box) => {
      const r = cut(a, b)
      return r === null ? 0 : (r.right - r.left) * (r.bottom - r.top)
    }
    const drawn = [...(wrapper?.querySelectorAll<SVGGElement>("[data-arrow]") ?? [])].map((g) => {
      const [x, y] = (g.dataset["end"] ?? "").split(" ").map(Number) as [number, number]
      const head = g.querySelector("path")!.getBoundingClientRect()
      const box = { left: head.left, top: head.top, right: head.right, bottom: head.bottom }
      const end = seen(find(g.dataset["to"] ?? ""))
      return {
        key: `${g.dataset["arrow"]} ${g.dataset["from"]}>${g.dataset["to"]}`,
        side: g.dataset["side"] ?? null,
        tip: { x: origin.left + x, y: origin.top + y },
        onEnd: end === null ? null : area(box, end),
        tipInEnd: end !== null && origin.left + x > end.left && origin.left + x < end.right && origin.top + y > end.top && origin.top + y < end.bottom,
        onPictures: pictures.filter((picture) => area(box, picture) > 1).length,
      }
    })
    const relations = wanted.map((arrow) => {
      const to = arrow.pile !== null && find(arrow.to) === null ? arrow.pile : arrow.to
      return { key: `${arrow.kind} ${arrow.from}>${to}`, visible: seen(find(arrow.from)) !== null && seen(find(to)) !== null }
    })
    // A point on a strong line: what the page hits there is never the arrows' layer.
    const line = wrapper?.querySelector<SVGPathElement>('svg[data-layer-name="flow-0"] path') ?? null
    const middle = line === null ? null : line.getPointAtLength(line.getTotalLength() / 2)
    const hit = middle === null ? null : document.elementFromPoint(origin.left + middle.x, origin.top + middle.y)
    return {
      view: { width: innerWidth, height: innerHeight },
      wrapper: wrapper === null ? null : { hidden: wrapper.getAttribute("aria-hidden"), pointer: getComputedStyle(wrapper).pointerEvents, count: Number(wrapper.dataset["arrows"] ?? 0) },
      drawn,
      relations,
      hitsArrows: hit === null ? null : wrapper?.contains(hit) ?? false,
    }
  }, expected)
  check(facts.wrapper !== null && facts.wrapper.hidden === "true" && facts.wrapper.pointer === "none", `${label}: the arrows are not a hidden layer without pointer events ${JSON.stringify(facts.wrapper)}`)
  const drawnKeys = facts.drawn.map((arrow) => arrow.key)
  const wanted = facts.relations.filter((relation) => relation.visible).map((relation) => relation.key)
  check(JSON.stringify([...drawnKeys].sort()) === JSON.stringify([...new Set(wanted)].sort()), `${label}: arrows ${JSON.stringify(drawnKeys)}, Forge's visible relations ${JSON.stringify(wanted)} (out of sight: ${JSON.stringify(facts.relations.filter((relation) => !relation.visible).map((relation) => relation.key))})`)
  for (const arrow of facts.drawn) {
    check(arrow.tip.x >= 0 && arrow.tip.y >= 0 && arrow.tip.x <= facts.view.width && arrow.tip.y <= facts.view.height, `${label}: the tip of ${arrow.key} outside the window ${JSON.stringify(arrow.tip)}`)
    check(arrow.onEnd !== null && arrow.onEnd <= 0.5 && !arrow.tipInEnd, `${label}: the head of ${arrow.key} lies on what it points at ${JSON.stringify(arrow)}`)
    check(arrow.onPictures === 0, `${label}: the head of ${arrow.key} lies on ${arrow.onPictures} card picture(s) ${JSON.stringify(arrow)}`)
  }
  if (facts.hitsArrows !== null) check(!facts.hitsArrows, `${label}: a point on an arrow hits the arrows' layer`)
  const sides: Record<string, number> = {}
  for (const arrow of facts.drawn) sides[arrow.side ?? "?"] = (sides[arrow.side ?? "?"] ?? 0) + 1
  return { expected: expected.length, drawn: facts.drawn.length, outOfSight: facts.relations.filter((relation) => !relation.visible).map((relation) => relation.key), sides }
}

/**
 * Prompt 39: a tap on a strip's pile or counter opens the zone view of that player and zone - looking only (nothing
 * reaches the harness's recorders) - and the focus returns to it.
 */
async function pileInteractions(parent: Page, base: string, viewport: Viewport): Promise<Record<string, unknown>> {
  const label = `piles (${viewport.name})`
  const results: Record<string, unknown> = {}
  for (const [scene, region, zone, title] of [
    ["main-phase", "Forge-KI", "Friedhof", "Friedhof der Forge-KI"],
    ["main-phase", "Du", "Exil", "Dein Exil"],
    ["command-effects", "Du", "Kommandozone", "Deine Kommandozone"],
  ] as const) {
    const page = await parent.context().newPage()
    const pageLog = watch(page)
    try {
      await openScene(page, base, scene)
      const pile = page.getByRole("region", { name: region, exact: true }).locator(`button[data-zone-pile="${zone}"]`)
      if (viewport.touch) await pile.tap()
      else await pile.click()
      const view = page.getByRole("dialog", { name: title, exact: true })
      await view.waitFor()
      await accessibility(page, `${label}: ${title}`)
      await view.getByRole("button", { name: "Schließen", exact: true }).click()
      await view.waitFor({ state: "hidden" })
      check(await pile.evaluate((node) => document.activeElement === node), `${label}: focus not back on the ${zone} pile`)
      check((await harnessTaps(page)).length === 0 && (await harnessAnswers(page)).length === 0 && (await harnessPlayerTaps(page)).length === 0, `${label}: looking at ${title} sent an input`)
      results[`${region}:${zone}`] = true
      for (const error of pageLog.errors) check(false, `${label}: ${error}`)
    } finally {
      await page.close()
    }
  }
  return results
}

/** The cards the harness's table tapped so far (window.__openmanaTaps). */
function harnessTaps(page: Page): Promise<number[]> {
  return page.evaluate(() => (window as unknown as { __openmanaTaps?: number[] }).__openmanaTaps ?? [])
}

/** The players the harness's table tapped (prompt 17). */
function harnessPlayerTaps(page: Page): Promise<number[]> {
  return page.evaluate(() => (window as unknown as { __openmanaPlayerTaps?: number[] }).__openmanaPlayerTaps ?? [])
}

/** The floating mana the harness's table paid with (prompt 17). */
function harnessMana(page: Page): Promise<string[]> {
  return page.evaluate(() => (window as unknown as { __openmanaMana?: string[] }).__openmanaMana ?? [])
}

async function openScene(page: Page, base: string, scene: string, query = ""): Promise<void> {
  const errors: string[] = []
  const onError = (error: Error) => { errors.push(error.message) }
  const onConsole = (message: ConsoleMessage) => { if (message.type() === "error") errors.push(message.text()) }
  page.on("pageerror", onError)
  page.on("console", onConsole)
  try {
    await page.goto(new URL(`/scripts/e2e/table-harness.html?scene=${scene}${query}`, base).href, { waitUntil: "domcontentloaded" })
    await page.locator('[data-harness="table"]').waitFor({ timeout: 300_000 })
    // The harness's own notice (prompt 51 gave it the app's toasts): the card data set up on a context's first scene goes
    // first - it lies over the table's lower right (the hand) for a few seconds and is no part of the scene.
    await page.waitForFunction(() => document.querySelector("[data-sonner-toast]") === null, undefined, { timeout: 15_000 }).catch(() => undefined)
  } catch (error) {
    const state = await Promise.race([
      page.evaluate(() => ({ title: document.title, harness: [...document.querySelectorAll("[data-harness]")].map((node) => ({ kind: node.getAttribute("data-harness"), status: node.getAttribute("data-status"), text: node.textContent?.slice(0, 900) })), body: document.body.textContent?.slice(0, 900) })).catch(() => "Page unavailable"),
      new Promise<string>((resolve) => setTimeout(() => resolve("Page did not respond to diagnostics"), 2000)),
    ])
    throw new Error(`Table scene failed: ${JSON.stringify({ url: page.url(), errors, state })}`, { cause: error })
  } finally {
    page.off("pageerror", onError)
    page.off("console", onConsole)
  }
}

/** The built hand of handGestures (src/test/table-harness.tsx hand=N): more cards than the recorded games reach. */
const FAN_CARDS = 12

/**
 * The fanned hand in real Chrome (prompt 42, docs/design/SPIELTISCH.md §4.10), on the scene "opening" with a built hand of
 * FAN_CARDS cards (the mulligan: a card's primary activation looks at it):
 *  - mouse: hovering lifts the card under it - whole, above the hand's edge, on top of its neighbours, inside the window -,
 *    the next card's strip lifts that one, leaving the hand drops it, a click is the lifted card's (its view opens and
 *    gives the focus back to it); the keyboard's focus lifts the focused card;
 *  - touch: a finger laid on a card's strip lifts it, swiping lifts the card under the finger by the cards' resting
 *    places, and releasing after the swipe does nothing (no view, no tap); a tap without moving is the lifted card's
 *    primary activation, a long press without a swipe looks at it, a swipe and then a hold does nothing.
 * Screenshots of the hand at rest and with a lifted card (the image comparison of prompt 42). Nothing is ever tapped.
 */
async function handGestures(page: Page, label: string, viewport: Viewport): Promise<Record<string, unknown>> {
  const hand = page.getByRole("toolbar", { name: `Deine Hand: ${FAN_CARDS} Karten` })
  await hand.waitFor()
  const region = (await page.locator('[data-slot="game-board-area"][data-area="hand"]').boundingBox())!
  const strips = await hand.evaluate((row) => {
    const box = row.getBoundingClientRect()
    const origin = box.left + row.clientLeft - row.scrollLeft
    const items = [...row.querySelectorAll<HTMLElement>(":scope > [data-hand-card]")]
    return items.map((item, index) => {
      const next = items[index + 1]
      const left = origin + item.offsetLeft
      const right = next === undefined ? left + item.offsetWidth : origin + next.offsetLeft
      return { key: item.dataset["handCard"] ?? "", x: (left + right) / 2, y: box.top + box.height * 0.6 }
    })
  })
  const mode = await hand.getAttribute("data-fan")
  const lifted = () => page.evaluate(() => document.querySelector(".table-hand > [data-lifted]")?.getAttribute("data-hand-card") ?? null)
  const waitLifted = (key: string | null) => page.waitForFunction((expected) => (document.querySelector(".table-hand > [data-lifted]")?.getAttribute("data-hand-card") ?? null) === expected, key, { timeout: 2000 }).catch(() => undefined)
  const shot = (name: string) => page.screenshot({ path: path.join(reportDir, "screens", `table-${viewport.name}-hand-${FAN_CARDS}${name}.png`) })
  /** The lifted card stands whole above the hand's edge, inside the window, on top of the others at its middle. */
  const standsOut = async (item: Locator, key: string) => {
    await animationsDone(hand)
    const box = (await item.boundingBox())!
    const top = await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.closest("[data-hand-card]")?.getAttribute("data-hand-card") ?? null, [box.x + box.width / 2, box.y + box.height * 0.25])
    // The table itself never moves for it (a focused card reaching out of the board must not scroll the board).
    const still = await page.evaluate(() => document.querySelector('[data-slot="game-board"]')?.scrollTop === 0)
    const fits = still && box.y >= -1 && box.x >= -1 && box.x + box.width <= viewport.width + 1 && box.y + box.height <= region.y + region.height + 1
    // A fan's lifted card rises above the hand; a row's (too many cards) rises inside it.
    const rises = mode === "row" ? box.y >= region.y - 1 : box.y < region.y
    check(fits && rises && top === key, `${label}: the lifted card ${key} ${JSON.stringify({ box, region, top, mode, still })}`)
    return { top: Math.round(box.y - region.y), height: Math.round(box.height), width: Math.round(box.width) }
  }
  const view = page.getByRole("dialog")
  const results: Record<string, unknown> = { mode, strips: strips.length }
  check(strips.length === FAN_CARDS, `${label}: the built hand shows ${strips.length} cards`)
  await shot("")
  const [a, b, c, d] = [strips[2]!, strips[5]!, strips[8]!, strips[9]!]
  if (!viewport.touch) {
    await page.mouse.move(a.x, a.y)
    await waitLifted(a.key)
    check((await lifted()) === a.key, `${label}: hovering card ${a.key} lifted ${await lifted()}`)
    results["hover"] = await standsOut(hand.locator(`[data-hand-card="${a.key}"]`), a.key)
    await shot("-lifted")
    await page.mouse.move(b.x, b.y)
    await waitLifted(b.key)
    check((await lifted()) === b.key, `${label}: moving on to card ${b.key} lifted ${await lifted()}`)
    await page.mouse.move(region.x + region.width / 2, Math.max(1, region.y - 140))
    await waitLifted(null)
    check((await lifted()) === null, `${label}: leaving the hand left ${await lifted()} lifted`)
    // A click is the card's under the mouse - the lifted one: its view opens (the mulligan: looking) and gives the focus back to it.
    await page.mouse.move(c.x, c.y)
    await waitLifted(c.key)
    await page.mouse.down()
    await page.mouse.up()
    await view.waitFor()
    await closeCardView(page)
    const focused = await page.evaluate(() => document.activeElement?.closest("[data-hand-card]")?.getAttribute("data-hand-card") ?? null)
    check(focused === c.key, `${label}: the click on card ${c.key} opened the view of ${focused}`)
    // The keyboard's focus lifts the focused card (the arrow keys move it).
    await page.keyboard.press("ArrowRight")
    await page.waitForFunction((key) => document.activeElement?.closest("[data-hand-card]")?.getAttribute("data-hand-card") === key, d.key, { timeout: 2000 }).catch(() => undefined)
    await page.mouse.move(region.x + region.width / 2, Math.max(1, region.y - 140))
    results["focus"] = await standsOut(hand.locator(`[data-hand-card="${d.key}"]`), d.key)
  } else {
    const cdp = await page.context().newCDPSession(page)
    const send = (type: "touchStart" | "touchMove" | "touchEnd", point?: { readonly x: number; readonly y: number }) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: point === undefined ? [] : [{ x: point.x, y: point.y }] })
    const swipe = async (from: { readonly x: number; readonly y: number }, to: { readonly x: number; readonly y: number }) => {
      for (let step = 1; step <= 10; step++) {
        await send("touchMove", { x: from.x + ((to.x - from.x) * step) / 10, y: from.y })
        await page.waitForTimeout(16)
      }
    }
    try {
      // A finger on card a lifts it; swiping to card c lifts c (by the resting places); release after the swipe: nothing.
      await send("touchStart", a)
      await waitLifted(a.key)
      check((await lifted()) === a.key, `${label}: a finger on card ${a.key} lifted ${await lifted()}`)
      await swipe(a, c)
      await waitLifted(c.key)
      check((await lifted()) === c.key, `${label}: swiping to card ${c.key} lifted ${await lifted()}`)
      results["swipe"] = await standsOut(hand.locator(`[data-hand-card="${c.key}"]`), c.key)
      await shot("-lifted")
      await send("touchEnd")
      await page.waitForTimeout(500)
      check((await view.count()) === 0 && (await harnessTaps(page)).length === 0 && (await lifted()) === null, `${label}: releasing after a swipe looked, tapped or kept a card lifted`)
      // A tap without moving: the lifted card's primary activation (the mulligan: its view), its focus given back to it.
      await send("touchStart", b)
      await page.waitForTimeout(60)
      await send("touchEnd")
      await view.waitFor()
      await closeCardView(page)
      const tapped = await page.evaluate(() => document.activeElement?.closest("[data-hand-card]")?.getAttribute("data-hand-card") ?? null)
      check(tapped === b.key, `${label}: tapping card ${b.key} opened the view of ${tapped}`)
      // A long press without a swipe looks at the lifted card.
      await send("touchStart", d)
      await page.waitForTimeout(900)
      await send("touchEnd")
      await view.waitFor()
      await closeCardView(page)
      const pressed = await page.evaluate(() => document.activeElement?.closest("[data-hand-card]")?.getAttribute("data-hand-card") ?? null)
      check(pressed === d.key, `${label}: a long press on card ${d.key} opened the view of ${pressed}`)
      // A swipe, then holding still: nothing.
      await page.waitForTimeout(ARMED_AFTER_MS)
      await send("touchStart", a)
      await swipe(a, b)
      await page.waitForTimeout(900)
      await send("touchEnd")
      await page.waitForTimeout(500)
      check((await view.count()) === 0, `${label}: a swipe held still opened a view`)
    } finally {
      await cdp.detach()
    }
  }
  check((await harnessTaps(page)).length === 0, `${label}: the hand's gestures tapped ${JSON.stringify(await harnessTaps(page))}`)
  return results
}

/**
 * Dragging hand cards onto the battlefield in real Chrome (prompt 46), on the recorded scene "respond" (the AI's spell on
 * the stack, four instants Forge marks playable), with the harness recording taps:
 *  - a playable card pressed where it is its own, moved up out of the hand (a thumb through Chrome's touch input, or the
 *    mouse pressed and moved) and over your battlefield: the battlefields glow (`data-hand-drop`), the card's picture
 *    stands whole inside the window at a full card's size, the card itself stays faint in the hand; let go there, the
 *    harness records exactly one tap - and no card view opens;
 *  - the AI's battlefield and the middle are reachable too (they glow), and a card taken back into the hand, Escape
 *    (mouse) or a second finger (touch) send nothing;
 *  - on the phone (412 × 915) the drag's long tasks with 4× CPU throttling, read on the dev server (the budget is checked
 *    on the production build: readiness `phone --cpu-throttle 4`).
 * A screenshot of the drag over the battlefield at every size.
 */
async function handDrag(page: Page, label: string, viewport: Viewport): Promise<Record<string, unknown>> {
  const playable = page.locator('[data-area="hand"] button[data-slot="game-card"][data-mark="usable"]')
  await playable.first().waitFor()
  const ids = (await playable.evaluateAll((cards) => cards.map((card) => card.getAttribute("data-card") ?? ""))).filter((id) => id !== "")
  check(ids.length >= 3, `${label}: the scene shows ${ids.length} playable hand cards`)
  const centre = async (area: string) => {
    const box = await page.locator(`[data-slot="game-board-area"][data-area="${area}"]`).boundingBox()
    return box === null || box.width < 1 || box.height < 1 ? null : { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  }
  const startOf = async (id: string) => {
    const card = page.locator(`[data-area="hand"] button[data-card="${id}"]`)
    const box = (await card.boundingBox())!
    const own = await cardPoint(card)
    return own === undefined ? { x: box.x + box.width / 2, y: box.y + box.height * 0.6 } : { x: box.x + own.x, y: box.y + own.y }
  }
  const cdp = viewport.touch ? await page.context().newCDPSession(page) : null
  const touchPoints = (points: readonly { readonly x: number; readonly y: number }[]) => points.map((point, id) => ({ x: point.x, y: point.y, id }))
  const pointer = {
    down: async (at: { readonly x: number; readonly y: number }) => {
      if (cdp !== null) await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: touchPoints([at]) })
      else {
        await page.mouse.move(at.x, at.y)
        await page.mouse.down()
      }
    },
    move: async (from: { readonly x: number; readonly y: number }, to: { readonly x: number; readonly y: number }, steps = 10) => {
      for (let step = 1; step <= steps; step++) {
        const at = { x: from.x + ((to.x - from.x) * step) / steps, y: from.y + ((to.y - from.y) * step) / steps }
        if (cdp !== null) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: touchPoints([at]) })
        else await page.mouse.move(at.x, at.y)
        await page.waitForTimeout(16)
      }
    },
    up: async () => {
      if (cdp !== null) await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
      else await page.mouse.up()
    },
  }
  /** Pressed on card `id`, up out of the hand: the point it was lifted to. */
  const lift = async (id: string) => {
    const start = await startOf(id)
    await pointer.down(start)
    await page.waitForTimeout(40)
    const up = { x: start.x, y: start.y - 48 }
    await pointer.move(start, up, 4)
    return { start, up }
  }
  const glow = () => page.evaluate(() => document.querySelector('[data-slot="game-board"]')?.getAttribute("data-hand-drop") ?? null)
  const picture = () =>
    page.evaluate(() => {
      const ghost = document.querySelector<HTMLElement>('[data-slot="table-motion"] .table-hand-drag')
      if (ghost === null) return null
      const box = ghost.getBoundingClientRect()
      return { left: box.left, top: box.top, right: box.right, bottom: box.bottom, width: box.width, height: box.height, named: ghost.querySelector("[data-card], [data-slot], [id], [aria-label]") !== null, hidden: ghost.closest('[aria-hidden="true"]') !== null }
    })
  const results: Record<string, unknown> = {}
  try {
    // 1. Over your battlefield: the glow, the whole picture, the card faint in the hand; let go: one tap.
    const field = (await centre("field"))!
    const throttled = viewport.name === "phone" && viewport.width === 412 && viewport.height === 915
    let perf: CDPSession | null = null
    if (throttled) {
      perf = await page.context().newCDPSession(page)
      await perf.send("Emulation.setCPUThrottlingRate", { rate: 4 })
      await page.evaluate(() => {
        const tasks: number[] = []
        ;(window as unknown as { __openmanaLongTasks: number[] }).__openmanaLongTasks = tasks
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) tasks.push(entry.duration)
        }).observe({ type: "longtask" })
      })
    }
    const first = ids[0]!
    const { up } = await lift(first)
    await pointer.move(up, field)
    const over = await glow()
    const shown = await picture()
    const faint = await page.locator(`[data-hand-card="${first}"]`).getAttribute("data-dragging")
    const fullCard = await page.evaluate(() => {
      const hand = document.querySelector<HTMLElement>(".table-hand")
      return hand === null ? 0 : Number.parseFloat(getComputedStyle(hand).getPropertyValue("--hand-card-w")) || 0
    })
    check(over === "over", `${label}: over your battlefield the board says ${over}`)
    check(
      shown !== null && !shown.named && shown.hidden && shown.left >= -1 && shown.top >= -1 && shown.right <= viewport.width + 1 && shown.bottom <= viewport.height + 1 && shown.width >= Math.max(44, fullCard - 1),
      `${label}: the dragged card's picture ${JSON.stringify({ shown, fullCard })}`,
    )
    check(faint !== null, `${label}: the dragged card is not faint in the hand`)
    await page.screenshot({ path: path.join(reportDir, "screens", `table-${viewport.name}-drag.png`) })
    await pointer.up()
    await page.waitForTimeout(400)
    if (perf !== null) {
      const tasks = await page.evaluate(() => (window as unknown as { __openmanaLongTasks?: number[] }).__openmanaLongTasks ?? [])
      await perf.send("Emulation.setCPUThrottlingRate", { rate: 1 })
      await perf.detach()
      // On the dev server (React's development build) this is a reading, as the motion's and the surface's here; the
      // budget - no long task over 200 ms - is checked on the production build in a real game (readiness
      // `phone --cpu-throttle 4`, whose player drags in some of its turns).
      results["throttle"] = { rate: 4, server: "dev", longTasks: tasks.map(Math.round), longestMs: Math.round(Math.max(0, ...tasks)) }
      log(`    dragging at 4x CPU, 412x915 (dev server): long tasks ${JSON.stringify(tasks.map(Math.round))}`)
    }
    const taps = await harnessTaps(page)
    check(JSON.stringify(taps) === JSON.stringify([Number(first)]), `${label}: dropping card ${first} on the battlefield tapped ${JSON.stringify(taps)}`)
    check((await page.getByRole("dialog").count()) === 0, `${label}: the drop opened a view`)
    await page.waitForFunction(() => document.querySelector('[data-slot="game-board"]')?.hasAttribute("data-hand-drag") === false, undefined, { timeout: 3000 }).catch(() => undefined)
    results["drop"] = { card: first, glow: over, picture: shown, taps }

    // 2. The AI's battlefield and the middle glow too; taken back into the hand, nothing is sent.
    const second = ids[1]!
    const reach: Record<string, string | null> = {}
    const back = await lift(second)
    let at = back.up
    for (const area of ["opponent-field", "center"]) {
      const target = await centre(area)
      if (target === null) {
        reach[area] = "hidden"
        continue
      }
      await pointer.move(at, target)
      at = target
      reach[area] = await glow()
      check(reach[area] === "over", `${label}: over ${area} the board says ${reach[area]}`)
    }
    await pointer.move(at, back.start)
    reach["hand"] = await glow()
    check(reach["hand"] === null, `${label}: back over the hand the board still glows`)
    await pointer.up()
    await page.waitForTimeout(400)
    check((await harnessTaps(page)).length === 1, `${label}: a card taken back into the hand tapped ${JSON.stringify(await harnessTaps(page))}`)
    results["reach"] = reach

    // 3. Escape (mouse) or a second finger (touch) while over the battlefield: nothing is sent.
    const third = ids[2]!
    const cancelled = await lift(third)
    await pointer.move(cancelled.up, field)
    if (cdp !== null) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: touchPoints([field, cancelled.start]) })
      await page.waitForTimeout(60)
    } else await page.keyboard.press("Escape")
    const afterCancel = { glow: await glow(), picture: await picture() }
    await pointer.up()
    await page.waitForTimeout(400)
    check(afterCancel.glow === null && (await harnessTaps(page)).length === 1 && (await page.getByRole("dialog").count()) === 0, `${label}: ${cdp !== null ? "a second finger" : "Escape"} while dragging ${JSON.stringify({ afterCancel, taps: await harnessTaps(page) })}`)
    results["cancel"] = { by: cdp !== null ? "second finger" : "Escape", ...afterCancel }
  } finally {
    await cdp?.detach()
  }
  return results
}

/** A touch at the middle of an element, held (a long press) or moved sideways (a swipe), through Chrome's own touch input. */
async function touch(page: Page, element: Locator, gesture: { readonly holdMs?: number; readonly moveX?: number }): Promise<void> {
  const box = await element.boundingBox()
  if (box === null) throw new Error("the element has no box")
  const cdp = await page.context().newCDPSession(page)
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] })
  if (gesture.moveX !== undefined) {
    for (let step = 1; step <= 10; step++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x + (gesture.moveX * step) / 10, y }] })
      await page.waitForTimeout(16)
    }
  }
  if (gesture.holdMs !== undefined) await page.waitForTimeout(gesture.holdMs)
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
  await cdp.detach()
}

/** The same touch where a local `touch` flag (the viewport's) hides the function: a long press in the start hand. */
const touchHold = touch

/** The card view's arrangement on a screen of this size (prompt 47): the card on top in hoch, beside its boxes in quadrat and breit. */
function cardViewArrangement(width: number, height: number): "stacked" | "beside" {
  return tableLayoutOf(width, height) === "hoch" ? "stacked" : "beside"
}

/** The card view's picture before prompt 47 (a Sheet): 8 rem wide, 11 rem from 640 px. The full screen view is never smaller. */
function cardViewBefore(width: number): number {
  return width >= 640 ? 176 : 128
}

interface Rect { readonly x: number; readonly y: number; readonly width: number; readonly height: number }
const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.width - 0.5 && b.x < a.x + a.width - 0.5 && a.y < b.y + b.height - 0.5 && b.y < a.y + a.height - 0.5
const inside = (a: Rect, width: number, height: number) => a.x >= -0.5 && a.y >= -0.5 && a.x + a.width <= width + 0.5 && a.y + a.height <= height + 0.5

/**
 * The open card view in full screen (prompt 47), measured: the darkening over the whole screen, the card whole and
 * at least as large as the Sheet's picture was, in the card's proportions; the boxes beside it (quadrat, breit) or
 * below it (hoch), readable, never on the card; Forge's button under the card or the boxes, never on the card, on
 * screen; the close button on screen and off the card.
 */
async function cardViewFacts(page: Page, label: string, viewport: { readonly width: number; readonly height: number }, expect: { readonly boxes: readonly string[]; readonly offer: boolean }): Promise<Record<string, unknown>> {
  const view = page.locator('[data-slot="card-view"]')
  await view.waitFor()
  await animationsDone(view)
  await page.waitForFunction(() => {
    const picture = document.querySelector('[data-slot="card-view"] [data-slot="card-picture"]')
    return picture !== null && picture.getAttribute("data-state") !== "loading"
  }, undefined, { timeout: 30_000 }).catch(() => undefined)
  const facts = await page.evaluate(() => {
    const rect = (element: Element | null) => {
      if (element === null) return null
      const r = element.getBoundingClientRect()
      return { x: r.x, y: r.y, width: r.width, height: r.height }
    }
    const stage = document.querySelector<HTMLElement>('[data-slot="card-lightbox-stage"]')
    const picture = document.querySelector('[data-slot="card-lightbox-picture"]')
    const list = document.querySelector<HTMLElement>('[data-slot="card-lightbox-boxes"]')
    return {
      arrangement: stage?.dataset["arrangement"] ?? null,
      stageScroll: stage === null ? null : { top: stage.scrollTop, client: stage.clientHeight, total: stage.scrollHeight },
      overlay: rect(document.querySelector('[data-slot="card-lightbox-overlay"]')),
      picture: rect(picture),
      pictureState: picture?.querySelector('[data-slot="card-picture"]')?.getAttribute("data-state") ?? null,
      source: picture?.querySelector("img")?.currentSrc ?? null,
      aside: rect(document.querySelector('[data-slot="card-lightbox-aside"]')),
      boxes: [...document.querySelectorAll('[data-slot="keyword-box"]')].map((box) => ({
        ...rect(box)!,
        name: box.querySelector('[data-slot="card-title"]')?.textContent ?? "",
        lang: box.getAttribute("lang"),
        font: parseFloat(getComputedStyle(box.querySelector('[data-slot="card-description"]') ?? box).fontSize),
      })),
      listScroll: list === null ? null : { top: list.scrollTop, client: list.clientHeight, total: list.scrollHeight },
      offer: rect(document.querySelector('[data-slot="card-view-offer"] button')),
      close: rect(document.querySelector('[data-slot="card-lightbox-close"]')),
      focused: document.activeElement?.getAttribute("role") ?? null,
    }
  })
  const { width, height } = viewport
  const expected = cardViewArrangement(width, height)
  check(facts.arrangement === expected, `${label}: card view arranged "${facts.arrangement}", expected "${expected}"`)
  check(facts.overlay !== null && facts.overlay.x <= 0.5 && facts.overlay.y <= 0.5 && facts.overlay.width >= width - 0.5 && facts.overlay.height >= height - 0.5, `${label}: the darkening does not cover the whole table ${JSON.stringify(facts.overlay)}`)
  const picture = facts.picture
  check(picture !== null && inside(picture, width, height), `${label}: the card is not whole on screen ${JSON.stringify(picture)}`)
  check(picture !== null && Math.abs(picture.height - (picture.width * 88) / 63) <= 2, `${label}: the card is not in its proportions ${JSON.stringify(picture)}`)
  check(picture !== null && picture.width >= cardViewBefore(width), `${label}: the card ${picture?.width}px wide, smaller than the Sheet's ${cardViewBefore(width)}px`)
  check(facts.pictureState === "loaded" || facts.pictureState === "missing", `${label}: the card's picture ${facts.pictureState}`)
  check(facts.focused === "dialog", `${label}: the card view does not hold the focus itself (${facts.focused})`)
  check(facts.boxes.map((box) => box.name).join("|") === expect.boxes.join("|"), `${label}: keyword boxes ${JSON.stringify(facts.boxes.map((box) => box.name))}, expected ${JSON.stringify(expect.boxes)}`)
  for (const box of facts.boxes) {
    check(box.font >= 12, `${label}: the box "${box.name}" in ${box.font}px`)
    check(box.x >= -0.5 && box.x + box.width <= width + 0.5, `${label}: the box "${box.name}" off the screen's width ${JSON.stringify(box)}`)
    check(picture === null || !overlaps(box, picture), `${label}: the box "${box.name}" lies on the card`)
    if (expected === "beside") check(picture === null || box.x >= picture.x + picture.width - 0.5, `${label}: the box "${box.name}" not beside the card`)
    else check(picture === null || box.y >= picture.y + picture.height - 0.5, `${label}: the box "${box.name}" not below the card`)
  }
  // Beside the card the boxes scroll in their column; below it the view scrolls - either way every box can be reached.
  if (expected === "beside" && facts.boxes.length > 0 && facts.listScroll !== null && facts.listScroll.total <= facts.listScroll.client + 1) {
    for (const box of facts.boxes) check(box.y >= -0.5 && box.y + box.height <= height + 0.5, `${label}: the box "${box.name}" off the screen and its column does not scroll`)
  }
  check(expect.offer === (facts.offer !== null), `${label}: Forge's button ${facts.offer === null ? "missing" : "shown"}`)
  if (facts.offer !== null) {
    check(inside(facts.offer, width, height), `${label}: Forge's button off the screen ${JSON.stringify(facts.offer)}`)
    check(picture === null || !overlaps(facts.offer, picture), `${label}: Forge's button lies on the card`)
    if (expected === "stacked") check(picture === null || facts.offer.y >= picture.y + picture.height - 0.5, `${label}: Forge's button not under the card`)
  }
  check(facts.close !== null && inside(facts.close, width, height) && (picture === null || !overlaps(facts.close, picture)), `${label}: the close button ${JSON.stringify(facts.close)}`)
  return { arrangement: facts.arrangement, card: picture === null ? null : { width: Math.round(picture.width), height: Math.round(picture.height), before: cardViewBefore(width) }, source: facts.source, boxes: facts.boxes.map((box) => box.name), offer: facts.offer !== null }
}

/** Waits until no dialog is open (the card view closed). */
async function viewClosed(page: Page): Promise<boolean> {
  return page.waitForFunction(() => document.querySelector('[role="dialog"]') === null, undefined, { timeout: 5000 }).then(() => true, () => false)
}

/**
 * The card view in full screen in real Chrome (prompt 47), on recorded scenes with Forge's real keywords:
 *  - respond: Geborstener Blitz (Forge: Kicker {4}) opened by a long press (touch) or a right click (mouse) - one box
 *    "Bonus {4}" and Forge's button; its picture, axe; the button pressed right after the view appeared taps nothing
 *    (the double tap's guard), pressed later it plays the card (exactly one tap) and closes the view;
 *  - respond: Schock (no keyword) - no boxes; closed with Escape;
 *  - a card with several keywords (built: Forge's real keyword forms on a creature card, presentation=keywords),
 *    one of them a form OpenMana says only in general (Forge's words beside it, marked English) - measured, axe;
 *    a press on the darkened table right after it opened does not close it, a later one does;
 *  - the close button (X) closes and the focus returns to the card.
 * Each layout: whole card, at least as large as before, boxes beside or below, never on the card (cardViewFacts).
 */
async function cardViewer(open: (scene: string, query?: string) => Promise<Page>, label: string, viewport: Viewport): Promise<Record<string, unknown>> {
  const results: Record<string, unknown> = {}
  const shot = async (page: Page, name: string) => page.screenshot({ path: path.join(reportDir, "screens", `card-view-${viewport.name}-${name}.png`) })

  // A real card with Forge's keyword and Forge's offer: looked at by a long press or a right click.
  let page = await open("respond")
  const blast = page.locator('button[data-card="26"]')
  const position = await cardPoint(blast)
  if (viewport.touch) await touch(page, blast, { holdMs: 900 })
  else await blast.click({ button: "right", ...(position === undefined ? {} : { position }) })
  results["keyword"] = await cardViewFacts(page, `${label}: Geborstener Blitz`, viewport, { boxes: ["Bonus {4}"], offer: true })
  results["keywordAxe"] = await accessibility(page, `${label}: card view with a keyword`)
  await shot(page, "keyword")
  check((await harnessTaps(page)).length === 0, `${label}: looking at Geborstener Blitz tapped it`)
  // The offer: armed - pressed right after the view appeared it taps nothing, later exactly once, and the view closes.
  await page.keyboard.press("Escape")
  check(await viewClosed(page), `${label}: Escape did not close the card view`)
  await page.evaluate(async () => {
    document.querySelector<HTMLButtonElement>('button[data-card="26"]')!.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }))
    await new Promise((resolve) => requestAnimationFrame(resolve))
    ;[...document.querySelectorAll<HTMLButtonElement>('[data-slot="card-view-offer"] button')].find((button) => button.textContent === "Einen Zauberspruch sprechen")!.click()
  })
  check((await harnessTaps(page)).length === 0, `${label}: the card view's button tapped right after it appeared`)
  await page.waitForTimeout(ARMED_AFTER_MS)
  const offer = page.locator('[data-slot="card-view-offer"]').getByRole("button", { name: "Einen Zauberspruch sprechen", exact: true })
  if (viewport.touch) await offer.tap()
  else await offer.click()
  check(await viewClosed(page), `${label}: the card view stayed open after Forge's button`)
  const played = await harnessTaps(page)
  check(played.join() === "26", `${label}: Forge's button tapped ${JSON.stringify(played)}`)
  results["played"] = played
  await page.close()

  // A card without keywords: no boxes, no line about them; Escape closes.
  page = await open("respond")
  const shock = page.locator('button[data-card="29"]')
  const shockAt = await cardPoint(shock)
  if (viewport.touch) await touch(page, shock, { holdMs: 900 })
  else await shock.click({ button: "right", ...(shockAt === undefined ? {} : { position: shockAt }) })
  results["plain"] = await cardViewFacts(page, `${label}: Schock`, viewport, { boxes: [], offer: true })
  check(!((await page.locator('[data-slot="card-view"]').textContent()) ?? "").includes("Schlüsselw"), `${label}: a card without keywords speaks of keywords`)
  await shot(page, "plain")
  await page.keyboard.press("Escape")
  check(await viewClosed(page), `${label}: Escape did not close the card view`)
  check((await harnessTaps(page)).length === 0, `${label}: looking at Schock tapped it`)
  await page.close()

  // Several keywords (built from Forge's real keyword forms): measured; the darkening closes it, not the double tap's second press.
  page = await open("respond", "&presentation=keywords")
  // Keep the real browser watcher so its platform close-request path can be exercised, without a stand-in.
  await page.evaluate(() => {
    type Watcher = { requestClose(): void }
    const browser = globalThis as typeof globalThis & { CloseWatcher?: new () => Watcher; cardViewWatcher?: Watcher | null }
    const NativeWatcher = browser.CloseWatcher
    if (NativeWatcher !== undefined) browser.CloseWatcher = class extends NativeWatcher {
      constructor() { super(); browser.cardViewWatcher = this }
    }
  })
  const angel = page.locator('button[data-card="26"]')
  const angelAt = await cardPoint(angel)
  if (viewport.touch) await touch(page, angel, { holdMs: 900 })
  else await angel.click({ button: "right", ...(angelAt === undefined ? {} : { position: angelAt }) })
  results["keywords"] = await cardViewFacts(page, `${label}: several keywords (built)`, viewport, { boxes: ["Fliegend", "Wachsamkeit", "Schutz vor Rot", "Abwehr"], offer: true })
  results["keywordsAxe"] = await accessibility(page, `${label}: card view with several keywords (built)`)
  const english = await page.locator('[data-slot="keyword-box"] [lang="en"]').allTextContents()
  check(english.join("|") === "Ward—Pay 2 life.", `${label}: Forge's own words beside the general explanation ${JSON.stringify(english)}`)
  await shot(page, "keywords")
  // A free point of the darkening: left of the card, half way down (the stage keeps 16 px there).
  const free = { x: 6, y: Math.round(viewport.height / 2) }
  await page.keyboard.press("Escape")
  await viewClosed(page)
  await page.evaluate(() => document.querySelector<HTMLButtonElement>('button[data-card="26"]')!.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true })))
  await page.locator('[data-slot="card-view"]').waitFor()
  if (viewport.touch) await page.touchscreen.tap(free.x, free.y)
  else await page.mouse.click(free.x, free.y)
  check((await page.getByRole("dialog").count()) === 1, `${label}: the double tap's second press on the darkening closed the view`)
  await page.waitForTimeout(ARMED_AFTER_MS)
  if (viewport.touch) await page.touchscreen.tap(free.x, free.y)
  else await page.mouse.click(free.x, free.y)
  check(await viewClosed(page), `${label}: a press on the darkened table did not close the card view`)
  // The close button, and the focus back on the card.
  await page.evaluate(() => document.querySelector<HTMLButtonElement>('button[data-card="26"]')!.focus())
  await page.keyboard.press("Enter")
  await page.locator('[data-slot="card-view"]').waitFor()
  const close = page.locator('[data-slot="card-lightbox-close"]')
  const closeHeight = await layoutHeight(close)
  if (viewport.touch) check(closeHeight >= 44, `${label}: the close button ${closeHeight}px high`)
  if (viewport.touch) await close.tap()
  else await close.click()
  check(await viewClosed(page), `${label}: the close button did not close the card view`)
  await page.waitForFunction(() => document.activeElement?.getAttribute("data-card") === "26", undefined, { timeout: 2000 }).catch(() => undefined)
  check((await page.evaluate(() => document.activeElement?.getAttribute("data-card"))) === "26", `${label}: the focus did not return to the card`)
  check((await harnessTaps(page)).length === 0, `${label}: looking at the built card tapped it`)
  await page.evaluate(() => { (globalThis as typeof globalThis & { cardViewWatcher?: unknown }).cardViewWatcher = null })
  await page.keyboard.press("Enter")
  await page.locator('[data-slot="card-view"]').waitFor()
  await page.waitForFunction(() => (globalThis as typeof globalThis & { cardViewWatcher?: unknown }).cardViewWatcher != null)
  await page.evaluate(() => { (globalThis as typeof globalThis & { cardViewWatcher?: { requestClose(): void } }).cardViewWatcher!.requestClose() })
  check(await viewClosed(page), `${label}: the real CloseWatcher's close request did not close the card view`)
  check((await harnessTaps(page)).length === 0, `${label}: the platform close request tapped a card`)
  results["closing"] = { escape: true, darkening: true, closeButton: true, closeHeight, closeWatcher: "real Chrome CloseWatcher.requestClose(); physical back gesture not emulated" }
  await page.close()
  return results
}

async function closeCardView(page: Page): Promise<void> {
  await page.keyboard.press("Escape")
  await page.waitForFunction(() => document.querySelector('[role="dialog"]') === null)
}

/** Prompt 23: actual help Sheet, scroll/footer, focus and no accepted game input. */
async function helpInteractions(page: Page, label: string, viewport: Viewport, live = false): Promise<Record<string, unknown>> {
  const beforeQuestion = await page.locator('[data-slot="game-decision"]').getAttribute("data-question")
  // The recording writes in batches (every 100 ms) and Forge's first messages of a game (settings.applied since protocol
  // 10) may still be on their way: the live game's recording is read once it stands still - three equal reads 300 ms apart.
  const quietLog = async () => {
    let last = JSON.stringify((await dumpDatabase(page))["matchLog"])
    for (let same = 0, round = 0; same < 2 && round < 40; round++) {
      await page.waitForTimeout(300)
      const now = JSON.stringify((await dumpDatabase(page))["matchLog"])
      same = now === last ? same + 1 : 0
      last = now
    }
    return JSON.parse(last) as unknown[] | undefined
  }
  const before = live ? await quietLog() : null
  const trigger = page.getByRole("button", { name: "Hilfe am Spieltisch", exact: true })
  await trigger.click()
  const sheet = page.getByRole("dialog", { name: "Hilfe am Spieltisch", exact: true })
  await sheet.waitFor()
  check(await sheet.getByText("Aktuelle Entscheidung", { exact: true }).count() === 1, `${label}: contextual decision missing`)
  const region = sheet.getByRole("region", { name: "Spielhilfe" })
  const text = await region.textContent()
  for (const term of ["Priorität", "Stapel", "Ziel und Quelle", "Getappt", "Einsatzverzögerung", "Mulligan", "Mana und Kosten"]) check(await sheet.getByText(term, { exact: true }).count() === 1, `${label}: missing terminology ${term}`)
  const axe = await accessibility(page, `${label}: help`)
  await page.screenshot({ path: path.join(reportDir, "screens", `help-context-${label.replace(/[^a-zA-Z0-9_-]/g, "_")}.png`) })
  const close = sheet.getByRole("button", { name: "Schließen", exact: true })
  const box = await close.boundingBox()
  check(box !== null && box.y >= 0 && box.y + box.height <= viewport.height + 1, `${label}: help footer outside screen`)
  await region.evaluate((node) => { node.scrollTop = node.scrollHeight })
  const scroll = await region.evaluate((node) => ({ top: node.scrollTop, height: node.clientHeight, total: node.scrollHeight }))
  check(scroll.total <= scroll.height || scroll.top > 0, `${label}: help cannot scroll`)
  await page.screenshot({ path: path.join(reportDir, "screens", `help-${label.replace(/[^a-zA-Z0-9_-]/g, "_")}.png`) })
  await close.click()
  await sheet.waitFor({ state: "hidden" })
  check(await trigger.evaluate((node) => document.activeElement === node), `${label}: help focus not restored`)
  check(await page.locator('[data-slot="game-decision"]').getAttribute("data-question") === beforeQuestion, `${label}: help changed the pending question`)
  const touchTarget = await layoutHeight(trigger)
  if (viewport.touch) check(touchTarget >= 44, `${label}: help trigger only ${touchTarget}px`)
  let noInput: boolean
  let added: unknown[] = []
  if (live) {
    const after = await quietLog()
    noInput = JSON.stringify(before) === JSON.stringify(after)
    if (!noInput) added = (after ?? []).slice((before ?? []).length).map((entry) => { const { from, message } = entry as { from: string; message: { type: string } }; return `${from}:${message.type}` })
  } else {
    noInput = await page.evaluate(() => {
      const recorder = window as unknown as { __openmanaTaps?: unknown[]; __openmanaAnswers?: unknown[]; __openmanaPlayerTaps?: unknown[]; __openmanaMana?: unknown[] }
      return [recorder.__openmanaTaps, recorder.__openmanaAnswers, recorder.__openmanaPlayerTaps, recorder.__openmanaMana].every((values) => values === undefined || values.length === 0)
    })
  }
  check(noInput, `${label}: help sent game input ${JSON.stringify(added)}`)
  return { context: text, beforeQuestion, noInput, live, axe, scroll, touchTarget, footer: box }
}

/** Real recorded Forge logs, checked byte-for-byte, with current source inspection. */
async function historyInteractions(parent: Page, base: string, viewport: Viewport): Promise<Record<string, unknown>> {
  const page = await parent.context().newPage()
  const pageLog = watch(page)
  try {
    const label = `history (${viewport.name})`
    await page.goto(new URL("/scripts/e2e/table-harness.html?scene=main-phase", base).href, { waitUntil: "domcontentloaded" })
    await page.locator('[data-harness="table"]').waitFor({ timeout: 300_000 })
    const trigger = page.getByRole("button", { name: "Spielverlauf ansehen" })
    await trigger.click()
    const sheet = page.getByRole("dialog", { name: "Spielverlauf", exact: true })
    await sheet.waitFor()
    const recording = JSON.parse(fs.readFileSync(path.join(root, "src/test/fixtures/table-scenes.json"), "utf8")) as { scenes: { name: string; history: { text: string | null; actor?: string; kind: string; card?: number }[] }[] }
    const expected = recording.scenes.find((scene) => scene.name === "main-phase")!.history
    check(expected.length > 20, `${label}: a real long log was not recorded`)
    const rows = sheet.locator("[data-history-entry]")
    const texts = await rows.locator('[data-slot="item-description"]').allTextContents()
    check(JSON.stringify(texts) === JSON.stringify(expected.map((entry) => entry.text === null || entry.text.trim() === "" ? "Forge liefert für diesen Eintrag keinen Text." : entry.text)), `${label}: the full chronological Forge texts differ`)
    const titleTexts = await rows.locator('[data-slot="item-title"]').allTextContents()
    check(titleTexts.every((text, i) => text.startsWith(expected[i]!.actor === "me" ? "Du" : expected[i]!.actor === "opponent" ? "Forge-KI" : "Nicht zugeordnet")), `${label}: actors differ from structured log data`)
    const axe = await accessibility(page, label)
    const jump = sheet.getByRole("button", { name: "Neueste Einträge" })
    await jump.click()
    const close = sheet.getByRole("button", { name: "Schließen", exact: true })
    const box = await close.boundingBox()
    check(box !== null && box.y >= 0 && box.y + box.height <= viewport.height + 1, `${label}: close button outside the screen`)
    const scroll = await sheet.locator("[data-history-scroll]").evaluate((node) => ({ top: node.scrollTop, height: node.clientHeight, total: node.scrollHeight }))
    check(scroll.top > 0 && scroll.total > scroll.height, `${label}: the long log did not scroll to latest entries`)
    await page.screenshot({ path: path.join(reportDir, "screens", `history-${viewport.name}.png`) })
    const source = sheet.locator("[data-history-card]").first()
    check(await source.count() === 1, `${label}: no resolvable source card`)
    const sourceName = await source.textContent()
    await source.click()
    const card = page.getByRole("dialog").last()
    await card.waitFor()
    check(await card.getByRole("button", { name: /Spiele|Aktiviere/ }).count() === 0, `${label}: history inspection offers game input`)
    const cardAxe = await accessibility(page, `${label}: source card`)
    await card.getByRole("button", { name: "Schließen", exact: true }).click()
    await sheet.waitFor()
    check(await source.evaluate((node) => node === document.activeElement), `${label}: source focus not restored`)
    const inputs = await page.evaluate(() => { const recorder = window as unknown as { __openmanaTaps?: unknown[]; __openmanaAnswers?: unknown[]; __openmanaPlayerTaps?: unknown[]; __openmanaMana?: unknown[] }; return { taps: recorder.__openmanaTaps ?? [], answers: recorder.__openmanaAnswers ?? [], players: recorder.__openmanaPlayerTaps ?? [], mana: recorder.__openmanaMana ?? [] } })
    check(Object.values(inputs).every((values) => values.length === 0), `${label}: history inspection sent input ${JSON.stringify(inputs)}`)
    await close.click()
    await sheet.waitFor({ state: "hidden" })
    check(await trigger.evaluate((node) => node === document.activeElement), `${label}: trigger focus not restored`)
    const touchTarget = await layoutHeight(trigger)
    if (viewport.touch) check(touchTarget >= 44, `${label}: history trigger is only ${touchTarget}px high`)
    return { entries: expected.length, rawTextsEqual: true, sourceName, scroll, axe, cardAxe, inputs, touchTarget }
  } finally {
    for (const error of pageLog.errors) check(false, `history (${viewport.name}): ${error}`)
    await page.close()
  }
}

/**
 * Operating the cards in real Chrome (prompt 14), on recorded scenes in the
 * real table, with the harness recording what would be tapped:
 *  - priority (main-phase): the playable land opens its card view (no tap),
 *    on the side the screen's orientation gives it; a press on the view's
 *    button right after it appeared (a double tap's second touch) taps
 *    nothing, a later one taps the land; a double click on a card opens its
 *    view and keeps it open, tapping nothing;
 *  - blocking (defend): a click taps the blocker at once - a double click
 *    once -, a right click or a long press looks instead;
 *  - a full row on a phone (commander-late): a swipe scrolls it and neither
 *    looks nor taps;
 *  - the keyboard (desktop): arrow keys, End and Home within the hand, Enter
 *    looks, Escape returns to the card.
 */
async function tableInteractions(parent: Page, base: string, viewport: Viewport): Promise<Record<string, unknown>> {
  let page = await parent.context().newPage()
  let sceneLog: PageLog | null = null
  const sceneErrors = () => { for (const error of sceneLog?.errors ?? []) check(false, `game table (${viewport.name}): ${error}`) }
  const scene = async (name: string, query = "") => {
    sceneErrors()
    await page.close()
    page = await parent.context().newPage()
    sceneLog = watch(page)
    await openScene(page, base, name, query)
  }
  try {
    const label = `game table (${viewport.name})`
    const results: Record<string, unknown> = {}
    // The card view in full screen follows the table layout (prompt 47): the card on top in hoch, beside its boxes in quadrat and breit.
    const arrangement = cardViewArrangement(viewport.width, viewport.height)

    // Priority: look first, the view's button taps - armed.
    await scene("main-phase")
    const land = page.locator('button[data-card="25"]')
    if (viewport.touch) await land.tap()
    else await land.click()
    const view = page.getByRole("dialog", { name: "Gebirge" })
    await view.waitFor()
    const side = await page.locator('[data-slot="card-lightbox-stage"]').getAttribute("data-arrangement")
    check(side === arrangement, `${label}: the card view arranged "${side}", expected "${arrangement}"`)
    check((await harnessTaps(page)).length === 0, `${label}: looking at the land tapped it`)
    await animationsDone(view)
    results["viewAxe"] = await accessibility(page, `${label}: card view`)
    await page.screenshot({ path: path.join(reportDir, "screens", `table-${viewport.name}-card-view.png`) })
    const tapHeight = await layoutHeight(view.getByRole("button", { name: "Spiele ein Land" }))
    if (viewport.touch) check(tapHeight >= 44, `${label}: the card view's tap button ${tapHeight}px high`)
    await closeCardView(page)
    // A double tap's second touch lands on the button that just appeared: it must not tap.
    await page.evaluate(async () => {
      document.querySelector<HTMLButtonElement>('button[data-card="25"]')!.click()
      await new Promise((resolve) => requestAnimationFrame(resolve))
      ;[...document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')].find((button) => button.textContent === "Spiele ein Land")!.click()
    })
    check((await harnessTaps(page)).length === 0, `${label}: the view's button tapped right after it appeared`)
    await page.waitForTimeout(600)
    await view.getByRole("button", { name: "Spiele ein Land" }).click()
    await page.waitForFunction(() => document.querySelector('[role="dialog"]') === null)
    const armedTaps = await harnessTaps(page)
    check(armedTaps.join() === "25", `${label}: the armed button tapped ${JSON.stringify(armedTaps)}`)
    if (!viewport.touch) {
      await land.dblclick()
      await view.waitFor()
      await page.waitForTimeout(300)
      check(await view.isVisible(), `${label}: a double click on a card closed its view again`)
      check((await harnessTaps(page)).join() === "25", `${label}: a double click on a card tapped it`)
      await closeCardView(page)
    }
    results["priority"] = { side, tapHeight, taps: armedTaps }

    // A fold/rotation with an open viewer keeps the current ID and focus,
    // and only arranges the view anew. Inspection never becomes a card tap.
    await scene("main-phase")
    await page.locator('button[data-card="25"]').click()
    await page.getByRole("dialog", { name: "Gebirge" }).waitFor()
    const resized: unknown[] = []
    // The foldable closed and opened (prompt 38: bottom in hoch, right in quadrat), then turned, then back.
    for (const size of [FOLD_VIEWPORTS[0]!, FOLD_VIEWPORTS[1]!, RESPONSIVE_VIEWPORTS[4]!, viewport]) {
      await page.setViewportSize({ width: size.width, height: size.height })
      await page.waitForTimeout(100)
      const sheet = page.getByRole("dialog", { name: "Gebirge" })
      await animationsDone(sheet)
      const side = await sheet.locator('[data-slot="card-lightbox-stage"]').getAttribute("data-arrangement")
      check(side === cardViewArrangement(size.width, size.height), `${label}: resized card view arranged "${side}"`)
      const card = await sheet.locator('[data-slot="card-lightbox-picture"]').boundingBox()
      check(card !== null && inside(card, size.width, size.height) && card.width >= cardViewBefore(size.width), `${label}: resized card view's card ${JSON.stringify(card)}`)
      check(await sheet.evaluate((node) => node.contains(document.activeElement)), `${label}: resized viewer lost focus`)
      const close = sheet.getByRole("button", { name: "Schließen", exact: true })
      const box = await close.boundingBox()
      check(box !== null && box.y >= 0 && box.y + box.height <= size.height + 1, `${label}: resized viewer footer outside viewport`)
      check((await harnessTaps(page)).length === 0 && (await harnessAnswers(page)).length === 0, `${label}: viewer resize sent game input`)
      resized.push({ size: size.name, side, footer: box })
    }
    await closeCardView(page)
    check(await page.locator('button[data-card="25"]').evaluate((node) => document.activeElement === node), `${label}: resized viewer did not restore card focus`)
    results["viewerResize"] = resized

    // The stack (prompt 16): a card on it opens the card view - where it is, how far from the top -, to look at, never to tap.
    await scene("respond-own")
    const lower = page.locator("[data-stack-item]").nth(1).locator("button[data-stack-card]")
    const lowerName = ((await lower.getAttribute("aria-label")) ?? "").replace(/ ansehen$/, "")
    if (viewport.touch) await lower.tap()
    else await lower.click()
    const stackView = page.getByRole("dialog", { name: lowerName })
    await stackView.waitFor()
    const onStack = ((await stackView.getByRole("region", { name: "Auf dem Stapel" }).textContent()) ?? "").trim()
    check(onStack.startsWith("Auf dem Stapel: Zauberspruch von der Forge-KI – 1 Eintrag liegt darüber."), `${label}: the stack card's view says "${onStack}"`)
    const stackButtons = await stackView.getByRole("button").allTextContents()
    check(stackButtons.join() === "Schließen", `${label}: the view of a card on the stack offers ${JSON.stringify(stackButtons)}`)
    await animationsDone(stackView)
    results["stackViewAxe"] = await accessibility(page, `${label}: card view of a card on the stack`)
    await closeCardView(page)
    check((await harnessTaps(page)).length === 0 && (await harnessAnswers(page)).length === 0, `${label}: looking at a card on the stack sent something`)
    const stackCard = await layoutHeight(lower)
    results["stack"] = { card: lowerName, view: onStack, height: stackCard }

    // The card view in full screen (prompt 47): real keywords, Forge's button, several keywords (built), every way to close.
    results["viewer"] = await cardViewer(async (name, query = "") => {
      sceneErrors()
      sceneLog = null
      const viewerPage = await parent.context().newPage()
      sceneLog = watch(viewerPage)
      await openScene(viewerPage, base, name, query)
      return viewerPage
    }, `${label}, card view`, viewport)

    // Blocking: a tap acts at once (a double one once); a right click or long press looks.
    await scene("defend")
    const blocker = page.locator('button[data-card="58"]')
    if (viewport.touch) await blocker.tap()
    else await blocker.click()
    await page.waitForTimeout(100)
    check((await harnessTaps(page)).join() === "58" && (await page.getByRole("dialog").count()) === 0, `${label}: a tap on the blocker ${JSON.stringify(await harnessTaps(page))}`)
    await page.waitForTimeout(600)
    if (!viewport.touch) {
      await blocker.dblclick()
      await page.waitForTimeout(100)
      check((await harnessTaps(page)).join() === "58,58", `${label}: a double click on the blocker ${JSON.stringify(await harnessTaps(page))}`)
      await blocker.click({ button: "right" })
    } else {
      await touch(page, blocker, { holdMs: 900 })
    }
    await page.getByRole("dialog").waitFor()
    const blockTaps = await harnessTaps(page)
    check(blockTaps.length === (viewport.touch ? 1 : 2), `${label}: looking at the blocker (${viewport.touch ? "long press" : "right click"}) tapped it ${JSON.stringify(blockTaps)}`)
    await closeCardView(page)
    results["block"] = { taps: blockTaps }

    // A swipe along a full row (a phone with fourteen attackers): the row scrolls, nothing is looked at or tapped.
    if (viewport.touch && viewport.width < 768) {
      await scene("commander-late")
      const row = page.getByRole("toolbar", { name: /^Kreaturen von dir|^Bleibende Karten von dir/ })
      const before = await row.evaluate((element) => element.scrollLeft)
      await touch(page, row.locator('button[data-slot="game-card"]').nth(1), { moveX: -160 })
      await page.waitForTimeout(400)
      const after = await row.evaluate((element) => element.scrollLeft)
      check(after > before, `${label}: the swipe did not scroll the row (${before} → ${after})`)
      check((await page.getByRole("dialog").count()) === 0 && (await harnessTaps(page)).length === 0, `${label}: the swipe looked or tapped`)
      results["swipe"] = { before, after }
    }

    // The keyboard: one stop per row, the arrow keys inside it, Enter looks, Escape returns.
    if (!viewport.touch) {
      await scene("opening")
      const hand = page.getByRole("toolbar", { name: "Deine Hand: 7 Karten" })
      const cards = hand.getByRole("button")
      await cards.first().focus()
      const focusedCard = () => page.evaluate(() => document.activeElement?.getAttribute("data-card") ?? null)
      const ids = await cards.evaluateAll((buttons) => buttons.map((button) => button.getAttribute("data-card")))
      // Radix moves the focus a tick after the key: wait for the card expected, then read where it is.
      const press = async (key: string, expected: string | null | undefined) => {
        await page.keyboard.press(key)
        await page.waitForFunction((id) => document.activeElement?.getAttribute("data-card") === id, expected ?? null, { timeout: 2000 }).catch(() => undefined)
        return focusedCard()
      }
      const second = await press("ArrowRight", ids[1])
      const last = await press("End", ids[6])
      const first = await press("Home", ids[0])
      check(second === ids[1] && last === ids[6] && first === ids[0], `${label}: arrow keys in the hand ${JSON.stringify({ second, last, first, ids })}`)
      await page.keyboard.press("Enter")
      await page.getByRole("dialog").waitFor()
      const inView = await page.evaluate(() => document.activeElement?.getAttribute("role"))
      await closeCardView(page)
      await page.waitForFunction((id) => document.activeElement?.getAttribute("data-card") === id, ids[0] ?? null, { timeout: 2000 }).catch(() => undefined)
      const back = await focusedCard()
      check(inView === "dialog" && back === ids[0], `${label}: Enter looks (${inView}), Escape returns (${back})`)
      await page.keyboard.press("Tab")
      const next = await page.evaluate(() => document.activeElement?.closest('[data-slot="game-card-row"]')?.getAttribute("aria-label") ?? document.activeElement?.tagName ?? null)
      check(next !== "Deine Hand: 7 Karten", `${label}: Tab stayed in the hand (${next})`)
      check((await harnessTaps(page)).length === 0, `${label}: the keyboard tapped a card`)
      results["keyboard"] = { second, last, first, inView, back, afterTab: next }
    }

    // The fanned hand (prompt 42): lifting by mouse, thumb and keyboard; a tap is the lifted card's, a swipe nothing, a long press looks.
    await scene("opening", `&hand=${FAN_CARDS}`)
    results["hand"] = { facts: await handFacts(page, `${label}, hand of ${FAN_CARDS}`), gestures: await handGestures(page, `${label}, hand of ${FAN_CARDS}`, viewport) }
    // Dragging hand cards onto the battlefield (prompt 46).
    await scene("respond")
    results["drag"] = await handDrag(page, `${label}, dragging`, viewport)
    return results
  } finally {
    sceneErrors()
    await page.close()
  }
}

/** The answers the harness's table gave so far (window.__openmanaAnswers: question id and answer). */
function harnessAnswers(page: Page): Promise<[number, Record<string, unknown>][]> {
  return page.evaluate(() => (window as unknown as { __openmanaAnswers?: [number, Record<string, unknown>][] }).__openmanaAnswers ?? [])
}

/**
 * Forge's decision on the table (prompt 15): its answer buttons lie in the
 * window (they stick to the bottom of the region while a list scrolls above
 * them), every button of the decision is touch-sized on a touch screen,
 * nothing leaves the region sideways.
 */
async function decisionFits(page: Page, label: string, viewport: Viewport): Promise<Record<string, unknown> | null> {
  const info = await page.evaluate(() => {
    const region = document.querySelector<HTMLElement>('[data-area="decision"]')
    if (region === null) return null
    const box = (element: Element | null | undefined) => {
      if (!element) return null
      const rect = element.getBoundingClientRect()
      return { top: Math.round(rect.top), bottom: Math.round(rect.bottom), left: Math.round(rect.left), right: Math.round(rect.right) }
    }
    const buttons = [...region.querySelectorAll<HTMLElement>('button[data-slot="button"], [role="radio"], [role="checkbox"]')]
    // A radio or checkbox is operated through its whole choice card (its label).
    const target = (element: HTMLElement) => (element.getAttribute("role") === "radio" || element.getAttribute("role") === "checkbox" ? (element.closest("label") ?? element) : element)
    return {
      board: document.querySelector('[data-slot="game-board"]')?.getAttribute("data-decision") ?? null,
      region: box(region),
      scroll: { width: region.scrollWidth, clientWidth: region.clientWidth, height: region.scrollHeight, clientHeight: region.clientHeight },
      actions: box(region.querySelector('[data-slot="game-decision-actions"]')),
      smallest: buttons.length === 0 ? null : Math.min(...buttons.map((element) => target(element).offsetHeight)),
      smallestWidth: buttons.length === 0 ? null : Math.min(...buttons.map((element) => target(element).offsetWidth)),
      window: { width: window.innerWidth, height: window.innerHeight },
    }
  })
  if (info === null) return null
  if (info.actions !== null) check(info.actions.top >= 0 && info.actions.bottom <= info.window.height + 1, `${label}: the decision's buttons outside the window ${JSON.stringify(info.actions)}`)
  check(info.scroll.width <= info.scroll.clientWidth + 1, `${label}: the decision is wider than its region ${JSON.stringify(info.scroll)}`)
  if (viewport.touch && info.smallest !== null) check(info.smallest >= 44, `${label}: a control of the decision ${info.smallest}px high`)
  if (viewport.touch && info.smallestWidth !== null) check(info.smallestWidth >= 44, `${label}: a control of the decision ${info.smallestWidth}px wide`)
  return info
}

/**
 * Answering every kind of Forge's questions in real Chrome (prompt 15), on
 * the recorded scenes and the built ones, with the harness recording each
 * answer: the controls a player uses (Forge's buttons, radios, checkboxes,
 * arrows, plus/minus, a number typed, a card of a selection), each press
 * after the buttons armed; the answer must be exactly the protocol's.
 */
async function decisionInteractions(page: Page, base: string, viewport: Viewport): Promise<Record<string, unknown>> {
  const label = `game decisions (${viewport.name})`
  let decision = page.getByRole("region", { name: "Entscheidung" })
  const activate = async (locator: Locator) => {
    if (viewport.touch) await locator.tap()
    else await locator.click()
  }
  const armed = async (locator: Locator) => {
    await page.waitForTimeout(ARMED_AFTER_MS)
    await activate(locator)
  }
  const results: Record<string, unknown> = {}
  const expectLast = async (name: string, expected: Record<string, unknown>) => {
    await page.waitForFunction((count) => ((window as unknown as { __openmanaAnswers?: unknown[] }).__openmanaAnswers ?? []).length >= count, 1, { timeout: 5000 }).catch(() => undefined)
    const answers = await harnessAnswers(page)
    const body = answers.at(-1)?.[1] ?? null
    check(answers.length === 1 && JSON.stringify(body) === JSON.stringify(expected), `${label}: ${name} answered ${JSON.stringify(answers)}, expected ${JSON.stringify(expected)}`)
    results[name] = body
  }
  const context = page.context()
  let sceneLog: PageLog | null = null
  const sceneErrors = () => { for (const error of sceneLog?.errors ?? []) check(false, `${label}: ${error}`) }
  const scene = async (name: string, built?: string) => {
    // Like the layout scenes, each decision uses a fresh page. Repeated Vite
    // module loads in one renderer can fail with ERR_INSUFFICIENT_RESOURCES.
    sceneErrors()
    await page.close()
    page = await context.newPage()
    sceneLog = watch(page)
    decision = page.getByRole("region", { name: "Entscheidung" })
    await openScene(page, base, name, built ? `&built=${built}` : "")
  }
  const button = (name: string) => decision.getByRole("button", { name, exact: true })

  try {
    await scene("opening")
    await armed(button("Behalten"))
    await expectLast("mulligan", { kind: "buttons", button: 1 })

    await scene("play-draw")
    await armed(button("Draw"))
    await expectLast("play or draw", { kind: "buttons", button: 2 })

    await scene("target")
    await armed(button("Abbrechen"))
    await expectLast("target: cancel", { kind: "buttons", button: 2 })

    await scene("choose-mode")
    await activate(decision.getByRole("radio").nth(1))
    await armed(button("Bestätigen"))
    await expectLast("mode", { kind: "choose", choices: [2] })

    await scene("scry")
    await activate(button("Nach unten (Goblin-Brandstifter)"))
    await armed(button("Bestätigen"))
    await expectLast("scry", { kind: "arrange", top: [2], bottom: [1] })

    await scene("ability")
    await activate(decision.getByRole("radio").nth(1))
    await armed(button("Bestätigen"))
    await expectLast("ability", { kind: "options", option: 2 })

    await scene("damage")
    await activate(button("Bei Canyon Minotaur einen mehr"))
    await activate(button("Bei Raging Goblin einen mehr"))
    await armed(button("Bestätigen"))
    await expectLast("combat damage", { kind: "distribute", amounts: [1, 1] })

    await scene("main-phase", "confirm")
    await armed(button("Nein"))
    await expectLast("confirm (built)", { kind: "confirm", yes: false })

    await scene("main-phase", "input")
    const field = decision.getByRole("textbox", { name: "Deine Zahl" })
    await field.fill("3")
    await page.waitForTimeout(ARMED_AFTER_MS)
    await field.press("Enter")
    await expectLast("input (built)", { kind: "input", value: "3" })

    await scene("main-phase", "input")
    await armed(button("Abbrechen"))
    await expectLast("input cancelled (built)", { kind: "input", value: null })

    await scene("main-phase", "arrange-anywhere")
    const positions = decision.getByRole("textbox", { name: /^Position von / })
    await positions.nth(0).fill("8")
    await positions.nth(1).fill("8")
    check(await button("Bestätigen").isDisabled(), `${label}: duplicate library slots accepted`)
    await positions.nth(1).fill("2")
    await armed(button("Bestätigen"))
    await expectLast("arbitrary library positions (built)", { kind: "arrange", top: [], bottom: [], positions: [8, 2] })

    await scene("main-phase", "distribute-limits")
    await activate(button("Bei Verteidiger einen mehr"))
    check(await button("Bestätigen").isDisabled(), `${label}: unmet distribution prerequisite accepted`)
    await activate(button("Bei Blocker einen mehr"))
    await activate(button("Bei Blocker einen mehr"))
    check(await button("Bei Blocker einen mehr").isDisabled(), `${label}: distribution cap ignored`)
    await armed(button("Bestätigen"))
    await expectLast("distribution limits (built)", { kind: "distribute", amounts: [2, 1] })

    await scene("main-phase", "distribute-limits")
    await armed(button("Später zuweisen"))
    await expectLast("postpone combat assignment (built)", { kind: "distribute", amounts: [], skip: true })

    await scene("main-phase", "order")
    const third = (await decision.getByRole("region", { name: "Reihenfolge" }).getByRole("listitem").nth(2).locator('[data-slot="item-title"]').textContent())?.replace(/^3\. /, "").trim() ?? ""
    await activate(button(`${third} nach oben`))
    await armed(button("Bestätigen"))
    await expectLast("order (built)", { kind: "order", order: [1, 3, 2] })

    await scene("main-phase", "reveal")
    await armed(button("OK"))
    await expectLast("reveal (built)", { kind: "options", option: 1 })

    await scene("main-phase", "choose-many")
    await activate(decision.getByRole("checkbox", { name: "Blau" }))
    await activate(decision.getByRole("checkbox", { name: "Rot" }))
    await armed(button("Bestätigen"))
    await expectLast("several choices (built)", { kind: "choose", choices: [2, 4] })

    await scene("main-phase", "select-outside")
    await activate(decision.getByRole("toolbar", { name: "Wählbare Karten, die nicht auf dem Tisch liegen" }).getByRole("button").first())
    await expectLast("a card outside the table (built)", { kind: "select", choices: [1] })

    // Targets and payment (prompt 17): the players Forge takes - in the region and on their seat -, floating mana, life for mana; each at once, a double tap once.
    const playerTaps = async (name: string, element: Locator, times = 1) => {
      const id = Number(await element.getAttribute("data-player-choice") ?? await element.getAttribute("data-player"))
      for (let i = 0; i < times; i++) await activate(element)
      await page.waitForFunction(() => ((window as unknown as { __openmanaPlayerTaps?: unknown[] }).__openmanaPlayerTaps ?? []).length > 0, null, { timeout: 5000 }).catch(() => undefined)
      const taps = await harnessPlayerTaps(page)
      check(taps.length === 1 && taps[0] === id, `${label}: ${name} tapped ${JSON.stringify(taps)}, expected [${id}]`)
      check((await harnessAnswers(page)).length === 0 && (await harnessTaps(page)).length === 0, `${label}: ${name} sent an answer or a card tap`)
      results[name] = taps
    }
    await scene("target-player")
    await playerTaps("a player as target (region)", decision.locator("[data-player-choice]").first())
    await scene("target-both")
    await playerTaps("a player as target (seat, double tap once)", page.locator('button[data-slot="game-player"][data-player]').first(), 2)
    await scene("payment-life")
    await playerTaps("life for Phyrexian mana", decision.locator("[data-player-choice]").first())
    await scene("payment-pool")
    const pool = decision.locator("[data-mana]").first()
    const color = await pool.getAttribute("data-mana")
    await activate(pool)
    await page.waitForFunction(() => ((window as unknown as { __openmanaMana?: unknown[] }).__openmanaMana ?? []).length > 0, null, { timeout: 5000 }).catch(() => undefined)
    const mana = await harnessMana(page)
    check(mana.length === 1 && mana[0] === color, `${label}: floating mana paid ${JSON.stringify(mana)}, expected [${color}]`)
    results["floating mana"] = mana

    // Declaring attackers (prompt 18): Forge's buttons by meaning; another defender in the region is Forge's player.tap at once.
    await scene("attack")
    await armed(button("Alle angreifen"))
    await expectLast("attack: Alpha Strike", { kind: "buttons", button: 2 })
    await scene("attack-declared")
    await armed(button("Alle zurück"))
    await expectLast("attack: Call Back", { kind: "buttons", button: 2 })
    await scene("attack-planeswalker")
    const other = decision.locator('button[data-defender^="player:"]').first()
    const defender = Number((await other.getAttribute("data-defender"))?.split(":")[1])
    await activate(other)
    await page.waitForFunction(() => ((window as unknown as { __openmanaPlayerTaps?: unknown[] }).__openmanaPlayerTaps ?? []).length > 0, null, { timeout: 5000 }).catch(() => undefined)
    const defenderTaps = await harnessPlayerTaps(page)
    check(defenderTaps.length === 1 && defenderTaps[0] === defender, `${label}: the other defender tapped ${JSON.stringify(defenderTaps)}, expected [${defender}]`)
    check((await harnessAnswers(page)).length === 0, `${label}: switching the defender answered`)
    results["attack: switch the defender"] = defenderTaps

    // The player's priority (prompt 16): Forge's OK in words for what passing does, End Turn only after asking.
    await scene("main-phase")
    await armed(button("Weiter"))
    await expectLast("priority: pass", { kind: "buttons", button: 1 })

    await scene("respond")
    await armed(button("Verrechnen lassen"))
    await expectLast("priority: let the AI's spell resolve", { kind: "buttons", button: 1 })

    await scene("main-phase")
    await activate(button("Zug beenden …"))
    const endTurn = page.getByRole("alertdialog", { name: "Zug beenden?" })
    await endTurn.waitFor()
    await animationsDone(endTurn)
    results["endTurnAxe"] = await accessibility(page, `${label}: End Turn asks`)
    await activate(endTurn.getByRole("button", { name: "Weiterspielen" }))
    await endTurn.waitFor({ state: "detached" })
    check((await harnessAnswers(page)).length === 0, `${label}: playing on after End Turn answered ${JSON.stringify(await harnessAnswers(page))}`)
    await activate(button("Zug beenden …"))
    await activate(page.getByRole("alertdialog", { name: "Zug beenden?" }).getByRole("button", { name: "Zug beenden", exact: true }))
    await expectLast("priority: end the turn (asked first)", { kind: "buttons", button: 2 })
    check((await harnessTaps(page)).length === 0, `${label}: answering tapped a card`)
    results["blocks"] = await blockInteractions(page, base, viewport)
    results["zones"] = await zoneInteractions(page, base, viewport)
    return results
  } finally {
    sceneErrors()
    await page.close()
  }
}

/**
 * The live games of 10 can only reach Forge's first decision (answering
 * Forge comes with prompts 14-19), so their battlefields are empty. The
 * table's layout with full battlefields - piles, tapped cards, a stack,
 * blockers, fourteen attackers, the command zone - is checked here: the real
 * table code (GameTable, the real card lookup and catalog) shows recorded
 * real states of the engine's test games in real Chrome, served by the dev
 * server (scripts/e2e/table-harness.html, src/test/table-harness.tsx), at
 * every size: the page never scrolls, every region is in view, cards keep
 * to their row (a full row scrolls sideways), pictures load, touch targets,
 * axe-core.
 */
async function tableHarness(executablePath: string): Promise<Record<string, unknown>> {
  log("Game table (recorded real scenes in the real table, every size)")
  const server = await createServer({ root, configFile: path.join(root, "vite.config.ts"), logLevel: "warn", server: { host: "127.0.0.1", port: 0 } })
  await server.listen()
  const base = server.resolvedUrls?.local[0]
  if (!base) throw new Error("the dev server did not report its URL")
  const results: Record<string, unknown> = {}
  // OPENMANA_TABLE_ONLY=layouts|arena|cost|arrows|motion|folds|scenes runs one part of this section (while working on it); all by default.
  const part = process.env["OPENMANA_TABLE_ONLY"]
  const wanted = (name: string) => part === undefined || part === name
  try {
    if (wanted("layouts")) results["layouts"] = await tableLayoutClasses(executablePath, base)
    if (!focusedTable && wanted("arena")) results["arena"] = await arenaSurface(executablePath, base)
    if (!focusedTable && wanted("cost")) results["cost"] = await arenaCost(executablePath, base)
    if (!focusedTable && wanted("arrows")) results["arrows"] = await tableArrows(executablePath, base)
    if (!focusedTable && wanted("motion")) results["motion"] = await tableMotion(executablePath, base)
    if (!focusedTable && wanted("folds")) results["folds"] = await tableFoldSizes(executablePath, base)
    if (!wanted("scenes")) return results
    for (const viewport of focusedTable ? TABLE_VIEWPORTS.filter((v) => DECISION_VIEWPORTS.includes(v.name)) : TABLE_VIEWPORTS) {
      log(`  ${viewport.name} (${viewport.width}x${viewport.height}${viewport.touch ? ", touch" : ""})`)
      // Bound Chromium's lifetime per viewport: closing pages/contexts alone did
      // not prevent ERR_INSUFFICIENT_RESOURCES after hundreds of dev-module loads.
      // Every scene, interaction and request-error assertion still runs.
      const tableBrowser = await launchBrowser(executablePath)
      const context = await newContext(tableBrowser, viewport)
      const scenes: Record<string, unknown> = {}
      try {
        const selectedScenes = helpOnly ? TABLE_SCENES.filter((scene) => ["opening", "main-phase", "stack", "target", "attack-declared", "block-multiple"].includes(scene)) : historyOnly ? TABLE_SCENES.filter((scene) => ["opening", "main-phase", "stack", "commander-late"].includes(scene)) : zonesOnly ? TABLE_SCENES.filter((scene) => ["opening", "main-phase", "command-effects", "commander-late", "stack", "block-multiple"].includes(scene)) : combatOnly ? TABLE_SCENES.filter((scene) => ["defend", "block-start", "block-multiple", "blockers", "damage", "attack-declared"].includes(scene)) : TABLE_SCENES
        const selectedBuilt = helpOnly ? BUILT_SCENES.filter((built) => ["choose-many", "confirm", "input", "order"].includes(built)) : historyOnly ? [] : zonesOnly ? [] : combatOnly ? BUILT_SCENES.filter((built) => built === "block-order") : BUILT_SCENES
        const runs = [...selectedScenes.map((scene) => ({ scene: scene as string, built: null as string | null })), ...selectedBuilt.map((built) => ({ scene: built === "block-order" ? "block-multiple" : "main-phase", built: built as string | null }))]
        for (const { scene, built } of runs) {
          const name = built === null ? scene : `built:${built}`
          const label = `game table (${viewport.name}, ${name})`
          // A fresh page per scene (the profile keeps the catalog): the dev server's many modules, loaded dozens of times in one page, exhausted Chrome on a busy machine.
          const page = await context.newPage()
          const pageLog = watch(page)
          await page.goto(new URL(`/scripts/e2e/table-harness.html?scene=${scene}${built === null ? "" : `&built=${built}`}`, base).href, { waitUntil: "domcontentloaded" })
          // The first scene of a browser profile installs the card catalog, as the app does.
          await page.locator('[data-harness="table"]').waitFor({ timeout: 300_000 })
          // Its notice ("Kartendaten eingerichtet") goes first (as in openScene): it is no part of the scene.
          await page.waitForFunction(() => document.querySelector("[data-sonner-toast]") === null, undefined, { timeout: 15_000 }).catch(() => undefined)
          const layout = await checkTableFits(page, label)
          const pictures = await tablePictures(page, label)
          // Every card keeps to its row's height; a row with more cards than room scrolls sideways. The fanned hand's cards
          // sink below its edge and rise above it (handFacts checks them).
          const rows = await page.evaluate(() =>
            [...document.querySelectorAll('[data-slot="game-board-area"] ul:not(.table-hand)')].map((row) => {
              const box = row.getBoundingClientRect()
              const cards = [...row.querySelectorAll('[data-slot="game-card"]')].map((figure) => figure.getBoundingClientRect())
              return {
                label: row.getAttribute("aria-label"),
                height: Math.round(box.height),
                cardHeight: cards.length > 0 ? Math.round(Math.min(...cards.map((card) => card.height))) : null,
                inside: cards.every((card) => card.top >= box.top - 1 && card.bottom <= box.bottom + 1),
                scrolls: row.scrollWidth > row.clientWidth + 1,
              }
            }),
          )
          for (const row of rows) check(row.inside, `${label}: cards leave their row ${JSON.stringify(row)}`)
          if (scene === "commander-late" && viewport.width < 768) check(rows.some((row) => row.scrolls), `${label}: no row scrolls sideways with 14 attackers on a phone`)
          const menu = viewport.touch ? await layoutHeight(page.getByRole("button", { name: "Menü" })) : null
          if (menu !== null) check(menu >= 44, `${label}: the menu button ${menu}px high`)
          const cards = await cardTargets(page, label)
          const faces = await cardFaces(page, label)
          const hand = await handFacts(page, label)
          const marks = await page.evaluate(() => ({
            usable: document.querySelectorAll('button[data-slot="game-card"][data-mark="usable"]').length,
            selected: document.querySelectorAll('button[data-slot="game-card"][data-mark="selected"]').length,
            // Players Forge takes (prompt 17): their seats on the table (the region repeats them).
            players: document.querySelectorAll('[data-slot="game-player"][data-player][data-mark="usable"], [data-slot="game-player"][data-player][data-mark="selected"]').length,
            targets: document.querySelectorAll('[data-stack-target="true"]').length,
          }))
          const expected = built === null ? SCENE_MARKS[scene as (typeof TABLE_SCENES)[number]] : undefined
          if (expected) {
            check(
              marks.usable === expected.usable && marks.selected === expected.selected && marks.players === (expected.players ?? 0),
              `${label}: marks ${JSON.stringify(marks)}, expected ${JSON.stringify(expected)}`,
            )
          }
          // Independent check against the original recorded target envelopes, never display text.
          if (built === null) {
            const targetRefs = sceneState(scene).stack.flatMap((item) => item.targets)
            const targetCheck = await page.evaluate((refs) => {
              const cards = [...document.querySelectorAll<HTMLElement>('[data-card], [data-stack-card]')]
              const players = [...document.querySelectorAll<HTMLElement>('[data-slot="game-player"][data-player]')]
              const mismatches: string[] = []
              for (const [kind, nodes] of [["card", cards], ["player", players]] as const) for (const node of nodes) {
                const id = Number(kind === "card" ? node.dataset["card"] ?? node.dataset["stackCard"] : node.dataset["player"])
                const expected = refs.some((ref) => ref.kind === kind && ref.id === id)
                if ((node.dataset["stackTarget"] === "true") !== expected) mismatches.push(`${kind}:${id}`)
              }
              return mismatches
            }, targetRefs)
            check(targetCheck.length === 0, `${label}: exact stack target markings differ ${JSON.stringify(targetCheck)}`)
          }
          const surface = await arenaFacts(page, label)
          const strips = await stripFacts(page, label, viewport.touch)
          const panels = await panelFacts(page, label, built === null ? scene : null, built === null ? recordedStackIds(scene) : null)
          const decision = await decisionFits(page, label, viewport)
          const arrows = await arrowFacts(page, label, scene)
          const keyboard = built === null && KEYBOARD_SCENES.includes(scene) ? await tableKeyboardTour(page, label) : null
          const axe = await accessibility(page, label)
          await page.screenshot({ path: path.join(reportDir, "screens", `table-${viewport.name}-${built === null ? scene : `built-${built}`}.png`) })
          const help = helpOnly || ["main-phase", "stack", "built:choose-many", "built:confirm"].includes(name) ? await helpInteractions(page, `${viewport.name}-${name}`, viewport) : null
          scenes[name] = { help, areas: layout["areas"], arrangement: layout["arrangement"], pictures, rows, menu, cards, faces, hand, marks, decision, surface, strips, panels, arrows, keyboard, axe }
          for (const error of pageLog.errors) check(false, `${label}: ${error}`)
          await page.close()
        }
        const page = await context.newPage()
        const pageLog = watch(page)
        scenes["interaction"] = helpOnly ? { scope: "Help interactions checked for every selected recorded/built scene above" } : historyOnly ? await historyInteractions(page, base, viewport) : zonesOnly ? await zoneInteractions(page, base, viewport) : combatOnly ? await blockInteractions(page, base, viewport) : await tableInteractions(page, base, viewport)
        if (!focusedTable) scenes["history"] = await historyInteractions(page, base, viewport)
        if (!focusedTable || zonesOnly) scenes["piles"] = await pileInteractions(page, base, viewport)
        await page.close()
        // Answering every kind (prompt 15) where it is tightest and on the desktop: a small phone, a phone turned, a mouse.
        if (!focusedTable && DECISION_VIEWPORTS.includes(viewport.name)) {
          const answers = await context.newPage()
          const answersLog = watch(answers)
          scenes["decisions"] = await decisionInteractions(answers, base, viewport)
          for (const error of answersLog.errors) check(false, `game decisions (${viewport.name}): ${error}`)
          await answers.close()
        }
        for (const error of pageLog.errors) check(false, `game table (${viewport.name}): ${error}`)
      } finally {
        await context.close()
        await tableBrowser.close()
      }
      results[viewport.name] = scenes
    }
  } finally {
    await server.close()
  }
  return results
}

/**
 * The table's layout classes in real Chrome (prompt 36): the probe page (scripts/e2e/table-layout-probe.html) shows what
 * useTableLayout() answers and carries hoch:order-1 quadrat:order-2 breit:order-3 - so the stylesheet Tailwind compiled
 * names the applied variant. At every size of TABLE_LAYOUT_SIZES the hook, the CSS variant, the browser's own media
 * queries (exactly one matches) and tableLayoutOf() agree with the layout the specification gives the size.
 */
async function tableLayoutClasses(executablePath: string, base: string): Promise<Record<string, unknown>> {
  log("  table layout classes (hoch / quadrat / breit)")
  const probeBrowser = await launchBrowser(executablePath)
  const results: Record<string, unknown> = {}
  try {
    const context = await newContext(probeBrowser, VIEWPORTS[2]!)
    const page = await context.newPage()
    const pageLog = watch(page)
    // The first page of a fresh dev server: Vite pre-bundles the dependencies first, which can take longer than
    // Playwright's 30 s on a busy machine (the table pages wait up to 300 s for the same reason).
    await page.goto(new URL("/scripts/e2e/table-layout-probe.html", base).href, { waitUntil: "domcontentloaded", timeout: 300_000 })
    const probe = page.locator('[data-harness="table-layout"]')
    await probe.waitFor({ timeout: 60_000 })
    const order: Readonly<Record<string, TableLayout>> = { "1": "hoch", "2": "quadrat", "3": "breit" }
    for (const viewport of TABLE_VIEWPORTS) check(TABLE_LAYOUT_SIZES.some(([name, width, height]) => name === viewport.name && width === viewport.width && height === viewport.height), `table layout sizes miss the table size ${viewport.name}`)
    for (const [name, width, height, expected] of TABLE_LAYOUT_SIZES) {
      await page.setViewportSize({ width, height })
      // The hook answers on the media queries' change event, a moment after the resize.
      await page.waitForFunction((layout) => document.querySelector('[data-harness="table-layout"]')?.getAttribute("data-layout") === layout, expected, { timeout: 5_000 }).catch(() => undefined)
      const seen = await page.evaluate(
        ({ layouts, queries }) => {
          const element = document.querySelector('[data-harness="table-layout"]')!
          return {
            window: [window.innerWidth, window.innerHeight],
            hook: element.getAttribute("data-layout"),
            order: getComputedStyle(element).order,
            media: layouts.filter((layout) => window.matchMedia(queries[layout]).matches),
          }
        },
        { layouts: TABLE_LAYOUTS, queries: TABLE_LAYOUT_QUERIES },
      )
      const css = order[seen.order] ?? `order ${seen.order}`
      check(
        seen.window[0] === width && seen.window[1] === height && tableLayoutOf(width, height) === expected && seen.hook === expected && css === expected && seen.media.length === 1 && seen.media[0] === expected,
        `table layout at ${name} (${width}x${height}): expected ${expected}, saw ${JSON.stringify({ ...seen, css, code: tableLayoutOf(width, height) })}`,
      )
      results[name] = { width, height, layout: expected, hook: seen.hook, css, media: seen.media }
    }
    for (const error of pageLog.errors) check(false, `table layout classes: ${error}`)
    await context.close()
  } finally {
    await probeBrowser.close()
  }
  return results
}

/** The recorded game human-3-de in its order: the moments the surface measurement switches between (prompt 37). */
const SURFACE_GAME = ["opening", "target-player", "target-both", "stack", "scry", "yes-no", "choose-mode", "main-phase"] as const

/**
 * The arena's cost (prompt 56, after the drawn table's measurement of prompt 37): twenty state changes of one recorded
 * game in Chrome with 4x CPU throttling at 412 x 915, the long tasks and long animation frames with the arena and with it
 * hidden side by side (nothing of the arena is drawn again - it has no drawing; the arrows keep their own measure), the
 * arena untouched by the changes, and the main button's gloss that stops under less motion.
 */
async function arenaCost(executablePath: string, base: string): Promise<Record<string, unknown>> {
  log("  arena cost (20 state changes at 4x CPU, with and without the arena)")
  const costBrowser = await launchBrowser(executablePath)
  const results: Record<string, unknown> = {}
  try {
    const context = await newContext(costBrowser, VIEWPORTS[0]!)
    const page = await context.newPage()
    const pageLog = watch(page)
    await openScene(page, base, "main-phase")
    // Prompt 41: the main button's gloss sweeps across ("Weiter" in main-phase) and stops under less motion, the device's and the player's.
    const gloss = () => page.evaluate(() => document.getAnimations().filter((animation) => (animation.effect as KeyframeEffect | null)?.target?.closest(".table-main-button")).map((animation) => ({ name: (animation as CSSAnimation).animationName, pseudo: (animation.effect as KeyframeEffect).pseudoElement, state: animation.playState })))
    const glossing = await gloss()
    check(glossing.some((animation) => animation.name === "table-gloss" && animation.pseudo === "::after" && animation.state === "running"), `arena cost: the main button has no gloss ${JSON.stringify(glossing)}`)
    await page.emulateMedia({ reducedMotion: "reduce" })
    const glossDevice = await gloss()
    await page.emulateMedia({ reducedMotion: "no-preference" })
    await page.evaluate(() => document.documentElement.setAttribute("data-reduced-motion", ""))
    const glossSetting = await gloss()
    await page.evaluate(() => document.documentElement.removeAttribute("data-reduced-motion"))
    check(glossDevice.length === 0 && glossSetting.length === 0, `arena cost: the main button's gloss moves under less motion ${JSON.stringify({ glossDevice, glossSetting })}`)
    results["gloss"] = { glossing, glossDevice, glossSetting }

    const step = (name: string) => page.evaluate((scene) => new Promise<void>((resolve) => {
      (window as unknown as { __openmanaShowScene: (name: string) => void }).__openmanaShowScene(scene)
      requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 50)))
    }), name)
    for (const name of SURFACE_GAME) await step(name)
    const cdp = await context.newCDPSession(page)
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 })
    const run = async (arena: boolean) => {
      await page.evaluate((shown) => {
        document.querySelector<HTMLElement>('[data-slot="table-surface"]')!.style.display = shown ? "" : "none"
        const w = window as unknown as { __longTasks: number[]; __frames: number[][]; __arrowDraws: number[]; __arenaMutations: number; __observer?: PerformanceObserver; __watcher?: MutationObserver }
        w.__observer?.disconnect()
        w.__watcher?.disconnect()
        w.__longTasks = []
        w.__frames = []
        w.__arrowDraws = []
        w.__arenaMutations = 0
        w.__observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.entryType === "longtask") w.__longTasks.push(entry.duration)
            else if (entry.entryType === "long-animation-frame") {
              const frame = entry as PerformanceEntry & { renderStart: number }
              w.__frames.push([entry.duration, frame.renderStart > 0 ? entry.startTime + entry.duration - frame.renderStart : 0])
            } else if (entry.name === "openmana:table-arrows") w.__arrowDraws.push(entry.duration)
          }
        })
        w.__observer.observe({ entryTypes: ["longtask", "long-animation-frame", "measure"] })
        w.__watcher = new MutationObserver((records) => (w.__arenaMutations += records.length))
        w.__watcher.observe(document.querySelector('[data-slot="table-surface"]')!, { subtree: true, childList: true, attributes: true, characterData: true })
      }, arena)
      for (let i = 0; i < 20; i++) await step(SURFACE_GAME[i % SURFACE_GAME.length]!)
      await page.waitForTimeout(500)
      const measured = await page.evaluate(() => {
        const w = window as unknown as { __longTasks: number[]; __frames: number[][]; __arrowDraws: number[]; __arenaMutations: number; __watcher?: MutationObserver }
        const mutations = w.__arenaMutations + (w.__watcher?.takeRecords().length ?? 0)
        return { longTasks: w.__longTasks.map(Math.round), frames: w.__frames.map(([duration, render]) => [Math.round(duration!), Math.round(render!)]), arrowDraws: w.__arrowDraws.map((duration) => Math.round(duration * 10) / 10), mutations }
      })
      return {
        ...measured,
        longest: Math.max(0, ...measured.longTasks),
        over200: measured.longTasks.filter((duration) => duration > 200).length,
        longestFrame: Math.max(0, ...measured.frames.map(([duration]) => duration!)),
        longestRender: Math.max(0, ...measured.frames.map(([, render]) => render!)),
      }
    }
    const withArena = await run(true)
    const withoutArena = await run(false)
    await page.evaluate(() => { document.querySelector<HTMLElement>('[data-slot="table-surface"]')!.style.display = "" })
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 })
    await cdp.detach()
    check(withArena.mutations === 0, `arena cost: twenty state changes touched the arena ${withArena.mutations} times`)
    // Prompt 43: the arrows are measured and drawn once per state that has some, each drawing far below a long task.
    check(withArena.arrowDraws.length > 0 && withArena.arrowDraws.every((duration) => duration < 50), `arena cost: arrow drawings ${JSON.stringify(withArena.arrowDraws)} ms (none, or one of 50 ms or more)`)
    log(`    20 state changes, 4x CPU, 412x915: long tasks with the arena ${JSON.stringify(withArena.longTasks)} (longest ${withArena.longest} ms, longest frame ${withArena.longestFrame} ms, rendering ${withArena.longestRender} ms), without ${JSON.stringify(withoutArena.longTasks)} (longest ${withoutArena.longest} ms, frame ${withoutArena.longestFrame} ms, rendering ${withoutArena.longestRender} ms); arena untouched (${withArena.mutations} mutations); arrows drawn ${withArena.arrowDraws.length}x ${JSON.stringify(withArena.arrowDraws)} ms`)
    results["performance"] = { viewport: "412x915", throttling: 4, changes: 20, scenes: SURFACE_GAME, withArena, withoutArena }
    // Pictures a state change took off the table stop loading (aborted); every other request failure counts.
    for (const error of pageLog.errors) if (!/^\[requestfailed\] https:\/\/cards\.scryfall\.io\/.* net::ERR_ABORTED$/.test(error)) check(false, `arena cost: ${error}`)
    await context.close()
  } finally {
    await costBrowser.close()
  }
  return results
}

/** The five sizes of the arena's visual acceptance (prompt 53, Dropzone OPENMANA-STONEBOARD-MASTERPLAN.md §7: M5). */
const ARENA_VIEWPORTS: readonly Viewport[] = [
  FOLD_VIEWPORTS[0]!,
  { name: "fold-closed-turned", width: 1040, height: 480, touch: true, scale: 2.25 },
  FOLD_VIEWPORTS[1]!,
  FOLD_VIEWPORTS[2]!,
  VIEWPORTS[2]!,
]

/** Four more desktop sizes and the short grid's border (prompt 55, Dropzone OPENMANA-STONEBOARD-MASTERPLAN.md §7: E). */
const ARENA_MORE_SIZES: readonly (readonly [string, number, number])[] = [
  ["1024x768", 1024, 768],
  ["1280x720", 1280, 720],
  ["1920x1080", 1920, 1080],
  ["2560x1080", 2560, 1080],
  ["short-border", 1301, 512],
  ["short-border-plus", 1301, 513],
]

type Quad = readonly [number, number, number, number]

/** Every region's and every card's rectangle, what the board decides, and what can be focused: the geometry of a scene. */
interface TableGeometry {
  readonly decision: string | null
  readonly scroll: readonly [number, number]
  readonly areas: Record<string, Quad>
  readonly cards: readonly Quad[]
  readonly focusable: number
}

function tableGeometry(page: Page): Promise<TableGeometry> {
  return page.evaluate(() => {
    const rect = (element: Element): readonly [number, number, number, number] => {
      const box = element.getBoundingClientRect()
      return [box.left, box.top, box.width, box.height] as const
    }
    return {
      decision: document.querySelector('[data-slot="game-board"]')?.getAttribute("data-decision") ?? null,
      scroll: [document.documentElement.scrollWidth, document.documentElement.scrollHeight] as [number, number],
      areas: Object.fromEntries([...document.querySelectorAll<HTMLElement>('[data-slot="game-board-area"]')].map((area) => [area.dataset["area"] ?? "?", rect(area)])) as Record<string, readonly [number, number, number, number]>,
      cards: [...document.querySelectorAll('[data-slot="game-card"]')].map(rect),
      focusable: document.querySelectorAll("a, button, input, select, textarea, [tabindex]").length,
    }
  })
}

/** The largest difference (CSS px) between two geometries of the same scene, and where it lies. */
function geometryDifference(a: TableGeometry, b: TableGeometry): { readonly max: number; readonly where: string[] } {
  let max = 0
  const where: string[] = []
  const compare = (name: string, x: Quad | undefined, y: Quad | undefined) => {
    if (x === undefined || y === undefined) {
      where.push(`${name} missing`)
      return
    }
    for (let i = 0; i < 4; i++) {
      const d = Math.abs(x[i]! - y[i]!)
      max = Math.max(max, d)
      if (d > 1) where.push(`${name}[${i}] ${x[i]} → ${y[i]}`)
    }
  }
  for (const name of new Set([...Object.keys(a.areas), ...Object.keys(b.areas)])) compare(name, a.areas[name], b.areas[name])
  if (a.cards.length !== b.cards.length) where.push(`cards ${a.cards.length} → ${b.cards.length}`)
  for (let i = 0; i < Math.min(a.cards.length, b.cards.length); i++) compare(`card ${i}`, a.cards[i], b.cards[i])
  if (a.decision !== b.decision) where.push(`decision ${a.decision} → ${b.decision}`)
  if (a.focusable !== b.focusable) where.push(`focusable ${a.focusable} → ${b.focusable}`)
  return { max: Math.round(max * 100) / 100, where: where.slice(0, 10) }
}

/**
 * The arena (prompt 53, docs/design/SPIELTISCH.md §4.1b) as the page shows it: the table's background without a stored
 * choice - first in the board, hidden from screen readers, no pointer events, nothing of the drawn table or a picture -,
 * laid out as a subgrid of the board: its ground over the whole board, its cells on the opponent's strip, the playing
 * area (both battlefields with the centre line) and the hand, within a pixel, at every test size including the
 * foldable's.
 */
async function arenaFacts(page: Page, label: string): Promise<Record<string, unknown>> {
  const facts = await page.evaluate(() => {
    const surface = document.querySelector<HTMLElement>('[data-slot="game-board"] > [data-slot="table-surface"]')
    if (surface === null) return null
    const board = surface.parentElement!
    const area = board.getBoundingClientRect()
    const rect = (element: Element | null) => {
      if (element === null) return null
      const box = element.getBoundingClientRect()
      return { left: box.left, top: box.top, width: box.width, height: box.height, right: box.right, bottom: box.bottom }
    }
    const region = (name: string) => rect(board.querySelector(`:scope > [data-slot="game-board-area"][data-area="${name}"]`))
    const piece = (name: string) => rect(surface.querySelector(`[data-arena="${name}"]`))
    const points = [[0.5, 0.5], [0.08, 0.08], [0.92, 0.92], [0.5, 0.25], [0.5, 0.75], [0.15, 0.5], [0.5, 0.03], [0.5, 0.97]].map(([x, y]) => document.elementFromPoint(area.left + area.width * x!, area.top + area.height * y!))
    const style = getComputedStyle(surface)
    return {
      first: [...board.children].find((child) => child.tagName !== "TITLE") === surface,
      background: surface.dataset["background"] ?? null,
      ariaHidden: surface.getAttribute("aria-hidden"),
      pointerEvents: style.pointerEvents,
      display: style.display,
      subgrid: style.gridTemplateColumns.startsWith("subgrid") && style.gridTemplateRows.startsWith("subgrid"),
      contain: style.contain,
      pieces: [...surface.children].map((child) => child.getAttribute("data-arena")),
      drawn: surface.querySelectorAll("[data-surface], img").length,
      runes: surface.querySelectorAll("svg[data-arena-rune]").length,
      tendrils: surface.querySelectorAll("svg[data-arena-tendril]").length,
      unfocusable: [...surface.querySelectorAll("svg")].every((svg) => svg.getAttribute("focusable") === "false"),
      reachable: surface.querySelectorAll("a, button, input, [tabindex], text, title").length,
      surfaceHit: points.filter((element) => element !== null && surface.contains(element)).length,
      board: rect(board),
      ground: piece("ground"),
      opponent: { piece: piece("opponent"), region: region("opponent") },
      hand: { piece: piece("hand"), region: region("hand") },
      field: { piece: piece("field"), top: region("opponent-field"), bottom: region("field") },
      scroll: [document.documentElement.scrollWidth, document.documentElement.scrollHeight],
      window: [window.innerWidth, window.innerHeight],
      animations: document.getAnimations().filter((animation) => (animation.effect as KeyframeEffect | null)?.target?.closest('[data-slot="table-surface"]')).length,
    }
  })
  check(facts !== null, `${label}: no table surface in the board`)
  if (facts === null) return {}
  const near = (a: number | undefined, b: number | undefined) => a !== undefined && b !== undefined && Math.abs(a - b) <= 1
  const same = (a: { left: number; top: number; width: number; height: number } | null, b: { left: number; top: number; width: number; height: number } | null) => a !== null && b !== null && near(a.left, b.left) && near(a.top, b.top) && near(a.width, b.width) && near(a.height, b.height)
  check(facts.first && facts.background === "arena" && facts.ariaHidden === "true" && facts.pointerEvents === "none" && facts.surfaceHit === 0 && facts.reachable === 0 && facts.drawn === 0, `${label}: the arena is not decoration under the regions ${JSON.stringify(facts)}`)
  check(facts.display === "grid" && facts.subgrid && facts.contain === "none" && facts.pieces.join() === "ground,opponent,field,hand,dust", `${label}: the arena is not a subgrid of the board ${JSON.stringify({ display: facts.display, subgrid: facts.subgrid, contain: facts.contain, pieces: facts.pieces })}`)
  // Prompt 54: the template's ten runes and two tendrils, nothing focusable among them.
  check(facts.runes === 10 && facts.tendrils === 2 && facts.unfocusable, `${label}: runes and tendrils ${JSON.stringify({ runes: facts.runes, tendrils: facts.tendrils, unfocusable: facts.unfocusable })}`)
  check(same(facts.ground, facts.board), `${label}: the ground does not cover the board ${JSON.stringify({ ground: facts.ground, board: facts.board })}`)
  check(same(facts.opponent.piece, facts.opponent.region), `${label}: the opponent's cell is not on the opponent's strip ${JSON.stringify(facts.opponent)}`)
  check(same(facts.hand.piece, facts.hand.region), `${label}: the hand's cell is not on the hand ${JSON.stringify(facts.hand)}`)
  const { piece, top, bottom } = facts.field
  check(piece !== null && top !== null && bottom !== null && near(piece.left, top.left) && near(piece.width, top.width) && near(piece.top, top.top) && near(piece.bottom, bottom.bottom), `${label}: the playing area's cell is not on the battlefields ${JSON.stringify(facts.field)}`)
  check(facts.scroll[0]! <= facts.window[0]! && facts.scroll[1]! <= facts.window[1]!, `${label}: the page scrolls with the arena ${JSON.stringify(facts.scroll)}`)
  check(facts.animations === 0, `${label}: something of the arena moves`)
  return facts
}

/**
 * The arena beyond single scenes (prompt 53; since prompt 56 the only surface): there without anything stored and after
 * a reload, the geometry contract - the same scene over the arena and with the arena hidden lays every region and card
 * at the same place (within 1 CSS px) and decides the same room at the five sizes of the visual acceptance (M5) -, and
 * twenty new states of the game that leave the arena untouched (no mutation, the same element).
 */
async function arenaSurface(executablePath: string, base: string): Promise<Record<string, unknown>> {
  log("  table surface: the arena (default, sizes, geometry against the drawn table, state changes)")
  const arenaBrowser = await launchBrowser(executablePath)
  const results: Record<string, unknown> = {}
  try {
    const context = await newContext(arenaBrowser, VIEWPORTS[0]!)
    const page = await context.newPage()
    const pageLog = watch(page)
    // A fresh profile: the arena, also after a reload.
    await openScene(page, base, "main-phase")
    const sizes: Record<string, unknown> = {}
    for (const [name, width, height] of TABLE_LAYOUT_SIZES.filter(([size]) => !size.startsWith("border"))) {
      await page.setViewportSize({ width, height })
      await page.waitForTimeout(150)
      sizes[name] = await arenaFacts(page, `arena (${name} ${width}x${height})`)
    }
    // Prompt 55: the borders of the layouts, four more desktop sizes and the short grid's border (32 rem ± 1 px).
    for (const [name, width, height] of [...TABLE_LAYOUT_SIZES.filter(([size]) => size.startsWith("border")), ...ARENA_MORE_SIZES]) {
      await page.setViewportSize({ width, height })
      await page.waitForTimeout(150)
      sizes[name] = await arenaFacts(page, `arena (${name} ${width}x${height})`)
    }
    results["sizes"] = sizes
    check(Object.keys(sizes).length === 21, `arena: ${Object.keys(sizes).length} sizes checked, expected 21`)
    // Prompt 55: less room, less decoration - the hand's runes and tendrils only where the hand cell is at least 30 rem wide and 7 rem high, the opponent's runes only on a strip of 48 rem; the swings stay.
    const reduction: Record<string, unknown> = {}
    for (const [name, width, height, expected] of [["small-phone", 360, 740, { hand: false, opponent: false }], ["phone-landscape", 915, 412, { hand: false, opponent: false }], ["fold-closed", 480, 1040, { hand: true, opponent: false }], ["fold-closed-turned", 1040, 480, { hand: false, opponent: false }], ["fold-open", 870, 960, { hand: true, opponent: false }], ["tablet-landscape", 1104, 884, { hand: true, opponent: true }], ["desktop", 1440, 900, { hand: true, opponent: true }]] as const) {
      await page.setViewportSize({ width, height })
      await page.waitForTimeout(150)
      const seen = await page.evaluate(() => {
        const shown = (selector: string) => [...document.querySelectorAll<SVGElement>(selector)].filter((element) => getComputedStyle(element).display !== "none").length
        const swing = (cell: string) => getComputedStyle(document.querySelector(`[data-arena="${cell}"]`)!, "::before").backgroundImage !== "none"
        const hand = document.querySelector('[data-area="hand"]')!.getBoundingClientRect()
        return { handRunes: shown('[data-arena="hand"] > [data-arena-rune]'), tendrils: shown("[data-arena-tendril]"), opponentRunes: shown('[data-arena="opponent"] > [data-arena-rune]'), swings: swing("hand") && swing("opponent"), hand: [Math.round(hand.width), Math.round(hand.height)] }
      })
      check(seen.handRunes === (expected.hand ? 6 : 0) && seen.tendrils === (expected.hand ? 2 : 0) && seen.opponentRunes === (expected.opponent ? 4 : 0) && seen.swings, `arena reduction (${name} ${width}x${height}): ${JSON.stringify({ seen, expected })}`)
      reduction[name] = seen
    }
    results["reduction"] = reduction
    await page.setViewportSize({ width: VIEWPORTS[0]!.width, height: VIEWPORTS[0]!.height })
    // Prompt 55: nothing of the arena moves - not by itself, not under the device's less motion, not under the player's.
    const moving = () => page.evaluate(() => document.getAnimations().filter((animation) => (animation.effect as KeyframeEffect | null)?.target?.closest('[data-slot="table-surface"]')).length)
    const still = await moving()
    await page.emulateMedia({ reducedMotion: "reduce" })
    const stillDevice = await moving()
    await page.emulateMedia({ reducedMotion: "no-preference" })
    await page.evaluate(() => document.documentElement.setAttribute("data-reduced-motion", ""))
    const stillSetting = await moving()
    await page.evaluate(() => document.documentElement.removeAttribute("data-reduced-motion"))
    check(still === 0 && stillDevice === 0 && stillSetting === 0, `arena: something moves ${JSON.stringify({ still, stillDevice, stillSetting })}`)
    results["motion"] = { still, stillDevice, stillSetting }
    await page.reload({ waitUntil: "domcontentloaded" })
    await page.locator('[data-harness="table"]').waitFor({ timeout: 300_000 })
    const afterReload = await page.evaluate(() => document.querySelector<HTMLElement>('[data-slot="table-surface"]')?.dataset["background"] ?? null)
    check(afterReload === "arena", `arena: after a reload the table shows ${afterReload}`)

    // Twenty new states of the game: the arena is never touched.
    const changed = await page.evaluate(() => {
      const surface = document.querySelector<HTMLElement>('[data-slot="table-surface"]')!
      const w = window as unknown as { __arenaWatcher: MutationObserver; __arenaMutations: number; __arenaElement: Element }
      w.__arenaMutations = 0
      w.__arenaElement = surface
      w.__arenaWatcher = new MutationObserver((records) => (w.__arenaMutations += records.length))
      w.__arenaWatcher.observe(surface, { subtree: true, childList: true, attributes: true, characterData: true })
      return surface.dataset["background"]
    })
    check(changed === "arena", "arena: not on the table before the state changes")
    for (let i = 0; i < 20; i++) {
      await page.evaluate((scene) => (window as unknown as { __openmanaShowScene: (name: string) => void }).__openmanaShowScene(scene), SURFACE_GAME[i % SURFACE_GAME.length]!)
      await page.waitForTimeout(40)
    }
    await page.waitForTimeout(300)
    const untouched = await page.evaluate(() => {
      const w = window as unknown as { __arenaWatcher: MutationObserver; __arenaMutations: number; __arenaElement: Element }
      const mutations = w.__arenaMutations + w.__arenaWatcher.takeRecords().length
      w.__arenaWatcher.disconnect()
      return { mutations, same: document.querySelector('[data-slot="table-surface"]') === w.__arenaElement }
    })
    check(untouched.mutations === 0 && untouched.same, `arena: twenty state changes touched it ${JSON.stringify(untouched)}`)
    results["stateChanges"] = { changes: 20, ...untouched }

    // The geometry contract at the five sizes of the visual acceptance, in the main phase and with a decision that needs room.
    const geometry: Record<string, unknown> = {}
    for (const viewport of ARENA_VIEWPORTS) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height })
      for (const built of [null, "choose-many"]) {
        const label = `arena geometry (${viewport.name}, ${built === null ? "main-phase" : `built:${built}`})`
        await openScene(page, base, "main-phase", built === null ? "" : `&built=${built}`)
        const arena = await tableGeometry(page)
        check(arena.scroll[0] <= viewport.width && arena.scroll[1] <= viewport.height, `${label}: the page scrolls ${JSON.stringify(arena.scroll)}`)
        // The same scene with the arena hidden: the board laid out by its regions alone (prompt 53 also compared the drawn table; gone in 56).
        await page.evaluate(() => { document.querySelector<HTMLElement>('[data-slot="table-surface"]')!.style.display = "none" })
        await page.waitForTimeout(100)
        const hidden = await tableGeometry(page)
        await page.evaluate(() => { document.querySelector<HTMLElement>('[data-slot="table-surface"]')!.style.display = "" })
        const vsHidden = geometryDifference(arena, hidden)
        check(vsHidden.max <= 1 && vsHidden.where.length === 0, `${label}: the arena moves the table against no surface ${JSON.stringify(vsHidden)}`)
        check(built === null || arena.decision === "expanded", `${label}: the decision has no room (${arena.decision})`)
        geometry[`${viewport.name} ${built ?? "main-phase"}`] = { decision: arena.decision, regions: Object.keys(arena.areas).length, cards: arena.cards.length, focusable: arena.focusable, vsHidden }
      }
    }
    results["geometry"] = geometry
    log(`    geometry against no surface at ${ARENA_VIEWPORTS.length} sizes x 2 scenes: largest difference ${Math.max(...Object.values(geometry).map((entry) => (entry as { vsHidden: { max: number } }).vsHidden.max))} px`)

    // The arena is the table (prompt 56): nothing to choose, nothing stored - a fresh profile and a reload show it.
    await page.setViewportSize({ width: VIEWPORTS[0]!.width, height: VIEWPORTS[0]!.height })
    await openScene(page, base, "main-phase")
    const shown = await page.evaluate(() => ({ background: document.querySelector<HTMLElement>('[data-slot="table-surface"]')?.dataset["background"] ?? null, arena: document.querySelectorAll("[data-arena]").length, other: document.querySelectorAll("[data-surface], [data-slot='table-surface'] img").length }))
    check(shown.background === "arena" && shown.arena === 5 && shown.other === 0, `arena: not the table ${JSON.stringify(shown)}`)
    results["shown"] = shown
    // Nothing of the engine is loaded by the preferences' provider chain in the harness.
    for (const error of pageLog.errors) if (!/^\[requestfailed\] https:\/\/cards\.scryfall\.io\/.* net::ERR_ABORTED$/.test(error)) check(false, `arena: ${error}`)
    await context.close()
  } finally {
    await arenaBrowser.close()
  }
  return results
}

/**
 * The arrows beyond single scenes (prompt 43, docs/design/SPIELTISCH.md §4.15): they move with the table - at every
 * test size including the foldable's (11 sizes) a scene with combat and blockers is drawn again, every arrow beside its
 * end in the new layout -, with a new state (another scene, a decision that opens and closes) and with a row scrolled
 * sideways (the 14 attackers on a small phone); and they flow and pulse only without less motion - the device's and the
 * player's -, the first phase then standing still.
 */
async function tableArrows(executablePath: string, base: string): Promise<Record<string, unknown>> {
  log("  table arrows (sizes, state changes, scrolling, motion)")
  const arrowBrowser = await launchBrowser(executablePath)
  const results: Record<string, unknown> = {}
  try {
    const context = await newContext(arrowBrowser, VIEWPORTS[2]!)
    const page = await context.newPage()
    const pageLog = watch(page)
    await openScene(page, base, "blockers")
    const draws = () => page.evaluate(() => Number(document.querySelector<HTMLElement>('[data-slot="table-arrows"]')?.dataset["draws"] ?? 0))
    const ends = () => page.evaluate(() => [...document.querySelectorAll<SVGGElement>("[data-arrow]")].map((g) => `${g.dataset["from"]}>${g.dataset["to"]}@${g.dataset["end"]}`))
    // Every size: drawn again, the arrows' ends follow the layout.
    const sizes: Record<string, unknown> = {}
    const seenEnds = new Set<string>()
    for (const [name, width, height] of TABLE_LAYOUT_SIZES.filter(([size]) => !size.startsWith("border"))) {
      const before = await draws()
      await page.setViewportSize({ width, height })
      await page.waitForFunction((count) => Number(document.querySelector<HTMLElement>('[data-slot="table-arrows"]')?.dataset["draws"] ?? 0) > count, before, { timeout: 10_000 }).catch(() => undefined)
      const after = await draws()
      check(after > before, `table arrows (${name}): not drawn again for the new size`)
      sizes[name] = await arrowFacts(page, `table arrows (${name} ${width}x${height}, blockers)`, "blockers")
      seenEnds.add(JSON.stringify(await ends()))
    }
    check(seenEnds.size >= 8, `table arrows: the ends did not follow the sizes (${seenEnds.size} different layouts of 11)`)
    results["sizes"] = sizes
    await page.setViewportSize({ width: VIEWPORTS[2]!.width, height: VIEWPORTS[2]!.height })

    // New states: Forge's next scenes on the same page - combat with a distribution (the decision expands), a stack, nothing, combat again.
    const states: Record<string, unknown> = {}
    for (const scene of ["damage", "stack", "main-phase", "blockers"] as const) {
      const before = await draws()
      await page.evaluate((name) => (window as unknown as { __openmanaShowScene: (name: string) => void }).__openmanaShowScene(name), scene)
      await page.waitForFunction((count) => Number(document.querySelector<HTMLElement>('[data-slot="table-arrows"]')?.dataset["draws"] ?? 0) > count, before, { timeout: 10_000 }).catch(() => undefined)
      // Prompt 44: the cards of the new state travel to their places first; the arrows are drawn again when they arrived.
      await motionSettled(page)
      states[scene] = await arrowFacts(page, `table arrows (new state ${scene})`, scene)
    }
    results["states"] = states

    // Motion: three flow phases taking turns and the glow's pulse, all on the arrows' own layers (opacity only, table.css).
    const motion = () => page.evaluate(() => document.getAnimations().filter((animation) => (animation.effect as KeyframeEffect | null)?.target?.closest('[data-slot="table-arrows"]')).map((animation) => ({ name: (animation as CSSAnimation).animationName, layer: ((animation.effect as KeyframeEffect).target as Element).getAttribute("data-layer-name"), state: animation.playState })))
    const opacities = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll<SVGSVGElement>('[data-slot="table-arrows"] svg')].map((svg) => [svg.getAttribute("data-layer-name"), getComputedStyle(svg).opacity])))
    const moving = await motion()
    check(["flow-0", "flow-1", "flow-2"].every((layer) => moving.some((animation) => animation.name === "table-arrow-flow" && animation.layer === layer && animation.state === "running")) && moving.some((animation) => animation.name === "table-arrow-pulse" && animation.layer === "glow"), `table arrows: they do not flow and pulse ${JSON.stringify(moving)}`)
    await page.emulateMedia({ reducedMotion: "reduce" })
    const reducedDevice = await motion()
    const stillDevice = await opacities()
    await page.emulateMedia({ reducedMotion: "no-preference" })
    await page.evaluate(() => document.documentElement.setAttribute("data-reduced-motion", ""))
    const reducedSetting = await motion()
    const stillSetting = await opacities()
    await page.evaluate(() => document.documentElement.removeAttribute("data-reduced-motion"))
    check(reducedDevice.length === 0 && reducedSetting.length === 0, `table arrows: they move under less motion ${JSON.stringify({ reducedDevice, reducedSetting })}`)
    for (const still of [stillDevice, stillSetting]) check(still["flow-0"] === "1" && still["flow-1"] === "0" && still["flow-2"] === "0", `table arrows: under less motion not one standing line ${JSON.stringify(still)}`)
    results["motion"] = { moving, reducedDevice, reducedSetting, stillDevice, stillSetting }
    for (const error of pageLog.errors) if (!/^\[requestfailed\] https:\/\/cards\.scryfall\.io\/.* net::ERR_ABORTED$/.test(error)) check(false, `table arrows: ${error}`)
    await page.close()

    // Scrolling: 14 attackers on a small phone - the row scrolls; the arrows follow the attackers in view.
    const small = await context.newPage()
    const smallLog = watch(small)
    await small.setViewportSize({ width: 360, height: 740 })
    await openScene(small, base, "commander-late")
    const first = await arrowFacts(small, "table arrows (small phone, commander-late)", "commander-late")
    const startsBefore = await small.evaluate(() => [...document.querySelectorAll<SVGGElement>("[data-arrow]")].map((g) => g.dataset["from"]).join(","))
    const scrolled = await small.evaluate(() => {
      const rows = [...document.querySelectorAll<HTMLElement>('[data-area="field"] [data-slot="game-card-row"]')].filter((row) => row.scrollWidth > row.clientWidth + 1)
      const row = rows[0]
      if (row === undefined) return false
      const count = Number(document.querySelector<HTMLElement>('[data-slot="table-arrows"]')!.dataset["draws"] ?? 0)
      row.scrollLeft = row.scrollWidth
      return count
    })
    check(scrolled !== false, "table arrows (small phone, commander-late): no attackers' row scrolls")
    if (scrolled !== false) await small.waitForFunction((count) => Number(document.querySelector<HTMLElement>('[data-slot="table-arrows"]')?.dataset["draws"] ?? 0) > count, scrolled, { timeout: 10_000 }).catch(() => undefined)
    const second = await arrowFacts(small, "table arrows (small phone, commander-late, scrolled)", "commander-late")
    const startsAfter = await small.evaluate(() => [...document.querySelectorAll<SVGGElement>("[data-arrow]")].map((g) => g.dataset["from"]).join(","))
    check(startsBefore !== startsAfter, `table arrows (small phone, commander-late): the arrows did not follow the scrolled row (${startsBefore})`)
    results["scroll"] = { before: first, after: second, startsBefore, startsAfter }
    for (const error of smallLog.errors) if (!/^\[requestfailed\] https:\/\/cards\.scryfall\.io\/.* net::ERR_ABORTED$/.test(error)) check(false, `table arrows (scroll): ${error}`)
    log(`    ${Object.keys(sizes).length} sizes redrawn, ${seenEnds.size} different layouts of the ends; states ${Object.keys(states).join(", ")}; scrolled row: ${startsBefore} → ${startsAfter}; motion ${moving.length} animations, none under less motion`)
    await context.close()
  } finally {
    await arrowBrowser.close()
  }
  return results
}

/** The table's motion has settled (prompt 44): nothing of it moves - before reading places a travelling card would blur. */
async function motionSettled(page: Page): Promise<void> {
  await page.waitForFunction(() => document.querySelector('[data-slot="table-motion"][data-moving]') === null, undefined, { timeout: 5_000 }).catch(() => undefined)
}

/** The recorded run of consecutive real states (prompt 44, src/test/table-sequence.ts): how many steps it has. */
function motionSequenceSteps(): number {
  return (JSON.parse(fs.readFileSync(path.join(root, "src/test/fixtures/table-sequence.json"), "utf8")) as { steps: unknown[] }).steps.length
}

/**
 * Moments of the recorded run whose motion the image sequence shows (prompt 44): a draw, a land onto its pile,
 * combat damage and life, the AI's creature, a spell cast with damage, its resolution - found in Forge's states by
 * what happens (as src/test/table-sequence.ts SEQUENCE_STEPS), never by number: the bridge coalesces states within
 * 120 ms, so a new recording of the same game can have more or fewer of them (prompt 47).
 */
function motionShots(): readonly number[] {
  interface Card { readonly id?: number; readonly tapped?: boolean }
  interface Step { readonly state: { readonly players: readonly { readonly me: boolean; readonly life: number; readonly zones: Record<string, readonly Card[]> }[]; readonly stack: readonly { readonly card: Card | null }[] }; readonly events: readonly { readonly kind: string }[] }
  const steps = (JSON.parse(fs.readFileSync(path.join(root, "src/test/fixtures/table-sequence.json"), "utf8")) as { steps: Step[] }).steps
  const zoneOf = (index: number, id: number) => {
    const state = steps[index]!.state
    for (const player of state.players) for (const [zone, cards] of Object.entries(player.zones)) if (cards.some((card) => card.id === id)) return `${player.me ? "me" : "ai"}:${zone}`
    return state.stack.some((item) => item.card?.id === id) ? "stack" : null
  }
  const aiLife = (index: number) => steps[index]!.state.players.find((player) => !player.me)!.life
  const first = (from: number, test: (index: number) => boolean) => {
    for (let index = Math.max(1, from); index < steps.length; index++) if (test(index)) return index
    throw new Error("the recorded motion sequence lacks a moment of its image sequence")
  }
  const draw = first(1, (i) => zoneOf(i, 27) === "me:hand" && zoneOf(i - 1, 27) !== "me:hand")
  const land = first(1, (i) => zoneOf(i - 1, 33) === "me:hand" && zoneOf(i, 33) === "me:battlefield")
  const lifeLoss = first(1, (i) => aiLife(i) < aiLife(i - 1))
  const aiCreature = first(lifeLoss + 1, (i) => steps[i]!.events.some((event) => event.kind === "STACK_RESOLVE"))
  const onStack = first(aiCreature + 1, (i) => zoneOf(i, 14) === "stack" && zoneOf(i - 1, 14) !== "stack")
  const dies = first(onStack, (i) => zoneOf(i, 55) === "me:graveyard" && zoneOf(i - 1, 55) !== "me:graveyard")
  return [draw, land, lifeLoss, aiCreature, onStack, dies]
}

/**
 * The table's motion (prompt 44, docs/design/SPIELTISCH.md §8) in real Chrome on Forge's consecutive real states (the
 * harness' `sequence=first-attack`): at the phone's size every change of state moves what Forge changed - cards
 * travelling (library → hand, hand → battlefield, stack → graveyard, battlefield → graveyard), turning, shifting,
 * damage, life, the Zauberchronik's entries, the phases' gold, the main button's shimmer - with Web Animations of
 * transform and opacity only. A click during a travel hits the card at its new place (the card view opens); a further
 * state cancels what runs, a state before the motion started skips it; under less motion - the device's and the
 * player's - nothing moves. With 4x CPU throttling at 412 x 915 the whole run causes no long task over 200 ms; the
 * frame rate during the motions and the motion's own work are the measurement. The image sequence (slowed down 20x)
 * goes into the report's screens for the comparison in Seafile.
 */
async function tableMotion(executablePath: string, base: string): Promise<Record<string, unknown>> {
  log("  table motion (travels, turns, effects, clicks, stops, less motion, cost)")
  const motionBrowser = await launchBrowser(executablePath)
  const results: Record<string, unknown> = {}
  const steps = motionSequenceSteps()
  const open = async (page: Page, step: number) => {
    await page.goto(new URL(`/scripts/e2e/table-harness.html?sequence=first-attack&step=${step}`, base).href, { waitUntil: "domcontentloaded", timeout: 300_000 })
    await page.locator('[data-harness="table"]').waitFor({ timeout: 300_000 })
    // The pictures of the first state loaded (the ghosts copy them): no placeholder left, every picture loaded or failed.
    await page
      .waitForFunction(() => {
        const board = document.querySelector('[data-slot="game-board"]')
        return board !== null && board.querySelector('[data-slot="skeleton"]') === null && [...board.querySelectorAll('[data-slot="card-picture"]')].every((picture) => picture.getAttribute("data-state") !== "loading")
      }, undefined, { timeout: 30_000 })
      .catch(() => undefined)
  }
  /** Shows a step and waits for the frame the motion reads the new layout in; what that state started. */
  const show = (page: Page, step: number) =>
    page.evaluate(
      (n) =>
        new Promise<{ last: string; states: number; moving: boolean; animations: { properties: string[]; target: string }[] }>((resolve) => {
          const layer = () => document.querySelector<HTMLElement>('[data-slot="table-motion"]')!
          const before = Number(layer().dataset["states"] ?? 0)
          ;(window as unknown as { __openmanaShowStep: (n: number) => void }).__openmanaShowStep(n)
          // The motion reads the new layout in the frame after the state (two frames); on a busy machine that frame may
          // come later - wait until the layer counted the new state (at most 120 frames), then read what it started.
          const settled = (frames: number, done: () => void) => (Number(layer().dataset["states"] ?? 0) > before || frames >= 120 ? done() : requestAnimationFrame(() => settled(frames + 1, done)))
          requestAnimationFrame(() =>
            requestAnimationFrame(() => settled(0, () => {
              const own = document.getAnimations().filter((animation) => !(animation instanceof CSSAnimation) && !(animation instanceof CSSTransition))
              resolve({
                last: layer().dataset["last"] ?? "",
                states: Number(layer().dataset["states"] ?? 0),
                moving: layer().hasAttribute("data-moving"),
                animations: own.map((animation) => {
                  const effect = animation.effect as KeyframeEffect
                  const properties = [...new Set(effect.getKeyframes().flatMap((frame) => Object.keys(frame).filter((key) => !["offset", "computedOffset", "easing", "composite"].includes(key))))]
                  const target = effect.target as Element | null
                  return { properties, target: `${target?.className ?? ""}${effect.pseudoElement ?? ""}`.slice(0, 60) }
                }),
              })
            })),
          )
        }),
      step,
    )
  try {
    const context = await newContext(motionBrowser, VIEWPORTS[0]!)
    const page = await context.newPage()
    const pageLog = watch(page)

    // 1. The whole run: what each state moved, and only transform and opacity.
    await open(page, 0)
    const kinds: Record<string, number> = {}
    const perStep: Record<string, string> = {}
    for (let step = 1; step < steps; step++) {
      const moved = await show(page, step)
      perStep[step] = moved.last
      for (const part of moved.last.match(/[a-z-]+ \d+/g) ?? []) {
        const [name, count] = part.split(" ")
        kinds[name!] = (kinds[name!] ?? 0) + Number(count)
      }
      for (const animation of moved.animations) check(animation.properties.every((property) => property === "transform" || property === "opacity"), `table motion (step ${step}): ${animation.target} animates ${animation.properties.join(", ")}`)
      await motionSettled(page)
      const leftovers = await page.evaluate(() => document.querySelectorAll(".table-motion-ghost, .table-motion-moving").length)
      check(leftovers === 0, `table motion (step ${step}): ${leftovers} ghosts or moving parts left after the motion`)
    }
    for (const [kind, least] of Object.entries({ travel: 4, shift: 3, turn: 2, "to-pile": 2, dissolve: 1, "entry-glide": 1, flash: 1, shake: 1, "life-loss": 1, phase: 3, shimmer: 1 })) check((kinds[kind] ?? 0) >= least, `table motion: ${kinds[kind] ?? 0} × ${kind} over the run, expected at least ${least} ${JSON.stringify(kinds)}`)
    results["run"] = { steps: steps - 1, kinds, perStep }

    // 2. A click while the drawn card travels (the motion slowed down 10x): it hits the card at its new place, the card view opens.
    const cdp = await context.newCDPSession(page)
    await cdp.send("Animation.enable")
    await open(page, 0)
    await cdp.send("Animation.setPlaybackRate", { playbackRate: 0.1 })
    await show(page, 1)
    const target = await page.evaluate(() => {
      const card = document.querySelector<HTMLElement>('[data-area="hand"] [data-card="27"]')!
      const box = card.getBoundingClientRect()
      const x = box.left + box.width / 2
      const y = box.top + box.height * 0.6
      const hit = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-card]")?.dataset["card"] ?? null
      return { x, y, hit, moving: document.querySelector('[data-slot="table-motion"]')!.hasAttribute("data-moving"), ghosts: document.querySelectorAll(".table-motion-ghost").length }
    })
    check(target.moving && target.ghosts > 0, `table motion: the drawn card does not travel ${JSON.stringify(target)}`)
    check(target.hit === "27", `table motion: a point on the travelling card's new place hits ${target.hit} ${JSON.stringify(target)}`)
    await page.mouse.click(target.x, target.y)
    const viewed = await page.getByRole("dialog").waitFor({ timeout: 5_000 }).then(() => true, () => false)
    const stillMoving = await page.evaluate(() => document.querySelector('[data-slot="table-motion"]')!.hasAttribute("data-moving"))
    check(viewed, "table motion: a click on the travelling card did not open its card view")
    results["click"] = { ...target, viewed, duringMotion: stillMoving }
    await page.keyboard.press("Escape")
    await cdp.send("Animation.setPlaybackRate", { playbackRate: 1 })
    await motionSettled(page)

    // 3. A further state stops what runs; a state before the motion started skips it.
    await open(page, 0)
    await cdp.send("Animation.setPlaybackRate", { playbackRate: 0.1 })
    const stopped = await page.evaluate(
      () =>
        new Promise<{ running: number; cancelled: number; ghostsAfter: number }>((resolve) => {
          const go = (window as unknown as { __openmanaShowStep: (n: number) => void }).__openmanaShowStep
          go(1)
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              const first = document.getAnimations().filter((animation) => !(animation instanceof CSSAnimation) && !(animation instanceof CSSTransition) && animation.playState === "running")
              go(2)
              // The next frame: the new state is on the table (React renders it first), its own motion not yet started.
              requestAnimationFrame(() => resolve({ running: first.length, cancelled: first.filter((animation) => animation.playState === "idle").length, ghostsAfter: document.querySelectorAll(".table-motion-ghost").length }))
            }),
          )
        }),
    )
    check(stopped.running > 0 && stopped.cancelled === stopped.running && stopped.ghostsAfter === 0, `table motion: a further state did not stop what ran ${JSON.stringify(stopped)}`)
    await cdp.send("Animation.setPlaybackRate", { playbackRate: 1 })
    await motionSettled(page)
    const skipped = await page.evaluate(
      () =>
        new Promise<{ before: number; after: number }>((resolve) => {
          const layer = document.querySelector<HTMLElement>('[data-slot="table-motion"]')!
          const before = Number(layer.dataset["states"] ?? 0)
          const go = (window as unknown as { __openmanaShowStep: (n: number) => void }).__openmanaShowStep
          go(3)
          // The next state before the frame the motion reads in: only one motion runs.
          setTimeout(() => go(4), 0)
          setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve({ before, after: Number(layer.dataset["states"] ?? 0) }))), 0)
        }),
    )
    check(skipped.after - skipped.before === 1, `table motion: two states before one frame ran ${skipped.after - skipped.before} motions ${JSON.stringify(skipped)}`)
    results["stop"] = { stopped, skipped }
    await motionSettled(page)

    // 4. Less motion - the device's, then the player's: nothing moves, nothing is copied.
    const still = async (step: number) => {
      const moved = await show(page, step)
      const ghosts = await page.evaluate(() => document.querySelectorAll(".table-motion-ghost").length)
      return { animations: moved.animations.length, ghosts, moving: moved.moving }
    }
    await open(page, 0)
    await page.emulateMedia({ reducedMotion: "reduce" })
    const device = await still(1)
    await page.emulateMedia({ reducedMotion: "no-preference" })
    await page.evaluate(() => document.documentElement.setAttribute("data-reduced-motion", ""))
    const setting = await still(2)
    await page.evaluate(() => document.documentElement.removeAttribute("data-reduced-motion"))
    for (const [who, facts] of Object.entries({ device, setting })) check(facts.animations === 0 && facts.ghosts === 0 && !facts.moving, `table motion: it moves under less motion (${who}) ${JSON.stringify(facts)}`)
    results["lessMotion"] = { device, setting }

    // 5. The image sequence: the key moments, slowed down 20x, three pictures each and one at rest (phone; a few on the desktop).
    const shots: string[] = []
    const sequence = async (shotPage: Page, session: typeof cdp, size: string, moments: readonly number[]) => {
      for (const step of moments) {
        await open(shotPage, step - 1)
        await session.send("Animation.setPlaybackRate", { playbackRate: 0.05 })
        await show(shotPage, step)
        for (const [index, wait] of [0, 1500, 1500].entries()) {
          if (wait > 0) await shotPage.waitForTimeout(wait)
          const name = `motion-${size}-step${String(step).padStart(2, "0")}-${index + 1}.png`
          await shotPage.screenshot({ path: path.join(reportDir, "screens", name) })
          shots.push(name)
        }
        await session.send("Animation.setPlaybackRate", { playbackRate: 1 })
        await motionSettled(shotPage)
        const name = `motion-${size}-step${String(step).padStart(2, "0")}-4-rest.png`
        await shotPage.screenshot({ path: path.join(reportDir, "screens", name) })
        shots.push(name)
      }
    }
    await sequence(page, cdp, "phone", motionShots())
    results["shots"] = shots

    // 6. Cost: the whole run with 4x CPU throttling at 412 x 915, with the motion and under less motion (the same states,
    // nothing moving) side by side - long tasks, long frames, the motion's own work, the frame rate while it moves. On the
    // dev server React renders in its slow development mode; the run without motion is the comparison, the motion's own
    // work the part it adds (the production build in a real game: scripts/readiness/matches.ts --cpu-throttle 4).
    const costRun = async (reduced: boolean) => {
      await open(page, 0)
      if (reduced) await page.evaluate(() => document.documentElement.setAttribute("data-reduced-motion", ""))
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 })
      await page.evaluate(() => {
        const w = window as unknown as { __longTasks: number[]; __frames: number[]; __motionWork: number[]; __observer?: PerformanceObserver }
        w.__longTasks = []
        w.__frames = []
        w.__motionWork = []
        w.__observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.entryType === "longtask") w.__longTasks.push(entry.duration)
            else if (entry.entryType === "long-animation-frame") w.__frames.push(entry.duration)
            else if (entry.name === "openmana:table-motion") w.__motionWork.push(entry.duration)
          }
        })
        w.__observer.observe({ entryTypes: ["longtask", "long-animation-frame", "measure"] })
      })
      const rates: { step: number; fps: number; last: string }[] = []
      for (let step = 1; step < steps; step++) {
        const rate = await page.evaluate(
          (n) =>
            new Promise<{ fps: number; last: string }>((resolve) => {
              ;(window as unknown as { __openmanaShowStep: (n: number) => void }).__openmanaShowStep(n)
              const start = performance.now()
              let frames = 0
              const tick = (now: number) => {
                frames++
                if (now - start < 400) requestAnimationFrame(tick)
                else resolve({ fps: Math.round((frames / ((now - start) / 1000)) * 10) / 10, last: document.querySelector<HTMLElement>('[data-slot="table-motion"]')!.dataset["last"] ?? "" })
              }
              requestAnimationFrame(tick)
            }),
          step,
        )
        rates.push({ step, ...rate })
        await motionSettled(page)
      }
      await page.waitForTimeout(500)
      const measured = await page.evaluate(() => {
        const w = window as unknown as { __longTasks: number[]; __frames: number[]; __motionWork: number[]; __observer?: PerformanceObserver }
        w.__observer?.disconnect()
        document.documentElement.removeAttribute("data-reduced-motion")
        return { longTasks: w.__longTasks.map(Math.round), frames: w.__frames.map(Math.round), motionWork: w.__motionWork.map((duration) => Math.round(duration * 10) / 10) }
      })
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 })
      const travelling = rates.filter((rate) => /travel|to-pile/.test(rate.last))
      const fps = travelling.map((rate) => rate.fps).sort((a, b) => a - b)
      return {
        ...measured,
        longest: Math.max(0, ...measured.longTasks),
        over200: measured.longTasks.filter((duration) => duration > 200).length,
        longestFrame: Math.max(0, ...measured.frames),
        longestMotionWork: Math.max(0, ...measured.motionWork),
        fpsWhileTravelling: { min: fps[0] ?? null, median: fps[Math.floor(fps.length / 2)] ?? null, steps: travelling.map((rate) => [rate.step, rate.fps]) },
        fpsAll: rates.map((rate) => [rate.step, rate.fps]),
      }
    }
    const withMotion = await costRun(false)
    const withoutMotion = await costRun(true)
    check(withMotion.motionWork.length > 0 && withMotion.longestMotionWork < 50, `table motion: the motion's own work took ${withMotion.longestMotionWork} ms for a state (4x CPU, ${withMotion.motionWork.length} states)`)
    check(withoutMotion.motionWork.length === 0, "table motion: the motion worked under less motion")
    results["performance"] = { viewport: "412x915", throttling: 4, changes: steps - 1, withMotion, withoutMotion }
    log(`    run: ${JSON.stringify(kinds)}; click during a travel hits ${target.hit} (card view ${viewed}); stop ${JSON.stringify(stopped)}, skip ${JSON.stringify(skipped)}; less motion ${JSON.stringify({ device, setting })}; 4x CPU 412x915 (dev server): long tasks with motion ${JSON.stringify(withMotion.longTasks)} (longest ${withMotion.longest} ms, frame ${withMotion.longestFrame} ms), without ${JSON.stringify(withoutMotion.longTasks)} (longest ${withoutMotion.longest} ms, frame ${withoutMotion.longestFrame} ms); motion work ${JSON.stringify(withMotion.motionWork)} ms; fps while travelling min ${withMotion.fpsWhileTravelling.min} median ${withMotion.fpsWhileTravelling.median} (without motion: ${withoutMotion.fpsWhileTravelling.min}/${withoutMotion.fpsWhileTravelling.median}); ${shots.length} pictures`)
    for (const error of pageLog.errors) if (!/^\[requestfailed\] https:\/\/cards\.scryfall\.io\/.* net::ERR_ABORTED$/.test(error)) check(false, `table motion: ${error}`)
    await cdp.detach()
    await context.close()

    // The desktop (breit): the moments of the spell, its resolution and the land.
    const desktop = await newContext(motionBrowser, VIEWPORTS[2]!)
    const wide = await desktop.newPage()
    const wideLog = watch(wide)
    const wideCdp = await desktop.newCDPSession(wide)
    await wideCdp.send("Animation.enable")
    const before = shots.length
    const [, landShot, , , castShot, resolveShot] = motionShots()
    await sequence(wide, wideCdp, "desktop", [landShot!, castShot!, resolveShot!])
    results["shotsDesktop"] = shots.slice(before)
    for (const error of wideLog.errors) if (!/^\[requestfailed\] https:\/\/cards\.scryfall\.io\/.* net::ERR_ABORTED$/.test(error)) check(false, `table motion (desktop): ${error}`)
    await wideCdp.detach()
    await desktop.close()
  } finally {
    await motionBrowser.close()
  }
  return results
}

/**
 * The foldable's sizes (prompt 38, FOLD_VIEWPORTS): closed, open upright and open turned, every recorded and built
 * scene in the real table as at the eight sizes - the page never scrolls, every region where its layout puts it
 * (checkTableFits), pictures, card targets, the decision's controls touch-sized, axe-core. The screenshots are the
 * image comparison's pictures of the foldable.
 */
async function tableFoldSizes(executablePath: string, base: string): Promise<Record<string, unknown>> {
  const results: Record<string, unknown> = {}
  for (const viewport of FOLD_VIEWPORTS) {
    log(`  ${viewport.name} (${viewport.width}x${viewport.height}, touch): every scene`)
    const foldBrowser = await launchBrowser(executablePath)
    const context = await newContext(foldBrowser, viewport)
    const scenes: Record<string, unknown> = {}
    try {
      const runs = [...TABLE_SCENES.map((scene) => ({ scene: scene as string, built: null as string | null })), ...BUILT_SCENES.map((built) => ({ scene: built === "block-order" ? "block-multiple" : "main-phase", built: built as string | null }))]
      for (const { scene, built } of runs) {
        const name = built === null ? scene : `built:${built}`
        const label = `game table (${viewport.name}, ${name})`
        // A fresh page per scene, as at the eight sizes.
        const page = await context.newPage()
        const pageLog = watch(page)
        await page.goto(new URL(`/scripts/e2e/table-harness.html?scene=${scene}${built === null ? "" : `&built=${built}`}`, base).href, { waitUntil: "domcontentloaded", timeout: 300_000 })
        await page.locator('[data-harness="table"]').waitFor({ timeout: 300_000 })
        // The harness's notice of the card data set up goes first (as in openScene): it is no part of the scene.
        await page.waitForFunction(() => document.querySelector("[data-sonner-toast]") === null, undefined, { timeout: 15_000 }).catch(() => undefined)
        const layout = await checkTableFits(page, label)
        const pictures = await tablePictures(page, label)
        const cards = await cardTargets(page, label)
        const faces = await cardFaces(page, label)
        const hand = await handFacts(page, label)
        const strips = await stripFacts(page, label, viewport.touch)
        const panels = await panelFacts(page, label, built === null ? scene : null, built === null ? recordedStackIds(scene) : null)
        const decision = await decisionFits(page, label, viewport)
        const arrows = await arrowFacts(page, label, scene)
        const keyboard = built === null && KEYBOARD_SCENES.includes(scene) ? await tableKeyboardTour(page, label) : null
        const axe = await accessibility(page, label)
        await page.screenshot({ path: path.join(reportDir, "screens", `table-${viewport.name}-${built === null ? scene : `built-${built}`}.png`) })
        scenes[name] = { areas: layout["areas"], arrangement: layout["arrangement"], pictures, cards, faces, hand, strips, panels, decision, arrows, keyboard, axe }
        for (const error of pageLog.errors) check(false, `${label}: ${error}`)
        await page.close()
      }
      // The fanned hand with many cards and a thumb (prompt 42), also on the foldable.
      const page = await context.newPage()
      const pageLog = watch(page)
      await openScene(page, base, "opening", `&hand=${FAN_CARDS}`)
      const fanLabel = `game table (${viewport.name}, hand of ${FAN_CARDS})`
      scenes["hand"] = { facts: await handFacts(page, fanLabel), gestures: await handGestures(page, fanLabel, viewport) }
      for (const error of pageLog.errors) check(false, `${fanLabel}: ${error}`)
      await page.close()
      // Dragging hand cards onto the battlefield (prompt 46), also on the foldable.
      const dragPage = await context.newPage()
      const dragLog = watch(dragPage)
      await openScene(dragPage, base, "respond")
      const dragLabel = `game table (${viewport.name}, dragging)`
      scenes["drag"] = await handDrag(dragPage, dragLabel, viewport)
      for (const error of dragLog.errors) check(false, `${dragLabel}: ${error}`)
      await dragPage.close()
      // The card view in full screen (prompt 47), also on the foldable.
      const viewerLabel = `game table (${viewport.name}), card view`
      const viewerLogs: PageLog[] = []
      scenes["viewer"] = await cardViewer(async (name, query = "") => {
        const viewerPage = await context.newPage()
        viewerLogs.push(watch(viewerPage))
        await openScene(viewerPage, base, name, query)
        return viewerPage
      }, viewerLabel, viewport)
      for (const viewerLog of viewerLogs) for (const error of viewerLog.errors) check(false, `${viewerLabel}: ${error}`)
    } finally {
      await context.close()
      await foldBrowser.close()
    }
    results[viewport.name] = scenes
  }
  return results
}

/** Small protocol/UI checks. Inputs go to the harness recorder, not a simulated engine. */
async function blockInteractions(parent: Page, base: string, viewport: Viewport): Promise<Record<string, unknown>> {
  const label = `blocking (${viewport.name})`
  let page = await parent.context().newPage()
  let sceneLog: PageLog | null = null
  const results: Record<string, unknown> = {}
  const activate = async (locator: Locator) => viewport.touch ? locator.tap() : locator.click()
  let decision = page.getByRole("region", { name: "Entscheidung" })
  const confirm = async (name: string) => {
    await page.waitForTimeout(ARMED_AFTER_MS)
    await activate(decision.getByRole("button", { name, exact: true }))
  }
  // Isolate each dev-module navigation just like decision/layout scenes.
  // Parent stays open; each owned page keeps its request/error assertions.
  const sceneErrors = () => { for (const error of sceneLog?.errors ?? []) check(false, `${label}: ${error}`) }
  const scene = async (name: string, query = "") => {
    sceneErrors()
    await page.close()
    page = await parent.context().newPage()
    sceneLog = watch(page)
    decision = page.getByRole("region", { name: "Entscheidung" })
    await openScene(page, base, name, query)
  }
  try {
    await scene("block-start")
    check((await harnessAnswers(page)).length === 0, `${label}: answered on render`)
    // The board uses named regions; getByRole avoids a CSS dependency on the region's internal key.
    const blocker = page.getByRole("region", { name: "Dein Spielfeld" }).locator('button[data-card][data-mark="usable"]').first()
    const id = Number(await blocker.getAttribute("data-card"))
    await activate(blocker)
    await activate(blocker)
    const taps = await harnessTaps(page)
    check(taps.length === 1 && taps[0] === id, `${label}: double tap ${JSON.stringify(taps)}, expected [${id}]`)
    const other = page.getByRole("region", { name: "Spielfeld der Forge-KI" }).locator('button[data-card][data-mark="usable"]').first()
    const target = Number(await other.getAttribute("data-card"))
    await activate(other)
    check(JSON.stringify(await harnessTaps(page)) === JSON.stringify([id, target]), `${label}: attacker switch sends the wrong card`)
    check((await harnessAnswers(page)).length === 0, `${label}: assigning a block answered confirmation`)
    results["assign/switch/double-tap"] = await harnessTaps(page)
    await confirm("Nicht blocken")
    check(JSON.stringify((await harnessAnswers(page))[0]?.[1]) === JSON.stringify({ kind: "buttons", button: 1 }), `${label}: no-block confirmation`)

    await scene("block-multiple")
    const selected = page.getByRole("region", { name: "Dein Spielfeld" }).locator('button[data-card][data-mark="selected"]').first()
    const selectedId = Number(await selected.getAttribute("data-card"))
    if (viewport.touch) await touch(page, selected, { holdMs: ARMED_AFTER_MS })
    else await selected.click({ button: "right" })
    await page.getByRole("dialog").waitFor()
    check((await harnessTaps(page)).length === 0 && (await harnessAnswers(page)).length === 0, `${label}: inspecting a blocker sent input`)
    await page.getByRole("dialog").getByRole("button", { name: "Schließen", exact: true }).click()
    await activate(selected)
    check(JSON.stringify(await harnessTaps(page)) === JSON.stringify([selectedId]), `${label}: remove-assignment tap`)
    await confirm("Blocks bestätigen")
    check(JSON.stringify((await harnessAnswers(page))[0]?.[1]) === JSON.stringify({ kind: "buttons", button: 1 }), `${label}: double-block confirmation`)
    results["double-block"] = { taps: await harnessTaps(page), answers: await harnessAnswers(page) }

    await scene("block-multiple", "&built=block-order")
    check(await decision.getByRole("button", { name: "Blocks bestätigen", exact: true }).count() === 0, `${label}: block controls under blocking order request`)
    await activate(decision.getByRole("button", { name: /nach unten$/ }).first())
    await confirm("Bestätigen")
    check(JSON.stringify((await harnessAnswers(page))[0]?.[1]) === JSON.stringify({ kind: "order", order: [2, 1] }), `${label}: block order (built)`)
    results["block-order (built)"] = await harnessAnswers(page)

    await scene("damage")
    await activate(decision.getByRole("button", { name: "Bei Canyon Minotaur einen mehr", exact: true }))
    await activate(decision.getByRole("button", { name: "Bei Raging Goblin einen mehr", exact: true }))
    await confirm("Bestätigen")
    check(JSON.stringify((await harnessAnswers(page))[0]?.[1]) === JSON.stringify({ kind: "distribute", amounts: [1, 1] }), `${label}: real combat damage request`)
    results["damage"] = await harnessAnswers(page)
    return results
  } finally {
    sceneErrors()
    await page.close()
  }
}

/** Zone/card inspection in real Chrome; DFC substitution is explicitly built, inputs recorded only. */
async function zoneInteractions(parent: Page, base: string, viewport: Viewport): Promise<Record<string, unknown>> {
  const label = `zones (${viewport.name})`
  let page = await parent.context().newPage()
  let sceneLog: PageLog | null = null
  const results: Record<string, unknown> = {}
  const activate = async (locator: Locator) => viewport.touch ? locator.tap() : locator.click()
  let view = page.getByRole("dialog")
  const safe = async () => check((await harnessTaps(page)).length === 0 && (await harnessAnswers(page)).length === 0, `${label}: inspection sent an input`)
  // The zone view's switcher (2026-10-14): whose zones and which zone are radios of two toggle groups.
  const inspect = async (zone: string, player?: "Du" | "Forge-KI") => {
    await activate(page.getByRole("button", { name: "Zonen ansehen", exact: true }))
    await view.waitFor()
    if (player !== undefined) {
      const seat = view.getByRole("radio", { name: player, exact: true })
      if (await seat.getAttribute("aria-checked") !== "true") await activate(seat)
    }
    const choice = view.getByRole("radio", { name: zone, exact: true })
    if (await choice.getAttribute("aria-checked") !== "true") await activate(choice)
    await accessibility(page, `${label}: ${zone}`)
    const card = view.locator("button[data-card]").first()
    if (await card.count() > 0) {
      await activate(card)
      await view.getByRole("button", { name: "Schließen", exact: true }).waitFor()
      const next = view.getByRole("button", { name: "Nächste Karte", exact: true })
      if (await next.count() > 0 && await next.isEnabled()) await activate(next)
      await accessibility(page, `${label}: card from ${zone}`)
      const close = view.getByRole("button", { name: "Schließen", exact: true })
      const box = await close.boundingBox()
      check(box !== null && box.y >= 0 && box.y + box.height <= viewport.height + 1, `${label}: close button outside viewport`)
      await safe()
      await activate(close)
      await view.waitFor()
    }
    await activate(view.getByRole("button", { name: "Schließen", exact: true }))
    await view.waitFor({ state: "hidden" })
  }
  // Isolate each dev-module navigation just like decision/layout scenes.
  // Parent stays open; each owned page keeps its request/error assertions.
  // Switching zones and paging through cards drops pictures still loading (droppedPicture): Chrome's, not the page's.
  const sceneErrors = () => { for (const error of sceneLog?.errors ?? []) if (!droppedPicture(error)) check(false, `${label}: ${error}`) }
  const scene = async (name: string, query = "") => {
    sceneErrors()
    await page.close()
    page = await parent.context().newPage()
    sceneLog = watch(page)
    view = page.getByRole("dialog")
    await openScene(page, base, name, query)
  }
  try {
    await scene("main-phase")
    await inspect("Dein Friedhof: 6 Karten")
    await inspect("Friedhof der Forge-KI: 2 Karten", "Forge-KI")
    await inspect("Dein Exil: 0 Karten", "Du")
    results["graveyards/empty"] = true
    await scene("command-effects")
    await inspect("Dein Exil: 1 Karte", "Du")
    await inspect("Deine Kommandozone: 2 Karten", "Du")
    results["exile/command"] = true
    await scene("stack")
    await inspect("Stapel, gemeinsam: 1 Eintrag")
    results["stack"] = true
    await scene("commander-late")
    // Forge's real battlefield piles: choose one whose caption counts at least two.
    const pileIds = await page.evaluate(() => [...document.querySelectorAll<HTMLButtonElement>('button[data-card]')].filter((b) => /, \d+ Karten(?:,|$)/.test(b.getAttribute("aria-label") ?? "")).map((b) => b.dataset["card"]))
    if (pileIds.length > 0) {
      const target = page.locator(`button[data-card="${pileIds[0]}"]`)
      if (viewport.touch) await touch(page, target, { holdMs: ARMED_AFTER_MS })
      else await target.click({ button: "right" })
      await view.waitFor()
      await activate(view.getByRole("button", { name: "Nächste Karte", exact: true }))
      await safe()
      await activate(view.getByRole("button", { name: "Schließen", exact: true }))
    } else check(false, `${label}: recorded battlefield has no pile to browse`)
    results["pile"] = true
    for (const presentation of ["dfc", "fallback"]) {
      await scene("main-phase", `&presentation=${presentation}`)
      const hand = page.getByRole("region", { name: "Deine Hand", exact: true })
      await activate(hand.locator("button[data-card]").first())
      await view.waitFor()
      // One button turns the card (prompt 47); what is shown is the other side's picture or text.
      const turn = view.getByRole("button", { name: /^Umdrehen/ })
      await turn.waitFor()
      await activate(turn)
      await page.waitForFunction(() => [...document.querySelectorAll('[role="dialog"] img')].every((img) => (img as HTMLImageElement).complete))
      await safe()
      await accessibility(page, `${label}: ${presentation} (built)`)
      const action = view.getByRole("button", { name: "Spiele ein Land", exact: true })
      const box = await action.boundingBox()
      check(box !== null && box.y >= 0 && box.y + box.height <= viewport.height + 1, `${label}: viewer action outside viewport`)
      const description = await view.evaluate((node) => document.getElementById(node.getAttribute("aria-describedby") ?? "")?.textContent ?? "")
      check(description.includes("Du siehst die Kartenseite"), `${label}: second face not shown ("${description.slice(0, 120)}")`)
      if (presentation === "dfc") check((await view.locator("img").first().getAttribute("src"))?.includes("/back/") === true, `${label}: DFC back picture`)
      if (presentation === "fallback") check(description.includes("englisch, kein deutscher Text verfügbar"), `${label}: English fallback not marked`)
      await page.screenshot({ path: path.join(reportDir, "screens", `viewer-${viewport.name}-${presentation}.png`) })
      await activate(view.getByRole("button", { name: "Schließen", exact: true }))
      results[`${presentation} (built)`] = true
    }
    return results
  } finally {
    sceneErrors()
    await page.close()
  }
}

// ── 13. The ORYX cloud on OpenMana's real address ─────────────────────────

const REAL_ORIGIN = "https://openmana.oryx.quest"
const SUPABASE = "https://fellumrfugohnnvtxxye.supabase.co"
const STAND_IN_CLIENT = "00000000-0000-4000-8000-00000000c11e"

interface StandInRow {
  revision: number
  save_version: number
  save_data: unknown
  data_hash: string
  summary: unknown
  playtime_ms: number | null
  device_label: string | null
  updated_at: string
  deleted_at: string | null
}

/**
 * A stand-in for the ORYX cloud as the SDK reaches it - Supabase's OAuth
 * endpoints (the consent page only remembers the PKCE challenge; the token
 * exchange checks the verifier against it), the games table, the client
 * config, cloud_saves and oryx_put_save with its revision check - answered
 * with Supabase's CORS headers, so Chrome applies COEP to them as to the real
 * one. Nothing reaches the real ORYX.
 */
function standInCloud(): {
  readonly rows: Map<string, StandInRow>
  readonly calls: string[]
  readonly uploads: Record<string, unknown>[]
  /** The access token the stand-in hands out (a device that connected before keeps it). */
  readonly token: string
  handle(route: Route): Promise<void>
} {
  const rows = new Map<string, StandInRow>()
  const calls: string[] = []
  const uploads: Record<string, unknown>[] = []
  let challenge: string | null = null
  const token = ["{\"alg\":\"ES256\"}", JSON.stringify({ sub: "00000000-0000-4000-8000-0000000000a1", email: "spieler@example.invalid", exp: Math.floor(Date.now() / 1000) + 3600 }), "sig"]
    .map((part, i) => (i < 2 ? Buffer.from(part).toString("base64url") : part))
    .join(".")
  const cors = {
    "access-control-allow-origin": REAL_ORIGIN,
    "access-control-allow-headers": "apikey, authorization, content-type",
    "access-control-allow-methods": "GET, POST, OPTIONS",
    vary: "Origin",
  }
  async function handle(route: Route): Promise<void> {
    const request = route.request()
    const url = new URL(request.url())
    if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors })
    calls.push(`${request.method()} ${url.pathname}`)
    const json = (status: number, body: unknown) => route.fulfill({ status, headers: { ...cors, "content-type": "application/json" }, body: JSON.stringify(body) })
    if (url.pathname === "/auth/v1/oauth/authorize") {
      challenge = url.searchParams.get("code_challenge")
      return route.fulfill({ status: 200, headers: { "content-type": "text/html; charset=utf-8" }, body: "<!doctype html><title>ORYX</title><p>Zustimmung (Stand-in)</p>" })
    }
    // The browser asks the consent page's site for its icon.
    if (url.pathname === "/favicon.ico") return route.fulfill({ status: 204 })
    if (url.pathname === "/rest/v1/games") return json(200, [{ oauth_client_id: STAND_IN_CLIENT, active: true }])
    if (url.pathname === "/auth/v1/oauth/token") {
      const form = new URLSearchParams(request.postData() ?? "")
      const verified = createHash("sha256").update(form.get("code_verifier") ?? "").digest("base64url") === challenge
      if (form.get("grant_type") !== "authorization_code" || form.get("code") !== "e2e-code" || form.get("client_id") !== STAND_IN_CLIENT || !verified) {
        return json(400, { error: "invalid_grant" })
      }
      return json(200, { access_token: token, refresh_token: "e2e-refresh", expires_in: 3600, token_type: "bearer" })
    }
    if (url.pathname === "/auth/v1/logout") return route.fulfill({ status: 204, headers: cors })
    if (request.headers()["authorization"] !== `Bearer ${token}`) return json(401, { message: "JWT expired" })
    if (url.pathname === "/rest/v1/rpc/oryx_client_config") return json(200, { ok: true, sync_enabled: true, max_slots: 2, max_save_bytes: 1_048_576 })
    if (url.pathname === "/rest/v1/rpc/oryx_add_playtime") return json(200, { ok: true })
    // Since ORYX SDK 1.1.0 the play time is reported as a device's total.
    if (url.pathname === "/rest/v1/rpc/oryx_report_playtime") return json(200, { ok: true })
    if (url.pathname === "/rest/v1/cloud_saves") {
      const row = rows.get((url.searchParams.get("slot") ?? "").replace(/^eq\./, ""))
      return json(200, row ? [row] : [])
    }
    if (url.pathname === "/rest/v1/rpc/oryx_put_save") {
      const body = request.postDataJSON() as Record<string, unknown>
      const slot = String(body["p_slot"])
      const row = rows.get(slot)
      if ((row?.revision ?? 0) !== body["p_base_revision"]) return json(200, { ok: false, error: "conflict", revision: row?.revision ?? 0 })
      const next: StandInRow = {
        revision: (row?.revision ?? 0) + 1,
        save_version: Number(body["p_save_version"]),
        save_data: body["p_data"],
        data_hash: String(body["p_data_hash"]),
        summary: body["p_summary"] ?? null,
        playtime_ms: null,
        device_label: typeof body["p_device_label"] === "string" ? body["p_device_label"] : null,
        updated_at: new Date().toISOString(),
        deleted_at: null,
      }
      rows.set(slot, next)
      uploads.push(body["p_data"] as Record<string, unknown>)
      return json(200, { ok: true, revision: next.revision })
    }
    return json(404, { message: `not in the stand-in: ${request.method()} ${url.pathname}` })
  }
  return { rows, calls, uploads, token, handle }
}

/**
 * The build as OpenMana's real address serves it: Playwright answers every
 * request to https://openmana.oryx.quest from the running preview (with its
 * COOP/COEP headers), so the ORYX SDK is active exactly as on the real site.
 */
async function servedAsReal(context: BrowserContext, base: string): Promise<void> {
  await context.route(`${REAL_ORIGIN}/**`, async (route) => {
    const url = new URL(route.request().url())
    const response = await route.fetch({ url: new URL(`${url.pathname}${url.search}`, base).href })
    await route.fulfill({ response })
  })
}

async function oryxCloud(browser: Browser, base: string): Promise<void> {
  log("ORYX cloud (OpenMana's real address, a stand-in ORYX cloud)")
  const results: Record<string, unknown> = {}
  const cloud = standInCloud()
  // A collection another device of the player saved: one deck and the AI profile.
  const fromThere = sampleBackup(1, "Aus der Cloud")
  const cloudDeck = (gunzipSync(fromThere.bytes).toString("utf8").trim().split("\n").map((line) => JSON.parse(line) as Record<string, unknown>).find((line) => line["store"] === "decks")?.["record"]) as Record<string, unknown>
  cloud.rows.set("collection", {
    revision: 4,
    save_version: SCHEMA_VERSION,
    save_data: { schemaVersion: SCHEMA_VERSION, decks: [cloudDeck], deckTombstones: [], settings: [{ key: "ai.profile", value: { kind: "random" }, updatedAt: "2026-09-01T10:00:00.000Z" }] },
    data_hash: "from-another-device",
    summary: { Decks: 1 },
    playtime_ms: null,
    device_label: "Android · ORYX-App",
    updated_at: "2026-09-25T10:00:00.000Z",
    deleted_at: null,
  })
  const narrow: Viewport = { name: "narrow phone", width: 360, height: 780, touch: true, scale: 3 }
  for (const viewport of [VIEWPORTS[0]!, narrow]) {
    const context = await newContext(browser, viewport)
    await servedAsReal(context, base)
    await context.route(`${SUPABASE}/**`, (route) => cloud.handle(route))
    const page = await context.newPage()
    const pageLog = watch(page)
    try {
      if (viewport === narrow) {
        // A narrow phone: the card of a guest fits, and its button stays a touch target.
        await page.goto(`${REAL_ORIGIN}/settings`, { waitUntil: "networkidle" })
        const card = page.getByRole("region", { name: "ORYX-Cloud" })
        await card.getByText("ORYX-Cloud: nicht verbunden").waitFor()
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
        const button = await card.getByRole("button", { name: "Mit ORYX verbinden" }).boundingBox()
        const cardBox = await card.boundingBox()
        check(overflow <= 0, `oryx: the settings page overflows a 360 px phone by ${overflow}px`)
        check(button !== null && cardBox !== null && button.x + button.width <= cardBox.x + cardBox.width, `oryx: the connect button runs out of its card at 360 px ${JSON.stringify({ button, cardBox })}`)
        check((button?.height ?? 0) >= 44, `oryx: the connect button is ${button?.height}px high`)
        await card.scrollIntoViewIfNeeded()
        await page.screenshot({ path: path.join(reportDir, "screens", "narrow-phone-settings-oryx-guest.png") })
        // The same phone as a device that connected before: the longer button fits as well.
        await page.evaluate(
          (access) =>
            localStorage.setItem(
              "oryx.openmana.auth",
              JSON.stringify({ access, refresh: "e2e-refresh", expiresAt: Date.now() + 3_600_000, user: { id: "00000000-0000-4000-8000-0000000000a1", email: "spieler@example.invalid" } }),
            ),
          cloud.token,
        )
        await page.reload({ waitUntil: "networkidle" })
        const disconnect = card.getByRole("button", { name: "Verbindung auf diesem Gerät trennen" })
        await disconnect.waitFor()
        await card.getByText(/^ORYX-Cloud: verbunden/).waitFor()
        const connectedOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
        const disconnectBox = await disconnect.boundingBox()
        const connectedCard = await card.boundingBox()
        check(connectedOverflow <= 0, `oryx: the connected card overflows a 360 px phone by ${connectedOverflow}px`)
        check(
          disconnectBox !== null && connectedCard !== null && disconnectBox.x + disconnectBox.width <= connectedCard.x + connectedCard.width,
          `oryx: the disconnect button runs out of its card at 360 px ${JSON.stringify({ disconnectBox, connectedCard })}`,
        )
        check((disconnectBox?.height ?? 0) >= 44, `oryx: the disconnect button is ${disconnectBox?.height}px high`)
        await card.scrollIntoViewIfNeeded()
        await page.screenshot({ path: path.join(reportDir, "screens", "narrow-phone-settings-oryx-connected.png") })
        results["narrow"] = { overflow, button, connectedOverflow, disconnect: disconnectBox }
        for (const error of pageLog.errors) check(false, `oryx (narrow phone): ${error}`)
        continue
      }

      // 1. A guest with a deck of their own: the card, and not one request to the cloud.
      await page.goto(`${REAL_ORIGIN}/settings`, { waitUntil: "networkidle" })
      const local = await openLocalData(page, REAL_ORIGIN)
      const ownDecks = sampleBackup(1, "Nur hier")
      await chooseBackup(local, "eigene-decks.jsonl.gz", ownDecks.bytes)
      await page.getByRole("dialog", { name: "Sicherung laden" }).getByRole("button", { name: "Zusammenführen", exact: true }).click()
      await page.getByText("Sicherung geladen").waitFor()
      const card = page.getByRole("region", { name: "ORYX-Cloud" })
      await card.getByText("ORYX-Cloud: nicht verbunden").waitFor()
      check(await card.getByText("Nicht verbunden", { exact: true }).isVisible(), "oryx: the guest badge is missing")
      check(cloud.calls.length === 0, `oryx: a guest already talked to the cloud: ${JSON.stringify(cloud.calls)}`)
      check(await page.evaluate(() => globalThis.crossOriginIsolated), "oryx: the page on the real address is not cross-origin isolated")
      const connect = card.getByRole("button", { name: "Mit ORYX verbinden" })
      check(((await connect.boundingBox())?.height ?? 0) >= 44, "oryx: the connect button is smaller than 44 px")
      results["guestAxe"] = await accessibility(page, "oryx: settings (guest)")
      await card.scrollIntoViewIfNeeded()
      await page.screenshot({ path: path.join(reportDir, "screens", "phone-settings-oryx-guest.png") })

      // 2. Connecting leaves for ORYX's consent page (a redirect, no popup: COOP), with PKCE.
      await connect.click()
      await page.waitForURL((url) => url.href.startsWith(`${SUPABASE}/auth/v1/oauth/authorize`))
      const authorize = new URL(page.url())
      check(authorize.searchParams.get("client_id") === STAND_IN_CLIENT, `oryx: client ${authorize.searchParams.get("client_id")}`)
      check(authorize.searchParams.get("redirect_uri") === `${REAL_ORIGIN}/`, `oryx: redirect ${authorize.searchParams.get("redirect_uri")}`)
      check(authorize.searchParams.get("code_challenge_method") === "S256" && (authorize.searchParams.get("code_challenge") ?? "").length >= 43, "oryx: no PKCE challenge")
      const state = authorize.searchParams.get("state") ?? ""

      // 3. ORYX sends the player back to OpenMana's address (its start page): the code is exchanged (verifier
      //    checked), code and state leave the address, the player is told, and the start's pull merges.
      await page.goto(`${REAL_ORIGIN}/?code=e2e-code&state=${encodeURIComponent(state)}`, { waitUntil: "networkidle" })
      await page.getByText("Mit ORYX verbunden").waitFor()
      check(page.url() === `${REAL_ORIGIN}/`, `oryx: the address after connecting is ${page.url()}`)
      await page.screenshot({ path: path.join(reportDir, "screens", "phone-start-oryx-connected.png") })
      await expectUpload(cloud, 1, "the start's merge")
      const merged = cloud.uploads[0] as { decks?: { name?: string }[]; settings?: { key?: string }[]; matches?: unknown }
      check(JSON.stringify((merged.decks ?? []).map((d) => d.name).sort()) === JSON.stringify(["Aus der Cloud 1", "Nur hier 1"]), `oryx: merged decks ${JSON.stringify(merged.decks?.map((d) => d.name))}`)
      check(JSON.stringify((merged.settings ?? []).map((s) => s.key)) === JSON.stringify(["ai.profile", "e2e.sample"]), `oryx: merged settings ${JSON.stringify(merged.settings?.map((s) => s.key))}`)
      check(!("matches" in merged), "oryx: recorded matches went to the cloud")
      const stored = await dumpDatabase(page)
      check(JSON.stringify(((stored["decks"] ?? []) as { name: string }[]).map((d) => d.name).sort()) === JSON.stringify(["Aus der Cloud 1", "Nur hier 1"]), "oryx: the merged decks are not on the device")
      // To the settings through the app (no reload): the card says connected.
      await page.getByRole("link", { name: "Einstellungen" }).first().click()
      await page.getByRole("heading", { level: 1, name: "Einstellungen" }).waitFor()
      await card.getByText("Verbunden", { exact: true }).waitFor()
      await card.getByText(/^ORYX-Cloud: verbunden/).waitFor()
      const connectedOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      check(connectedOverflow <= 0, `oryx: the connected settings page overflows the phone by ${connectedOverflow}px`)
      const disconnectHeight = (await card.getByRole("button", { name: "Verbindung auf diesem Gerät trennen" }).boundingBox())?.height ?? 0
      check(disconnectHeight >= 44, `oryx: the disconnect button is ${disconnectHeight}px high`)
      results["connectedAxe"] = await accessibility(page, "oryx: settings (connected)")
      await card.scrollIntoViewIfNeeded()
      await page.screenshot({ path: path.join(reportDir, "screens", "phone-settings-oryx-connected.png") })

      // 4. The player's changes go up (collected: the SDK waits 15 s); settings of the device never.
      await page.getByRole("switch", { name: "Bewegungen reduzieren" }).click()
      await page.getByRole("radiogroup", { name: "KI-Profil" }).getByRole("radio", { name: /^Waghalsig/ }).click()
      await expectUpload(cloud, 2, "a changed AI profile", 40_000)
      const changed = cloud.uploads[1] as { settings?: { key?: string; value?: unknown }[] }
      const profile = (changed.settings ?? []).find((s) => s.key === "ai.profile")?.value
      check(JSON.stringify(profile) === JSON.stringify({ kind: "profile", name: "Reckless" }), `oryx: uploaded profile ${JSON.stringify(profile)}`)
      check(!(changed.settings ?? []).some((s) => s.key?.startsWith("display.")), `oryx: a setting of the device went to the cloud ${JSON.stringify(changed.settings)}`)
      check(cloud.rows.get("collection")?.save_version === SCHEMA_VERSION, "oryx: the collection's version is not the schema version")

      // 5. Disconnecting on this device: the data stays, the connection is forgotten.
      await card.getByRole("button", { name: "Verbindung auf diesem Gerät trennen" }).click()
      await page.getByText("Verbindung auf diesem Gerät getrennt").waitFor()
      await card.getByRole("button", { name: "Mit ORYX verbinden" }).waitFor()
      check((await page.evaluate(() => localStorage.getItem("oryx.openmana.auth"))) === null, "oryx: the tokens stayed after disconnecting")
      check(((await dumpDatabase(page))["decks"] ?? []).length === 2, "oryx: disconnecting changed the decks")
      results["calls"] = cloud.calls
      results["uploads"] = cloud.uploads.length
      for (const error of pageLog.errors) check(false, `oryx: ${error}`)
    } finally {
      await context.close()
    }
  }
  report["oryxCloud"] = results
}

/** Waits until the stand-in cloud holds `count` uploads (the SDK collects changes up to 15 s). */
async function expectUpload(cloud: { readonly uploads: readonly unknown[] }, count: number, label: string, timeoutMs = 15_000): Promise<void> {
  const until = Date.now() + timeoutMs
  while (cloud.uploads.length < count && Date.now() < until) await new Promise((resolve) => setTimeout(resolve, 100))
  check(cloud.uploads.length === count, `oryx: ${label}: ${cloud.uploads.length} uploads, expected ${count}`)
}


/** Prompt 22: recorded original Forge transcript in a deliberately assembled portable envelope. */
async function replayLibrary(browser: Browser, base: string): Promise<Record<string, unknown>> {
  log("Replay library (recorded Forge snapshots, JSON round trip, manual navigation, retention, confirmed deletion)")
  const fixture = JSON.parse(fs.readFileSync(path.join(root, "src/test/fixtures/replay.json"), "utf8"))
  const result: Record<string, unknown> = { provenance: fixture.provenance }
  const bytes = Buffer.from(JSON.stringify(fixture.replay))
  for (const viewport of TABLE_VIEWPORTS.filter((v) => ["small-phone", "phone-landscape", "desktop"].includes(v.name))) {
    const context = await newContext(browser, viewport)
    const page = await context.newPage()
    const pageLog = watch(page)
    const workers = countWorkers(page)
    try {
      await page.goto(new URL("/matches", base).href, { waitUntil: "networkidle" })
      await page.getByText("Noch keine Partien", { exact: true }).waitFor()
      const file = page.getByLabel("Wiedergabedatei")
      await file.setInputFiles({ name: "recorded-forge.json", mimeType: "application/json", buffer: bytes })
      await page.getByText("Wiedergabe geladen", { exact: true }).waitFor()
      const list = page.getByRole("list", { name: "Gespeicherte Partien" })
      await list.waitFor()
      const before = await dumpDatabase(page)
      check(JSON.stringify(before["matches"]) === JSON.stringify([fixture.replay.match]), `replay ${viewport.name}: imported header changed`)
      check(JSON.stringify(before["matchLog"]) === JSON.stringify(fixture.replay.log), `replay ${viewport.name}: imported original messages changed`)
      const initialGeometry = await page.evaluate(() => ({ width: innerWidth, height: innerHeight, scrollWidth: document.documentElement.scrollWidth, overflow: [...document.querySelectorAll("main *")].filter((e) => e.getBoundingClientRect().right > innerWidth+1).map((e) => ({ slot: e.getAttribute("data-slot"), tag: e.tagName, box: e.getBoundingClientRect().toJSON() })) }))
      log(`Replay ${viewport.name}: ${JSON.stringify(initialGeometry)}`)
      log(`Replay ${viewport.name}: original transcript imported; downloading JSON`)
      let downloadedReplay: Awaited<ReturnType<typeof downloaded>>
      try { downloadedReplay = await downloaded(page, () => list.getByRole("button", { name: "JSON speichern" }).click({ timeout: 10000 })) }
      catch (error) { await page.screenshot({ path: path.join(reportDir, "screens", `replay-download-error-${viewport.name}.png`) }); log(`Replay geometry: ${JSON.stringify(await list.getByRole("button", { name: "JSON speichern" }).evaluate((b) => { const r = b.getBoundingClientRect(); const hit = document.elementFromPoint(r.x+r.width/2,r.y+r.height/2); return { box: r.toJSON(), hit: hit?.outerHTML, disabled: (b as HTMLButtonElement).disabled, scrollY, scrollHeight: document.documentElement.scrollHeight, height: innerHeight } }))}`); log(`Replay download error: ${(await page.locator("main").textContent()) ?? ""}; ${pageLog.errors.join(" | ")}`); throw error }
      check(JSON.stringify(JSON.parse(downloadedReplay.text)) === JSON.stringify(fixture.replay), `replay ${viewport.name}: download differs`)
      await file.setInputFiles({ name: "duplicate.json", mimeType: "application/json", buffer: bytes })
      await page.getByText("Diese Partie ist schon gespeichert", { exact: true }).waitFor()
      await list.getByRole("button", { name: "Löschen", exact: true }).click()
      await page.getByRole("alertdialog").getByRole("button", { name: "Behalten" }).click()
      check((await dumpDatabase(page))["matches"]?.length === 1, `replay ${viewport.name}: cancellation removed a recording`)
      const libraryAxe = await accessibility(page, `replay ${viewport.name}: library`)
      const libraryOverflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      check(libraryOverflow <= 0, `replay ${viewport.name}: library overflow ${libraryOverflow}`)
      await page.waitForFunction(() => document.querySelector("[data-sonner-toast]") === null, undefined, { timeout: 10_000 })
      await page.screenshot({ path: path.join(reportDir, "screens", `replay-library-${viewport.name}.png`) })
      await list.getByRole("link", { name: "Ansehen", exact: true }).click()
      await page.getByRole("heading", { level: 1, name: "Wiedergabe", exact: true }).waitFor()
      // Prompt 44: stepping animates (the motion runs for each step), jumping over several steps does not.
      const motionStates = () => page.evaluate(() => Number(document.querySelector<HTMLElement>('[data-slot="table-motion"]')?.dataset["states"] ?? 0))
      const statesBefore = await motionStates()
      await page.getByRole("button", { name: "Nächster Schritt" }).click()
      check(await page.getByRole("button", { name: "Vorheriger Schritt" }).isEnabled(), `replay ${viewport.name}: did not advance`)
      await page.waitForFunction((count) => Number(document.querySelector<HTMLElement>('[data-slot="table-motion"]')?.dataset["states"] ?? 0) > count, statesBefore, { timeout: 5_000 }).catch(() => undefined)
      await motionSettled(page)
      await page.getByRole("button", { name: "Vorheriger Schritt" }).click()
      check(await page.getByRole("button", { name: "Vorheriger Schritt" }).isDisabled(), `replay ${viewport.name}: did not rewind`)
      await page.waitForFunction((count) => Number(document.querySelector<HTMLElement>('[data-slot="table-motion"]')?.dataset["states"] ?? 0) > count + 1, statesBefore, { timeout: 5_000 }).catch(() => undefined)
      const stepped = (await motionStates()) - statesBefore
      check(stepped === 2, `replay ${viewport.name}: stepping forward and back animated ${stepped} of 2 steps`)
      await motionSettled(page)
      const firstFacts = await tableFacts(page)
      const replayAxe = await accessibility(page, `replay ${viewport.name}: table`)
      const tableLayout = await checkTableFits(page, `replay ${viewport.name}`)
      check((await page.getByText("Forge rechnet", { exact: true }).count()) === 0, `replay ${viewport.name}: live-engine status shown`)
      await page.screenshot({ path: path.join(reportDir, "screens", `replay-table-${viewport.name}.png`) })
      await page.getByRole("button", { name: "Wiedergabemenü" }).click()
      const menu = page.getByRole("dialog", { name: "Wiedergabe", exact: true })
      const statesBeforeJump = await motionStates()
      await menu.getByRole("button", { name: "Ende", exact: true }).click()
      const menuAxe = await accessibility(page, `replay ${viewport.name}: menu`)
      check((await motionStates()) === statesBeforeJump, `replay ${viewport.name}: jumping to the end animated`)
      await page.keyboard.press("Escape")
      check(await page.getByRole("button", { name: "Nächster Schritt" }).isDisabled(), `replay ${viewport.name}: end step not reached`)
      const lastFacts = await tableFacts(page)
      await page.getByRole("button", { name: "Spielverlauf ansehen", exact: true }).click()
      const history = page.getByRole("dialog", { name: "Spielverlauf", exact: true })
      const expectedEvents = fixture.replay.log.flatMap((e: { message: { type: string; entries?: unknown[] } }) => e.message.type === "events" ? e.message.entries ?? [] : [])
      check(await history.locator("[data-history-entry]").count() === expectedEvents.length, `replay ${viewport.name}: incomplete history`)
      await history.getByRole("button", { name: "Schließen", exact: true }).click()
      check(JSON.stringify((await dumpDatabase(page))["matchLog"]) === JSON.stringify(before["matchLog"]), `replay ${viewport.name}: replay wrote game inputs`)
      check(workers.created() === 0 && !pageLog.requests.some((p) => p.startsWith("/engine/")), `replay ${viewport.name}: replay booted or fetched an engine`)
      await page.getByRole("button", { name: "Wiedergabemenü" }).click()
      await menu.getByRole("link", { name: "Zurück zu Partien" }).click()
      await page.getByRole("heading", { level: 1, name: "Partien", exact: true }).waitFor()
      await file.setInputFiles({ name: "bad.json", mimeType: "application/json", buffer: Buffer.from('{"format":"bad"}') })
      await page.getByRole("alert").filter({ hasText: "Die Partiedaten ließen sich nicht verarbeiten" }).waitFor()
      check(JSON.stringify((await dumpDatabase(page))["matchLog"]) === JSON.stringify(before["matchLog"]), `replay ${viewport.name}: malformed import changed records`)
      await page.getByLabel("Beendete Partien behalten (1–1000)").fill("1")
      await page.getByRole("button", { name: "Aufbewahrung ändern" }).click()
      await page.getByRole("alertdialog").getByRole("button", { name: "Ändern und ältere entfernen" }).click()
      const second = structuredClone(fixture.replay)
      second.match.id = "00000000-0000-4000-8000-000000000023"
      // Keep this recording newer even after the original fixture is re-recorded.
      second.match.startedAt = new Date(Date.parse(fixture.replay.match.startedAt) + 3_600_000).toISOString()
      second.match.endedAt = new Date(Date.parse(fixture.replay.match.endedAt) + 3_600_000).toISOString()
      second.log.forEach((e: { matchId: string }) => { e.matchId = second.match.id })
      await file.setInputFiles({ name: "second.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(second)) })
      // waitForFunction treats a returned Promise as truthy; poll the resolved DB snapshot instead.
      const retentionDeadline = Date.now() + 10_000
      let retained: Record<string, unknown[]>
      while (true) {
        retained = await dumpDatabase(page, ["matches", "matchLog"])
        if (JSON.stringify(retained["matches"]) === JSON.stringify([second.match])) break
        if (Date.now() >= retentionDeadline) throw new Error(`replay ${viewport.name}: retention did not keep the newer recording`)
        await page.waitForTimeout(100)
      }
      log(`Replay ${viewport.name}: retention log ids ${JSON.stringify([...new Set((retained["matchLog"] ?? []).map((e) => (e as { matchId: string }).matchId))])}`)
      check(JSON.stringify(retained["matchLog"]) === JSON.stringify(second.log), `replay ${viewport.name}: retention lost or left foreign messages`)
      await page.getByRole("button", { name: "Alle Partien löschen" }).click()
      await page.getByRole("alertdialog").getByRole("button", { name: "Endgültig entfernen" }).click()
      await page.getByText("Noch keine Partien", { exact: true }).waitFor()
      check((await dumpDatabase(page))["matchLog"]?.length === 0, `replay ${viewport.name}: clear left messages`)
      await page.reload({ waitUntil: "networkidle" })
      await page.getByText("Noch keine Partien", { exact: true }).waitFor()
      result[viewport.name] = { libraryAxe, replayAxe, menuAxe, libraryOverflow, tableLayout, firstFacts, lastFacts, entries: fixture.replay.log.length, events: expectedEvents.length, engineWorkers: workers.created(), portableRoundTrip: true, retention: true, confirmedClear: true }
      for (const error of pageLog.errors) check(false, `replay ${viewport.name}: ${error}`)
    } finally { await context.close() }
  }
  return result
}
/** Prompt 28: real browser web navigation; the ORYX landing page is a stand-in.
 * This never claims DAL verification by Android or a physical TWA run. */
async function oryxNavigation(browser: Browser, base: string): Promise<void> {
  log("ORYX web integration (same-tab return, real IndexedDB; stand-in launcher, no Android device)")
  const launcher = "https://oryx.quest/"
  const fixture = JSON.parse(fs.readFileSync(path.join(root, "src/test/fixtures/replay.json"), "utf8"))
  const config = JSON.parse(/^const CONFIG = (.+);\n/.exec(fs.readFileSync(path.join(dist, "sw.js"), "utf8"))![1]!) as { shell: { url: string }[] }
  check(!config.shell.some((entry) => entry.url.startsWith("/.well-known/")), "ORYX: origin trust statements entered the app cache")
  const results: unknown[] = []
  for (const viewport of [RESPONSIVE_VIEWPORTS[0]!, VIEWPORTS[2]!]) {
    const context = await newContext(browser, viewport)
    const page = await context.newPage()
    const pageLog = watch(page)
    const workers = countWorkers(page)
    try {
      // The stand-in only models an explicit link in the same browsing context.
      // Its live ORYX implementation, browser provider and TWA are not under test.
      await context.route(`${launcher}**`, (route) => route.fulfill({ status: 200, contentType: "text/html; charset=utf-8", body: `<html lang="de"><title>ORYX-Testseite</title><body><h1>ORYX-Testseite</h1><a href="${base}">OpenMana öffnen</a></body></html>` }))
      log(`ORYX web ${viewport.name}: import local records, direct start and browser Back`)
      const sample = sampleBackup(1, "ORYX-Lokal")
      const card = await openLocalData(page, base)
      await chooseBackup(card, "oryx-local.jsonl.gz", sample.bytes)
      await page.getByRole("dialog", { name: "Sicherung laden" }).getByRole("button", { name: "Zusammenführen", exact: true }).click()
      await page.getByText("Sicherung geladen", { exact: true }).waitFor()
      await page.goto(new URL("/matches", base).href, { waitUntil: "networkidle" })
      await page.getByLabel("Wiedergabedatei").setInputFiles({ name: "recorded-forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture.replay)) })
      await page.getByRole("list", { name: "Gespeicherte Partien" }).getByRole("link", { name: "Ansehen", exact: true }).first().waitFor()
      await page.getByText("Wiedergabe geladen", { exact: true }).waitFor()
      const before = await dumpDatabase(page, ["decks", "settings", "matches", "matchLog"])
      check(before["matches"]?.length === 2, "ORYX: backup and recorded Forge replay were not imported")
      // Direct start requires no launcher query marker. Internal browser Back
      // still belongs to the platform rather than a rewritten history stack.
      await page.goto(base, { waitUntil: "networkidle" })
      await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: 60_000 })
      await page.locator('[aria-labelledby="home-title"]').getByRole("link", { name: "Decks", exact: true }).click()
      await page.getByRole("heading", { name: "Decks", exact: true }).waitFor()
      await page.goBack()
      await page.getByRole("heading", { name: "OpenMana", exact: true }).waitFor()
      const back = page.getByRole("button", { name: "Zurück zu ORYX", exact: true })
      if (viewport.touch) check((await back.boundingBox())!.height >= 44, "ORYX: return target smaller than 44 px")
      log(`ORYX web ${viewport.name}: return to stand-in launcher and reopen`)
      const navigation = page.waitForURL(launcher)
      if (viewport.touch) await back.tap()
      else await back.click()
      await navigation
      await page.getByRole("heading", { name: "ORYX-Testseite" }).waitFor()
      check(context.pages().length === 1, "ORYX: return opened another tab")
      await page.getByRole("link", { name: "OpenMana öffnen", exact: true }).click()
      await page.waitForURL(base)
      await page.getByRole("heading", { name: "OpenMana", exact: true }).waitFor()
      const after = await dumpDatabase(page, ["decks", "settings", "matches", "matchLog"])
      check(JSON.stringify(after) === JSON.stringify(before), "ORYX: navigation changed existing local records")
      check(workers.created() === 0, "ORYX: browsing local data started Forge")
      // Even in a controlled PWA, DAL metadata comes from the current HTTP
      // server rather than a cached trust statement or SPA document.
      log(`ORYX web ${viewport.name}: network trust endpoint and preserved replay`)
      const endpoint = new URL("/.well-known/assetlinks.json", base).href
      const responsePromise = page.waitForResponse(endpoint)
      const trust = await page.evaluate(async (url) => {
        const response = await fetch(url)
        return { status: response.status, type: response.headers.get("content-type"), redirected: response.redirected, text: await response.text() }
      }, endpoint)
      const response = await responsePromise
      check(trust.status === 200 && !trust.redirected && trust.type?.startsWith("application/json"), "ORYX: DAL status/type/redirect")
      check(trust.text === fs.readFileSync(path.join(root, "public/.well-known/assetlinks.json"), "utf8"), "ORYX: DAL bytes changed in PWA")
      check(!response.fromServiceWorker(), "ORYX: DAL request was intercepted by the app worker")
      await page.goto(new URL(`/matches/${fixture.replay.match.id}`, base).href)
      await page.getByRole("heading", { name: "Wiedergabe", exact: true }).waitFor()
      await page.getByRole("button", { name: "Nächster Schritt", exact: true }).click()
      check(JSON.stringify(await dumpDatabase(page, ["decks", "settings", "matches", "matchLog"])) === JSON.stringify(before), "ORYX: saved replay changed on inspection")
      const axe = await accessibility(page, `ORYX stored replay ${viewport.name}`)
      await screenshots(page, `oryx-saved-replay-${viewport.name}`)
      for (const error of pageLog.errors) check(false, `ORYX web ${viewport.name}: ${error}`)
      results.push({ viewport: viewport.name, launcher, launcherStandIn: true, sameTab: true, internalBack: true, originalLocalRecordsUnchanged: true, savedForgeReplayViewed: true, engineWorkers: workers.created(), assetLinksNetworkOnly: !response.fromServiceWorker(), assetLinks: trust, axe })
    } finally { await context.close() }
  }
  report["oryxWebIntegration"] = { evidence: "Desktop Chrome with CSS/touch emulation, a stand-in launcher and actual IndexedDB. No physical Android/TWA acceptance.", deviceAcceptance: "pending", results }
}

// ── The start hand and browsing the hand (prompt 50, --starthand-only) ─────

interface Point { readonly x: number; readonly y: number }

/**
 * Chrome's own touch input along straight lines, one per finger (CDP Input.dispatchTouchEvent): all fingers laid on
 * together, held, moved in `steps` steps, lifted. A single finger moving sideways is a swipe; others are not.
 */
async function touchGesture(page: Page, fingers: readonly { readonly from: Point; readonly to: Point }[], options: { readonly holdMs?: number; readonly steps?: number } = {}): Promise<void> {
  const cdp = await page.context().newCDPSession(page)
  const at = (t: number) => fingers.map((finger, id) => ({ x: finger.from.x + (finger.to.x - finger.from.x) * t, y: finger.from.y + (finger.to.y - finger.from.y) * t, id }))
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at(0) })
  if (options.holdMs !== undefined) await page.waitForTimeout(options.holdMs)
  const steps = options.steps ?? 10
  for (let step = 1; step <= steps; step++) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: at(step / steps) })
    await page.waitForTimeout(16)
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
  await cdp.detach()
  await page.waitForTimeout(250)
}

/** The card view's card (its id) and where it stands in the list ("3 von 7"). */
async function viewedCard(page: Page): Promise<{ readonly id: string | null; readonly position: string | null }> {
  return page.evaluate(() => ({ id: document.querySelector('[data-slot="card-view"]')?.getAttribute("data-card-view") ?? null, position: document.querySelector('[data-slot="card-view-position"]')?.textContent ?? null }))
}

/** Waits until the start hand's pictures (and an open card view's) have loaded: closing a panel aborts pictures still on their way. */
async function startHandPictures(page: Page): Promise<void> {
  await page.waitForFunction(() => [...document.querySelectorAll('[data-slot="hand-spread"] [data-slot="card-picture"], [data-slot="card-view"] [data-slot="card-picture"]')].every((picture) => picture.getAttribute("data-state") !== "loading"), undefined, { timeout: 30_000 }).catch(() => undefined)
}

/** Waits until an opened card view stands (its opening animation ended, its pictures loaded): a person reads before pressing Escape. */
async function cardViewSettled(page: Page): Promise<void> {
  const view = page.locator('[data-slot="card-view"]')
  await view.waitFor()
  await animationsDone(view)
  await startHandPictures(page)
}

/** The middle of the card in the open card view. */
async function viewPicture(page: Page): Promise<Point> {
  const box = await page.locator('[data-slot="card-lightbox-picture"]').boundingBox()
  if (box === null) throw new Error("the card view shows no card")
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

/**
 * The open start hand, measured: every card whole on the screen (or reachable by scrolling the grid), in its proportions,
 * at least the smallest size, none over another or under the header, the footer or the X; Forge's buttons on screen,
 * 44 px on touch; under each card its button for the bottom (the London mulligan) - below the card, never on another.
 */
async function startHandFacts(page: Page, label: string, viewport: { readonly width: number; readonly height: number; readonly touch: boolean }, expect: { readonly cards: number; readonly toggles: boolean }): Promise<Record<string, unknown>> {
  const panel = page.locator('[data-slot="hand-spread"]')
  await panel.waitFor()
  await animationsDone(panel)
  await page.waitForFunction(() => [...document.querySelectorAll('[data-slot="hand-spread"] [data-slot="card-picture"]')].every((picture) => picture.getAttribute("data-state") !== "loading"), undefined, { timeout: 30_000 }).catch(() => undefined)
  const facts = await page.evaluate(() => {
    const rect = (element: Element | null) => {
      if (element === null) return null
      const r = element.getBoundingClientRect()
      return { x: r.x, y: r.y, width: r.width, height: r.height }
    }
    const grid = document.querySelector<HTMLElement>('[data-slot="hand-spread-grid"]')
    return {
      scroll: grid?.hasAttribute("data-scroll") ?? false,
      columns: Number(grid?.dataset["columns"] ?? 0),
      grid: rect(grid),
      header: rect(document.querySelector('[data-slot="hand-spread-header"]')),
      footer: rect(document.querySelector('[data-slot="hand-spread-footer"]')),
      close: rect(document.querySelector('[data-slot="hand-spread-close"]')),
      cards: [...document.querySelectorAll("[data-start-hand-card]")].map((card) => ({ id: card.getAttribute("data-start-hand-card"), mark: card.getAttribute("data-mark"), ...rect(card.querySelector('[data-slot="game-card-face"]') ?? card)!, picture: card.querySelector('[data-slot="card-picture"]')?.getAttribute("data-state") ?? null })),
      toggles: [...document.querySelectorAll("[data-bottom-toggle]")].map((toggle) => ({ id: toggle.getAttribute("data-bottom-toggle"), ...rect(toggle)! })),
      answers: [...document.querySelectorAll("[data-start-answer]")].map((button) => ({ name: (button.textContent ?? "").trim(), disabled: (button as HTMLButtonElement).disabled, ...rect(button)! })),
      title: document.querySelector('[data-slot="hand-spread"] h2')?.textContent ?? null,
    }
  })
  const { width, height } = viewport
  check(facts.cards.length === expect.cards, `${label}: ${facts.cards.length} cards in the start hand, expected ${expect.cards}`)
  for (const card of facts.cards) {
    check(Math.abs(card.height - (card.width * 88) / 63) <= 2, `${label}: card ${card.id} not in its proportions ${JSON.stringify(card)}`)
    check(card.width >= 87.5, `${label}: card ${card.id} only ${card.width}px wide`)
    check(card.picture === "loaded" || card.picture === "missing", `${label}: card ${card.id}'s picture ${card.picture}`)
    if (!facts.scroll) {
      check(inside(card, width, height), `${label}: card ${card.id} not whole on screen ${JSON.stringify(card)}`)
      check(facts.footer === null || card.y + card.height <= facts.footer.y + 0.5, `${label}: card ${card.id} under the footer`)
      check(facts.header === null || card.y >= facts.header.y + facts.header.height - 0.5, `${label}: card ${card.id} under the header`)
    } else check(card.x >= -0.5 && card.x + card.width <= width + 0.5, `${label}: card ${card.id} off the screen's width in the scrolling grid`)
    check(facts.close === null || !overlaps(card, facts.close), `${label}: the X lies on card ${card.id}`)
  }
  for (let a = 0; a < facts.cards.length; a++) for (let b = a + 1; b < facts.cards.length; b++) check(!overlaps(facts.cards[a]!, facts.cards[b]!), `${label}: cards ${facts.cards[a]!.id} and ${facts.cards[b]!.id} overlap`)
  check(facts.answers.length >= 2 && facts.answers.every((button) => inside(button, width, height)), `${label}: Forge's buttons not on screen ${JSON.stringify(facts.answers)}`)
  if (viewport.touch) check(facts.answers.every((button) => button.height >= 44), `${label}: Forge's buttons smaller than 44 px ${JSON.stringify(facts.answers)}`)
  check(facts.close !== null && inside(facts.close, width, height), `${label}: the X ${JSON.stringify(facts.close)}`)
  if (expect.toggles) {
    check(facts.toggles.length === expect.cards, `${label}: ${facts.toggles.length} buttons for the bottom`)
    for (const toggle of facts.toggles) {
      const card = facts.cards.find((each) => each.id === toggle.id)
      check(card !== undefined && toggle.y >= card.y + card.height - 0.5 && toggle.x >= card.x - 1 && toggle.x + toggle.width <= card.x + card.width + 1, `${label}: the button of card ${toggle.id} not under its card ${JSON.stringify({ toggle, card })}`)
      for (const other of facts.cards) check(!overlaps(toggle, other), `${label}: the button of card ${toggle.id} lies on card ${other.id}`)
      if (viewport.touch) check(toggle.height >= 44, `${label}: the button of card ${toggle.id} ${toggle.height}px high`)
      if (!facts.scroll) check(inside(toggle, width, height) && (facts.footer === null || toggle.y + toggle.height <= facts.footer.y + 0.5), `${label}: the button of card ${toggle.id} off screen or under the footer`)
    }
  } else check(facts.toggles.length === 0, `${label}: buttons for the bottom at the keep-or-mulligan question`)
  return { title: facts.title, columns: facts.columns, scroll: facts.scroll, card: facts.cards[0] === undefined ? null : { width: Math.round(facts.cards[0].width), height: Math.round(facts.cards[0].height) }, answers: facts.answers.map((button) => `${button.name}${button.disabled ? " (aus)" : ""}`), marked: facts.cards.filter((card) => card.mark === "selected").map((card) => card.id) }
}

/**
 * The start hand on the recorded "opening" scene (Forge's real mulligan, seven cards with the catalog's pictures) in
 * real Chrome, `starthand=1` as in the running game:
 *  - at the eight sizes and the foldable's three: every card whole, not overlapping, as large as the room allows (the
 *    grid scrolls only below the smallest size), Forge's buttons in view; with the London mulligan's choice (built:
 *    `starthand=bottom`, two cards marked) at four of them; axe in each layout;
 *  - on a phone (touch), a phone turned (touch) and a desktop (mouse, keyboard): a double tap on a card opens the card
 *    view once with "1 von 7"; swipes to the left and right browse, at the first card nothing, up and down, a long
 *    press, two fingers and a touch from the screen's edge do not (touch); arrow keys and buttons (desktop); a
 *    double-faced card turns only by its button; closing the view comes back to the panel, the focus on the card; a
 *    press on "Behalten" right after that is dropped, later it is exactly one answer; Escape, the X and the system's
 *    close request (CloseWatcher) close the panel and answer nothing; "Starthand ansehen" opens it again.
 * The harness records every tap and answer: looking sends nothing.
 */
async function startHandHarness(executablePath: string): Promise<Record<string, unknown>> {
  log("Start hand (recorded mulligan in the real table)")
  const server = await createServer({ root, configFile: path.join(root, "vite.config.ts"), logLevel: "warn", server: { host: "127.0.0.1", port: 0 } })
  await server.listen()
  const base = server.resolvedUrls?.local[0]
  if (!base) throw new Error("the dev server did not report its URL")
  const results: Record<string, unknown> = {}
  const harnessBrowser = await launchBrowser(executablePath)
  try {
    // The dev server prepares its modules on the first request: give that one time.
    const warm = await harnessBrowser.newPage()
    await warm.goto(new URL("/scripts/e2e/table-harness.html?scene=opening", base).href, { waitUntil: "domcontentloaded", timeout: 300_000 })
    await warm.close()
    const sizes: Record<string, unknown> = {}
    const axeAt = new Set(["small-phone", "phone-landscape", "fold-open", "desktop"])
    for (const viewport of [...RESPONSIVE_VIEWPORTS, ...FOLD_VIEWPORTS]) {
      const context = await newContext(harnessBrowser, viewport)
      try {
        const page = await context.newPage()
        const pageLog = watch(page)
        const label = `start hand (${viewport.name})`
        await openScene(page, base, "opening", "&starthand=1")
        const keep = await startHandFacts(page, label, viewport, { cards: 7, toggles: false })
        await page.screenshot({ path: path.join(reportDir, "screens", `starthand-${viewport.name}.png`) })
        const axe = axeAt.has(viewport.name) ? await accessibility(page, label) : null
        let bottom: Record<string, unknown> | null = null
        for (const error of pageLog.errors) check(false, `${label}: ${error}`)
        check((await harnessTaps(page)).length === 0 && (await harnessAnswers(page)).length === 0, `${label}: showing the start hand sent an input`)
        await page.close()
        if (axeAt.has(viewport.name) || viewport.name === "fold-closed") {
          // A fresh page (navigating away aborts the pictures still loading).
          const page = await context.newPage()
          const pageLog = watch(page)
          await openScene(page, base, "opening", "&starthand=bottom")
          bottom = await startHandFacts(page, `${label}, the bottom (built)`, viewport, { cards: 7, toggles: true })
          check(JSON.stringify(bottom["marked"]) === JSON.stringify(["53", "59"]), `${label}: the marked cards ${JSON.stringify(bottom["marked"])}`)
          check(((await page.locator("[data-start-hand-chosen]").textContent()) ?? "") === "2 ausgewählt", `${label}: the count of marked cards`)
          await page.screenshot({ path: path.join(reportDir, "screens", `starthand-${viewport.name}-bottom.png`) })
          if (axeAt.has(viewport.name)) await accessibility(page, `${label}, the bottom (built)`)
          check((await harnessTaps(page)).length === 0 && (await harnessAnswers(page)).length === 0, `${label}: showing the choice for the bottom sent an input`)
          for (const error of pageLog.errors) check(false, `${label}: ${error}`)
          await page.close()
        }
        sizes[viewport.name] = { layout: tableLayoutOf(viewport.width, viewport.height), keep, bottom, axe }
      } finally {
        await context.close()
      }
    }
    results["sizes"] = sizes
    const interactions: Record<string, unknown> = {}
    for (const viewport of [VIEWPORTS[0]!, RESPONSIVE_VIEWPORTS[2]!, VIEWPORTS[2]!]) {
      const context = await newContext(harnessBrowser, viewport)
      try {
        interactions[viewport.name] = await startHandInteractions(context, base, viewport)
      } finally {
        await context.close()
      }
    }
    results["interactions"] = interactions
  } finally {
    await harnessBrowser.close()
    await server.close()
  }
  return results
}

async function startHandInteractions(context: BrowserContext, base: string, viewport: Viewport): Promise<Record<string, unknown>> {
  const label = `start hand (${viewport.name})`
  const touch = viewport.touch
  const page = await context.newPage()
  const pageLog = watch(page)
  const results: Record<string, unknown> = {}
  const safe = async (what: string) => check((await harnessTaps(page)).length === 0 && (await harnessAnswers(page)).length === 0, `${label}: ${what} sent an input ${JSON.stringify({ taps: await harnessTaps(page), answers: await harnessAnswers(page) })}`)
  const shot = (name: string) => page.screenshot({ path: path.join(reportDir, "screens", `starthand-${viewport.name}-${name}.png`) })
  await openScene(page, base, "opening", "&starthand=1")
  await page.locator('[data-slot="hand-spread"]').waitFor()
  await startHandPictures(page)
  const first = page.locator('[data-start-hand-card="53"]')
  // A double tap / double click on a card: its view opens once; nothing is sent.
  const box = await first.boundingBox()
  if (box === null) throw new Error("the first card has no box")
  if (touch) {
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
    await page.waitForTimeout(90)
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
  } else await page.mouse.dblclick(box.x + box.width / 2, box.y + box.height / 2)
  await page.locator('[data-slot="card-view"]').waitFor()
  await page.waitForTimeout(300)
  results["doubleTap"] = { views: await page.locator('[data-slot="card-view"]').count(), card: await viewedCard(page) }
  check((await page.locator('[data-slot="card-view"]').count()) === 1 && (await viewedCard(page)).position === "1 von 7", `${label}: a double tap on a card ${JSON.stringify(results["doubleTap"])}`)
  await safe("a double tap on a card")
  results["cardViewAxe"] = await accessibility(page, `${label}: card view over the start hand`)
  await shot("card-view")
  const order = ["53", "59", "45", "55", "34", "37", "33"]
  if (touch) {
    const centre = await viewPicture(page)
    const swipe = (dx: number, dy = 0, from = centre) => touchGesture(page, [{ from, to: { x: from.x + dx, y: from.y + dy } }])
    const seen: Record<string, unknown> = {}
    await swipe(-140)
    await startHandPictures(page)
    seen["left"] = await viewedCard(page)
    await swipe(140)
    await startHandPictures(page)
    seen["right"] = await viewedCard(page)
    await swipe(140)
    seen["rightAtFirst"] = await viewedCard(page)
    await swipe(-20, -220)
    seen["vertical"] = await viewedCard(page)
    await touchGesture(page, [{ from: centre, to: { x: centre.x - 140, y: centre.y } }], { holdMs: 750 })
    seen["longPressThenMove"] = await viewedCard(page)
    await touchGesture(page, [{ from: centre, to: { x: centre.x - 140, y: centre.y } }, { from: { x: centre.x, y: centre.y + 60 }, to: { x: centre.x - 140, y: centre.y + 60 } }])
    seen["twoFingers"] = await viewedCard(page)
    await touchGesture(page, [{ from: { x: 4, y: centre.y }, to: { x: 150, y: centre.y } }])
    seen["fromTheEdge"] = await viewedCard(page)
    results["swipes"] = seen
    const at = (key: string) => (seen[key] as { id: string | null; position: string | null }).id
    check(at("left") === order[1] && (seen["left"] as { position: string }).position === "2 von 7", `${label}: a swipe to the left ${JSON.stringify(seen["left"])}`)
    check(at("right") === order[0], `${label}: a swipe to the right ${JSON.stringify(seen["right"])}`)
    for (const key of ["rightAtFirst", "vertical", "longPressThenMove", "twoFingers", "fromTheEdge"]) check(at(key) === order[0], `${label}: ${key} changed the card ${JSON.stringify(seen[key])}`)
  } else {
    const seen: Record<string, unknown> = {}
    await page.keyboard.press("ArrowRight")
    await startHandPictures(page)
    seen["arrowRight"] = await viewedCard(page)
    await page.keyboard.press("ArrowLeft")
    await startHandPictures(page)
    seen["arrowLeft"] = await viewedCard(page)
    await page.keyboard.press("ArrowLeft")
    seen["arrowLeftAtFirst"] = await viewedCard(page)
    await page.locator('[data-slot="card-view"]').getByRole("button", { name: "Nächste Karte", exact: true }).click()
    await startHandPictures(page)
    seen["button"] = await viewedCard(page)
    seen["focus"] = await page.evaluate(() => document.activeElement?.textContent ?? null)
    await page.keyboard.press("Enter")
    await startHandPictures(page)
    seen["enterOnButton"] = await viewedCard(page)
    // A mouse dragging across the card browses nothing (only touch and pen swipe).
    const centre = await viewPicture(page)
    await page.mouse.move(centre.x, centre.y)
    await page.mouse.down()
    await page.mouse.move(centre.x - 160, centre.y, { steps: 8 })
    await page.mouse.up()
    seen["mouseDrag"] = await viewedCard(page)
    results["keys"] = seen
    const id = (key: string) => (seen[key] as { id: string | null }).id
    check(id("arrowRight") === order[1] && id("arrowLeft") === order[0] && id("arrowLeftAtFirst") === order[0] && id("button") === order[1], `${label}: arrow keys and buttons ${JSON.stringify(seen)}`)
    check(seen["focus"] === "Nächste Karte" && id("enterOnButton") === order[2] && id("mouseDrag") === order[2], `${label}: the focus on "Nächste Karte" and Enter, a mouse drag ${JSON.stringify(seen)}`)
  }
  await safe("browsing the hand")
  await startHandPictures(page)
  // Back to the panel; Forge's buttons re-armed: a press right after that is dropped.
  if (touch) await page.locator('[data-slot="card-lightbox-close"]').tap()
  else await page.keyboard.press("Escape")
  await page.locator('[data-slot="card-view"]').waitFor({ state: "detached" })
  const keep = page.locator('[data-start-answer="1"]')
  if (touch) await keep.tap()
  else await keep.click()
  await page.waitForTimeout(100)
  const focusBack = await page.evaluate(() => document.activeElement?.getAttribute("data-start-hand-card") ?? document.activeElement?.getAttribute("data-slot") ?? null)
  check((await harnessAnswers(page)).length === 0, `${label}: "Behalten" right after the card view closed answered`)
  if (!touch) check(focusBack !== null, `${label}: the focus after the card view ${focusBack}`)
  results["afterView"] = { panel: await page.locator('[data-slot="hand-spread"]').count(), focus: focusBack }
  check((await page.locator('[data-slot="hand-spread"]').count()) === 1, `${label}: the panel is gone after the card view`)
  // Closing answers nothing: Escape / the X; "Starthand ansehen" opens it again; the system's close request.
  await startHandPictures(page)
  if (touch) await page.locator('[data-slot="hand-spread-close"]').tap()
  else await page.keyboard.press("Escape")
  await page.locator('[data-slot="hand-spread"]').waitFor({ state: "detached" })
  const reopen = page.locator("[data-start-hand-open]")
  check((await reopen.count()) === 1, `${label}: no "Starthand ansehen" beside Forge's question`)
  const reopenHeight = await layoutHeight(reopen)
  if (touch) check(reopenHeight >= 44, `${label}: "Starthand ansehen" ${reopenHeight}px high`)
  await page.evaluate(() => {
    type Watcher = { requestClose(): void }
    const browser = globalThis as typeof globalThis & { CloseWatcher?: new () => Watcher; startHandWatchers?: Watcher[] }
    const NativeWatcher = browser.CloseWatcher
    browser.startHandWatchers = []
    if (NativeWatcher !== undefined) browser.CloseWatcher = class extends NativeWatcher {
      constructor() { super(); browser.startHandWatchers!.push(this) }
    }
  })
  if (touch) await reopen.tap()
  else await reopen.click()
  await page.locator('[data-slot="hand-spread"]').waitFor()
  await startHandPictures(page)
  await page.waitForFunction(() => ((globalThis as typeof globalThis & { startHandWatchers?: unknown[] }).startHandWatchers ?? []).length > 0, undefined, { timeout: 2000 }).catch(() => undefined)
  const watcher = await page.evaluate(() => {
    const list = (globalThis as typeof globalThis & { startHandWatchers?: { requestClose(): void }[] }).startHandWatchers ?? []
    list.at(-1)?.requestClose()
    return list.length
  })
  await page.waitForTimeout(300)
  const closedByWatcher = (await page.locator('[data-slot="hand-spread"]').count()) === 0
  check(watcher === 0 || closedByWatcher, `${label}: the system's close request did not close the panel`)
  await safe("closing and opening the start hand")
  results["closing"] = { escapeOrX: true, reopen: true, reopenHeight, closeWatcher: watcher > 0 ? closedByWatcher : "CloseWatcher not available" }
  // Keep, armed: exactly one answer.
  if (closedByWatcher) {
    if (touch) await reopen.tap()
    else await reopen.click()
    await page.locator('[data-slot="hand-spread"]').waitFor()
  }
  await page.waitForTimeout(ARMED_AFTER_MS)
  if (touch) await keep.tap()
  else await keep.click()
  await page.waitForTimeout(200)
  const answers = await harnessAnswers(page)
  check(JSON.stringify(answers) === JSON.stringify([[1, { kind: "buttons", button: 1 }]]) && (await harnessTaps(page)).length === 0, `${label}: "Behalten" answered ${JSON.stringify(answers)}`)
  results["keep"] = answers
  // A double-faced card (built presentation: the catalog's Delver of Secrets) turns only by its button; a swipe browses.
  if (touch) {
    await startHandPictures(page)
    await openScene(page, base, "opening", "&starthand=1&presentation=dfc")
    await startHandPictures(page)
    await page.locator('[data-start-hand-card="53"]').tap()
    await cardViewSettled(page)
    const turn = await page.locator('[data-slot="card-view"]').getByRole("button", { name: /^Umdrehen/ }).count()
    const centre = await viewPicture(page)
    await touchGesture(page, [{ from: centre, to: { x: centre.x - 140, y: centre.y } }])
    const swiped = await viewedCard(page)
    await startHandPictures(page)
    results["dfc"] = { turnButton: turn, afterSwipe: swiped }
    check(turn === 1 && swiped.id === order[1], `${label}: a double-faced card and a swipe ${JSON.stringify(results["dfc"])}`)
    await safe("a double-faced card")
  }
  for (const error of pageLog.errors) check(false, `${label}: ${error}`)
  await page.close()
  return results
}

/**
 * The start hand in a real game with the real engine (prompt 50), a thumb on a phone and mouse and keyboard on a
 * desktop: the panel opens by itself at Forge's mulligan with the seven cards; a card opened from it and browsed sends
 * nothing; the panel closed (X) leaves Forge's question in the decision region and "Starthand ansehen" (pressed twice
 * quickly) opens it again without answering; "Mulligan" twice - each time the panel waits for Forge and shows the new
 * hand -, then "Behalten": the London mulligan's choice for the bottom - two cards marked through their buttons
 * (Forge's card.tap; Forge's highlight shows; one taken back and chosen again), Forge's OK only once Forge enables it,
 * one press -; then the game: the panel is gone, five cards in the hand. A hand card opened on the table browses the
 * hand ("1 von 5", swipe or arrow keys) and sends nothing. The replay shows the start hand only when asked, read only.
 * Every input counted in the game's recording.
 */
async function startHandInRealGame(browser: Browser, base: string, viewport: Viewport): Promise<Record<string, unknown>> {
  const label = `start hand in a real game (${viewport.name})`
  const touch = viewport.touch
  const context = await newContext(browser, viewport)
  const page = await context.newPage()
  const pageLog = watch(page)
  const results: Record<string, unknown> = {}
  const shot = (name: string) => page.screenshot({ path: path.join(reportDir, "screens", `starthand-game-${viewport.name}-${name}.png`) })
  const activate = async (locator: Locator) => (touch ? locator.tap() : locator.click())
  const panel = page.locator('[data-slot="hand-spread"]')
  const handIds = () => page.evaluate(() => [...document.querySelectorAll("[data-start-hand-card]")].map((card) => card.getAttribute("data-start-hand-card")).join(","))
  const answer = async (nr: 1 | 2) => {
    await page.waitForTimeout(ARMED_AFTER_MS)
    await activate(page.locator(`[data-start-answer="${nr}"]`))
  }
  try {
    await loadDecks(page, base, dragDecks())
    await page.goto(new URL("/play", base).href, { waitUntil: "domcontentloaded" })
    await chooseDeck(page, "Dein Deck wählen", "E2E Ziehen")
    await chooseDeck(page, "Deck der KI wählen", "E2E Ziehen Gegner")
    await enginePanel(page).getByText("Bereit", { exact: true }).waitFor({ timeout: 180_000 })
    await page.getByRole("button", { name: "Partie starten" }).first().click()
    await page.waitForURL(/\/play\/game$/)
    // Play or draw (the player won the coin toss) comes first: "Spielen".
    const first = await page.waitForFunction(() => (document.querySelector('[data-slot="hand-spread"]') !== null ? "panel" : [...document.querySelectorAll('section[aria-label="Entscheidung"] button')].some((button) => (button.textContent ?? "").trim() === "Spielen") ? "play" : false), undefined, { timeout: 180_000 }).then((handle) => handle.jsonValue())
    if (first === "play") {
      await page.waitForTimeout(ARMED_AFTER_MS)
      await activate(page.getByRole("region", { name: "Entscheidung" }).getByRole("button", { name: "Spielen", exact: true }))
    }
    // The mulligan: the panel by itself.
    await panel.waitFor({ timeout: 180_000 })
    await page.waitForFunction(() => document.querySelectorAll("[data-start-hand-card]").length === 7 && !(document.querySelector('[data-start-answer="1"]') as HTMLButtonElement | null)?.disabled, undefined, { timeout: 60_000 })
    results["first"] = await startHandFacts(page, `${label}: the first hand`, viewport, { cards: 7, toggles: false })
    await shot("first")
    const inputsAtStart = await recordedInputs(page)
    // What was asked and answered before the start hand (play or draw, when the player won the coin toss).
    results["beforeStartHand"] = (((await dumpDatabase(page, ["matchLog"]))["matchLog"] ?? []) as { from: string; message: Record<string, unknown> }[])
      .filter((entry) => entry.message["type"] === "answer" || entry.message["type"] === "question" || (entry.message["type"] === "message" && entry.message["kind"] === "prompt"))
      .map((entry) => (entry.message["type"] === "answer" ? `answer ${String(entry.message["question"])}: ${String(entry.message["button"])}` : entry.message["type"] === "question" ? `question ${String(entry.message["id"])}: ${String(entry.message["purpose"] ?? entry.message["kind"])}` : `prompt: ${String(entry.message["text"])}`))
    // A card large, browsed, back.
    const third = page.locator("[data-start-hand-card]").nth(2)
    await activate(third)
    await cardViewSettled(page)
    const opened = await viewedCard(page)
    if (touch) {
      const centre = await viewPicture(page)
      await touchGesture(page, [{ from: centre, to: { x: centre.x - 140, y: centre.y } }])
    } else await page.keyboard.press("ArrowRight")
    const browsed = await viewedCard(page)
    await shot("card-view")
    if (touch) await page.locator('[data-slot="card-lightbox-close"]').tap()
    else await page.keyboard.press("Escape")
    await page.locator('[data-slot="card-view"]').waitFor({ state: "detached" })
    results["look"] = { opened, browsed, panelStays: (await panel.count()) === 1 }
    check(opened.position === "3 von 7" && browsed.position === "4 von 7" && (await panel.count()) === 1, `${label}: looking at a card of the start hand ${JSON.stringify(results["look"])}`)
    // Closed: Forge's question stays; "Starthand ansehen" twice quickly opens it again, answering nothing.
    await activate(page.locator('[data-slot="hand-spread-close"]'))
    await panel.waitFor({ state: "detached" })
    const decision = page.getByRole("region", { name: "Entscheidung" })
    const stays = await decision.getByRole("group", { name: "Antworten, die Forge anbietet" }).getByRole("button").allTextContents()
    const reopen = page.locator("[data-start-hand-open]")
    const at = await reopen.boundingBox()
    if (at === null) throw new Error("\"Starthand ansehen\" has no box")
    if (touch) {
      await page.touchscreen.tap(at.x + at.width / 2, at.y + at.height / 2)
      await page.waitForTimeout(90)
      await page.touchscreen.tap(at.x + at.width / 2, at.y + at.height / 2)
    } else await page.mouse.dblclick(at.x + at.width / 2, at.y + at.height / 2)
    await panel.waitFor()
    await page.waitForTimeout(400)
    if ((await page.locator('[data-slot="card-view"]').count()) > 0) await page.keyboard.press("Escape")
    const inputsAfterLooking = await recordedInputs(page)
    results["closeAndReopen"] = { decisionKeeps: stays, inputsAtStart, inputsAfterLooking }
    check(stays.join("|") === "Behalten|Mulligan" && JSON.stringify(inputsAfterLooking) === JSON.stringify(inputsAtStart), `${label}: closing and reopening the start hand ${JSON.stringify(results["closeAndReopen"])}`)
    // Two mulligans. Forge's London mulligan (MulliganService, LondonMulligan.mulliganDraw): after each mulligan Forge
    // draws seven new cards and asks at once for the cards to put under the library - one per mulligan taken - and then
    // asks again whether to keep the smaller hand. The panel waits for Forge between the questions and shows each hand.
    // The question Forge asks now (a new id after every answer and every tap): the next one is another.
    let lastQuestion: string | null = null
    const startQuestion = () =>
      page.waitForFunction((last) => {
        const answer = document.querySelector('[data-start-answer="1"]') as HTMLButtonElement | null
        const question = document.querySelector("[data-start-question]")?.getAttribute("data-start-question") ?? null
        // The held choice in Forge's gap between two questions (data-start-pending) is no new question.
        if (answer === null || question === null || question === last || document.querySelector('[data-slot="card-view"]') !== null || document.querySelector("[data-start-pending]") !== null) return false
        const bottom = document.querySelectorAll("[data-bottom-toggle]").length > 0
        if (!bottom && answer.disabled) return false
        return { bottom, question, ids: [...document.querySelectorAll("[data-start-hand-card]")].map((card) => card.getAttribute("data-start-hand-card")).join(","), title: document.querySelector('[data-slot="hand-spread"] h2')?.textContent ?? "" }
      }, lastQuestion, { timeout: 120_000 }).then((handle) => handle.jsonValue() as Promise<{ bottom: boolean; question: string; ids: string; title: string }>)
    const rounds: Record<string, unknown>[] = []
    let mulligans = 0
    let toggled = 0
    let bottomFacts: Record<string, unknown> | null = null
    const before = await recordedInputs(page)
    for (let step = 0; step < 8; step++) {
      const now = await startQuestion().catch(async (error: unknown) => {
        await shot(`step-${step}-timeout`)
        throw new Error(`${label}: no start question at step ${step}: ${JSON.stringify({ rounds, now: await handIds(), page: ((await page.locator("body").innerText().catch(() => "")) || "").replace(/\s+/g, " ").slice(0, 600) })}`, { cause: error })
      })
      const cards = now.ids.split(",").filter((id) => id !== "")
      const settle = async () => {
        lastQuestion = await page.locator("[data-start-question]").getAttribute("data-start-question")
      }
      if (!now.bottom) {
        rounds.push({ step: "mulligan", cards: cards.length, ids: now.ids })
        check(cards.length === 7 - mulligans, `${label}: the hand to keep has ${cards.length} cards after ${mulligans} mulligans`)
        await shot(`keep-${mulligans}`)
        if (mulligans < 2) {
          mulligans++
          await settle()
          await answer(2)
          continue
        }
        await answer(1)
        break
      }
      // The choice for the bottom: the new hand (seven cards, other ones than before), Forge's OK off at first.
      const facts = await startHandFacts(page, `${label}: the choice for the bottom after mulligan ${mulligans}`, viewport, { cards: 7, toggles: true })
      const okOff = await page.locator('[data-start-answer="1"]').isDisabled()
      const previous = rounds.findLast((round) => round["step"] === "mulligan")?.["ids"]
      rounds.push({ step: "bottom", cards: cards.length, ids: now.ids, okOffAtFirst: okOff, newHand: now.ids !== previous })
      check(okOff && now.ids !== previous, `${label}: the choice for the bottom after mulligan ${mulligans} ${JSON.stringify(rounds.at(-1))}`)
      const toggles = page.locator("[data-bottom-toggle]")
      const choose = async (index: number, expectChosen: number) => {
        await page.waitForTimeout(ARMED_AFTER_MS)
        await activate(toggles.nth(index))
        toggled++
        await page.waitForFunction((count) => document.querySelector("[data-start-hand-chosen]")?.getAttribute("data-start-hand-chosen") === String(count), expectChosen, { timeout: 60_000 })
      }
      await choose(0, 1)
      if (bottomFacts === null) {
        // A card looked at in between (its view, the hand to browse), one taken back and chosen again. In the choice a
        // tap on the picture chooses (the project owner, 2026-10-14): looking is the long press, or the right click.
        const look = page.locator("[data-start-hand-card]").nth(1)
        if (touch) await touchHold(page, look, { holdMs: 750 })
        else await look.click({ button: "right" })
        await cardViewSettled(page)
        const midLook = await viewedCard(page)
        await startHandPictures(page)
        if (touch) await page.locator('[data-slot="card-lightbox-close"]').tap()
        else await page.keyboard.press("Escape")
        await page.locator('[data-slot="card-view"]').waitFor({ state: "detached" })
        await choose(0, 0)
        await choose(0, 1)
        bottomFacts = { facts, midLook }
        check(midLook.position === "2 von 7", `${label}: a card looked at during the choice ${JSON.stringify(midLook)}`)
      }
      for (let index = 1; index < mulligans; index++) await choose(index, index + 1)
      await page.waitForFunction(() => !(document.querySelector('[data-start-answer="1"]') as HTMLButtonElement | null)?.disabled, undefined, { timeout: 60_000 })
      const marked = await page.evaluate(() => [...document.querySelectorAll('[data-start-hand-card][data-mark="selected"]')].map((card) => card.getAttribute("data-start-hand-card")))
      check(marked.length === mulligans, `${label}: ${marked.length} cards marked for the bottom after ${mulligans} mulligans`)
      await shot(`bottom-${mulligans}`)
      await settle()
      await answer(1)
    }
    await panel.waitFor({ state: "detached", timeout: 180_000 })
    const afterChoice = await recordedInputs(page)
    results["rounds"] = rounds
    results["bottom"] = { ...bottomFacts, toggled, inputsBefore: before, inputsAfter: afterChoice }
    check(rounds.map((round) => round["step"]).join(",") === "mulligan,bottom,mulligan,bottom,mulligan", `${label}: Forge's start questions ${JSON.stringify(rounds.map((round) => round["step"]))}`)
    check(((afterChoice["card.tap"] ?? 0) - (before["card.tap"] ?? 0)) === toggled, `${label}: ${toggled} presses on the buttons for the bottom, ${(afterChoice["card.tap"] ?? 0) - (before["card.tap"] ?? 0)} taps sent`)
    // The game: Forge waits for the player on the table; five cards in the hand.
    await youAreAsked(page)
    await waitForDecision(page)
    const inputsAfterStart = await recordedInputs(page)
    const handSize = await page.locator('[data-area="hand"] button[data-slot="game-card"]').count()
    // Five cards kept; one more when the player's first decision comes after the draw of their own turn (on the draw).
    const firstView = await readTable(page)
    const drew = firstView.owner === "me" && firstView.turn >= 2
    results["handAfterStart"] = { cards: handSize, turn: firstView.turn, owner: firstView.owner, drew }
    check(handSize === (drew ? 6 : 5), `${label}: ${handSize} cards in the hand after two mulligans ${JSON.stringify(results["handAfterStart"])}`)
    const answers = (inputsAfterStart["answer"] ?? 0) - (inputsAtStart["answer"] ?? 0)
    check(answers === 5, `${label}: ${answers} answers for two mulligans, two choices for the bottom and keeping`)
    // A hand card on the table: its view browses the hand; nothing is sent.
    const handCard = page.locator('[data-area="hand"] button[data-slot="game-card"]').first()
    const point = await cardPoint(handCard)
    if (touch) await touchGesture(page, [{ from: { x: (await handCard.boundingBox())!.x + (point?.x ?? 10), y: (await handCard.boundingBox())!.y + (point?.y ?? 10) }, to: { x: (await handCard.boundingBox())!.x + (point?.x ?? 10), y: (await handCard.boundingBox())!.y + (point?.y ?? 10) } }], { holdMs: 750, steps: 1 })
    else await handCard.click({ button: "right", ...(point === undefined ? {} : { position: point }) })
    await cardViewSettled(page)
    const tableLook: Record<string, unknown> = { opened: await viewedCard(page), group: await page.locator('[data-slot="card-view"]').getByRole("group", { name: "Deine Hand durchsehen" }).count() }
    if (touch) {
      const centre = await viewPicture(page)
      await touchGesture(page, [{ from: centre, to: { x: centre.x - 140, y: centre.y } }])
    } else await page.keyboard.press("ArrowRight")
    tableLook["browsed"] = await viewedCard(page)
    await shot("table-hand-view")
    await page.keyboard.press("Escape")
    await page.locator('[data-slot="card-view"]').waitFor({ state: "detached" })
    const inputsAfterTableLook = await recordedInputs(page)
    tableLook["inputs"] = { before: inputsAfterStart, after: inputsAfterTableLook }
    results["tableHand"] = tableLook
    check((tableLook["opened"] as { position: string }).position === `1 von ${handSize}` && (tableLook["browsed"] as { position: string }).position === `2 von ${handSize}` && tableLook["group"] === 1, `${label}: a hand card's view on the table ${JSON.stringify(tableLook)}`)
    check(JSON.stringify(inputsAfterTableLook) === JSON.stringify(inputsAfterStart), `${label}: browsing the hand on the table sent an input ${JSON.stringify(tableLook["inputs"])}`)
    results["axe"] = await accessibility(page, `${label}: the table after the start`)
    await concedeGame(page)
    // The replay: the start hand only when asked, read only.
    await page.goto(new URL("/matches", base).href, { waitUntil: "domcontentloaded" })
    await page.getByRole("list", { name: "Gespeicherte Partien" }).getByRole("link", { name: "Ansehen", exact: true }).first().click()
    await page.getByRole("heading", { level: 1, name: "Wiedergabe", exact: true }).waitFor()
    const recordingBefore = JSON.stringify((await dumpDatabase(page, ["matchLog"]))["matchLog"])
    let replay: Record<string, unknown> | null = null
    for (let step = 0; step < 40 && replay === null; step++) {
      if ((await page.locator("[data-start-hand-open]").count()) > 0) {
        const autoOpened = await panel.count()
        await activate(page.locator("[data-start-hand-open]"))
        await panel.waitFor()
        const buttons = await page.locator("[data-start-answer]").evaluateAll((list) => list.map((button) => (button as HTMLButtonElement).disabled))
        await activate(page.locator("[data-start-hand-card]").first())
        await cardViewSettled(page)
        const card = await viewedCard(page)
        const offers = await page.locator('[data-slot="card-view-offer"]').count()
        await page.keyboard.press("Escape")
        await page.locator('[data-slot="card-view"]').waitFor({ state: "detached" })
        await page.keyboard.press("Escape")
        await panel.waitFor({ state: "detached" })
        replay = { step, autoOpened, buttonsOff: buttons.every(Boolean), card, offers }
        await shot("replay")
        break
      }
      const next = page.getByRole("button", { name: "Nächster Schritt" })
      if ((await next.count()) === 0 || (await next.isDisabled())) break
      await next.click()
      await page.waitForTimeout(150)
    }
    results["replay"] = replay
    check(replay !== null && replay["autoOpened"] === 0 && replay["buttonsOff"] === true && replay["offers"] === 0 && (replay["card"] as { position: string | null }).position === "1 von 7", `${label}: the replay's start hand ${JSON.stringify(replay)}`)
    check(JSON.stringify((await dumpDatabase(page, ["matchLog"]))["matchLog"]) === recordingBefore, `${label}: the replay changed the recording`)
    for (const error of pageLog.errors) check(false, `${label}: ${error}`)
    return results
  } finally {
    await context.close()
  }
}

// ── Land plays and refusal hints (prompt 51, --lands-only) ─────────────────

/** Recorded scenes of the land hints: the player's main phase (0/1), a land played (1/1, two lands refused), the AI's turn, the start questions. */
const LAND_SCENES: readonly { readonly scene: string; readonly chip: string | null; readonly turn: "mine" | "opponent" | null }[] = [
  { scene: "main-phase", chip: "Länder 0/1", turn: "mine" },
  { scene: "cast-x", chip: "Länder 1/1", turn: "mine" },
  { scene: "respond", chip: "Kein Land im KI-Zug", turn: "opponent" },
  { scene: "opening", chip: null, turn: null },
]

/** Forge's reasons as the table says them (src/game/land-labels.ts). */
const LIMIT_WORDS = "Dein Land für diesen Zug ist bereits gespielt."
const LIMIT_MANY_WORDS = "Deine Länder für diesen Zug sind bereits gespielt."
const NOT_YOUR_TURN_WORDS = "Länder spielst du nur in deinem eigenen Zug."
const TIMING_WORDS = "Ein Land spielst du nur in deiner Hauptphase, wenn der Stapel leer ist."
const UNOFFERED_ACTION_WORDS = "Forge bietet diese Aktion gerade nicht an."
const UNOFFERED_CARD_WORDS = "Mit dieser Karte bietet Forge gerade nichts an."

/**
 * The land plays on the player's strip, measured: one chip (or none before the first turn) with its words, on the
 * player's own strip, whole inside it and the window, over nothing else of the strip (the medallion, the piles); the
 * strip does not spill (stripFacts), and the table keeps its regions and battlefields (checkTableFits).
 */
async function landChipFacts(page: Page, label: string, viewport: Viewport, expected: { readonly chip: string | null; readonly turn: string | null }): Promise<Record<string, unknown>> {
  const facts = await page.evaluate(() => {
    const rect = (element: Element | null) => {
      if (element === null) return null
      const r = element.getBoundingClientRect()
      return { x: r.x, y: r.y, width: r.width, height: r.height }
    }
    const chips = [...document.querySelectorAll<HTMLElement>('[data-strip-fact="lands"]')]
    const chip = chips[0] ?? null
    const strip = chip?.closest(".table-strip") ?? null
    return {
      count: chips.length,
      shown: chip?.querySelector('[aria-hidden="true"]')?.textContent?.replace(/\s+/g, " ").trim() ?? null,
      turn: chip?.dataset["landsTurn"] ?? null,
      title: chip?.getAttribute("title") ?? null,
      own: chip?.closest('section[aria-label="Du"]') !== null && chip !== null,
      chip: rect(chip),
      strip: rect(strip),
      others: strip === null ? [] : [...strip.querySelectorAll('[data-slot="game-player"], [data-zone-pile], [data-strip-fact]:not([data-strip-fact="lands"]), .table-count')].map((element) => rect(element)!),
    }
  })
  check(facts.count === (expected.chip === null ? 0 : 1), `${label}: ${facts.count} land chips`)
  if (expected.chip !== null) {
    check(facts.shown === expected.chip && facts.turn === expected.turn && facts.own, `${label}: the land chip says "${facts.shown}" (${facts.turn}, own ${facts.own}), expected "${expected.chip}"`)
    check(facts.title !== null && facts.title.length > 20, `${label}: the land chip has no sentence ${facts.title}`)
    if (facts.chip !== null) {
      check(inside(facts.chip, viewport.width, viewport.height), `${label}: the land chip outside the window ${JSON.stringify(facts.chip)}`)
      check(facts.strip === null || (facts.chip.x >= facts.strip.x - 0.5 && facts.chip.x + facts.chip.width <= facts.strip.x + facts.strip.width + 0.5), `${label}: the land chip outside its strip ${JSON.stringify(facts)}`)
      for (const other of facts.others) check(!overlaps(facts.chip, other), `${label}: the land chip lies on another part of the strip ${JSON.stringify({ chip: facts.chip, other })}`)
    }
  }
  const strips = await stripFacts(page, label, viewport.touch)
  const fits = await checkTableFits(page, label)
  return { chip: facts.shown, turn: facts.turn, box: facts.chip === null ? null : { width: Math.round(facts.chip.width), height: Math.round(facts.chip.height) }, strips: strips["sides"], battlefields: { opponent: (fits["areas"] as Record<string, { height: number }>)["opponent-field"]?.height, mine: (fits["areas"] as Record<string, { height: number }>)["field"]?.height } }
}

/** The open card view's refusal note: its words, whole on screen, never on the card's picture or under another element. */
async function refusalNoteFacts(page: Page, label: string, viewport: Viewport, expected: string | null): Promise<Record<string, unknown>> {
  const view = page.locator('[data-slot="card-view"]')
  await view.waitFor()
  await animationsDone(view)
  const facts = await page.evaluate(() => {
    const rect = (element: Element | null) => {
      if (element === null) return null
      const r = element.getBoundingClientRect()
      return { x: r.x, y: r.y, width: r.width, height: r.height }
    }
    const note = document.querySelector('[data-slot="card-view-refusal"]')
    const box = rect(note)
    const top = box === null ? null : document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
    return {
      text: note?.textContent ?? null,
      refusal: note?.getAttribute("data-refusal") ?? null,
      box,
      picture: rect(document.querySelector('[data-slot="card-lightbox-picture"]')),
      onTop: top !== null && note !== null && note.contains(top),
      offer: document.querySelectorAll('[data-slot="card-view-offer"] button').length,
      name: document.querySelector('[data-slot="card-view"] h2')?.textContent ?? null,
    }
  })
  if (expected === null) check(facts.text === null, `${label}: a refusal note "${facts.text}" where none belongs`)
  else {
    check(facts.text === expected, `${label}: the card view says "${facts.text}", expected "${expected}"`)
    check(facts.box !== null && inside(facts.box, viewport.width, viewport.height) && facts.onTop, `${label}: the refusal note not whole on screen or covered ${JSON.stringify(facts)}`)
    check(facts.box === null || facts.picture === null || !overlaps(facts.box, facts.picture), `${label}: the refusal note lies on the card ${JSON.stringify(facts)}`)
    check(facts.offer === 0, `${label}: a refused card offers ${facts.offer} buttons`)
  }
  return { text: facts.text, refusal: facts.refusal, box: facts.box === null ? null : { width: Math.round(facts.box.width), height: Math.round(facts.box.height) } }
}

/** The toasts on the page now (sonner), their words. */
function toastTexts(page: Page): Promise<string[]> {
  return page.evaluate(() => [...document.querySelectorAll('[data-sonner-toast]:not([data-removed="true"])')].map((toast) => (toast.querySelector("[data-title]")?.textContent ?? toast.textContent ?? "").trim()))
}

/**
 * The land hints on recorded scenes in the real table (the harness; prompt 51):
 *  - at the eight sizes and the foldable's three: the player's land plays on their strip - "Länder 0/1" in the main
 *    phase, "Länder 1/1" after the land of the turn, "Kein Land im KI-Zug" in the AI's turn, nothing before the first
 *    turn -, whole on the strip, the strip not spilling, the battlefields keeping their room; axe at four sizes;
 *  - on a phone, a phone turned, the foldable closed and a desktop (touch, mouse and keyboard): the card view of a
 *    land refused for the turn says Forge's reason where its button would be, a spell Forge offers nothing for says
 *    that - browsing the hand changes the words, never pops anything up -, axe over the view; a refused land dropped
 *    on the battlefield sends nothing and says Forge's reason once (a second drop replaces it).
 * The harness records every tap and answer: none of this sends anything.
 */
async function landsHarness(executablePath: string): Promise<Record<string, unknown>> {
  log("Land hints (recorded scenes in the real table)")
  const server = await createServer({ root, configFile: path.join(root, "vite.config.ts"), logLevel: "warn", server: { host: "127.0.0.1", port: 0 } })
  await server.listen()
  const base = server.resolvedUrls?.local[0]
  if (!base) throw new Error("the dev server did not report its URL")
  const results: Record<string, unknown> = {}
  const harnessBrowser = await launchBrowser(executablePath)
  try {
    const warm = await harnessBrowser.newPage()
    await warm.goto(new URL("/scripts/e2e/table-harness.html?scene=cast-x", base).href, { waitUntil: "domcontentloaded", timeout: 300_000 })
    await warm.close()
    const sizes: Record<string, unknown> = {}
    const axeAt = new Set(["small-phone", "phone-landscape", "fold-open", "desktop"])
    for (const viewport of [...RESPONSIVE_VIEWPORTS, ...FOLD_VIEWPORTS]) {
      const context = await newContext(harnessBrowser, viewport)
      try {
        const scenes: Record<string, unknown> = {}
        for (const { scene, chip, turn } of LAND_SCENES) {
          const page = await context.newPage()
          const pageLog = watch(page)
          const label = `land hints (${viewport.name}, ${scene})`
          await openScene(page, base, scene)
          await page.locator('[data-slot="game-board"] section[aria-label="Du"]').waitFor({ timeout: 60_000 })
          await page.waitForTimeout(150)
          scenes[scene] = await landChipFacts(page, label, viewport, { chip, turn })
          if (scene === "cast-x" || (scene === "respond" && viewport.name === "small-phone")) await page.screenshot({ path: path.join(reportDir, "screens", `lands-${viewport.name}-${scene}.png`) })
          if (scene === "cast-x" && axeAt.has(viewport.name)) (scenes[scene] as Record<string, unknown>)["axe"] = await accessibility(page, label)
          check((await harnessTaps(page)).length === 0 && (await harnessAnswers(page)).length === 0, `${label}: showing the table sent an input`)
          for (const error of pageLog.errors) check(false, `${label}: ${error}`)
          await page.close()
        }
        sizes[viewport.name] = { layout: tableLayoutOf(viewport.width, viewport.height), scenes }
      } finally {
        await context.close()
      }
    }
    results["sizes"] = sizes
    const interactions: Record<string, unknown> = {}
    for (const viewport of [VIEWPORTS[0]!, RESPONSIVE_VIEWPORTS[2]!, FOLD_VIEWPORTS[0]!, VIEWPORTS[2]!]) {
      const context = await newContext(harnessBrowser, viewport)
      try {
        interactions[viewport.name] = await landsInteractions(context, base, viewport)
      } finally {
        await context.close()
      }
    }
    results["interactions"] = interactions
  } finally {
    await harnessBrowser.close()
    await server.close()
  }
  return results
}

async function landsInteractions(context: BrowserContext, base: string, viewport: Viewport): Promise<Record<string, unknown>> {
  const label = `land hints (${viewport.name})`
  const touch = viewport.touch
  const page = await context.newPage()
  const pageLog = watch(page)
  const results: Record<string, unknown> = {}
  const safe = async (what: string) => check((await harnessTaps(page)).length === 0 && (await harnessAnswers(page)).length === 0, `${label}: ${what} sent an input ${JSON.stringify({ taps: await harnessTaps(page), answers: await harnessAnswers(page) })}`)
  // The scene "cast-x": the player's land of the turn played (1/1), the Gebirge (46) and the Sumpf (13) refused (limit),
  // Schwarzer Ritus (54) and Lichtbogen-Spur (7) without Forge's offer; Forge asks for X (a blocking question).
  await openScene(page, base, "cast-x")
  const hand = (id: number) => page.locator(`[data-area="hand"] button[data-slot="game-card"][data-card="${id}"]`)
  const open = async (id: number) => {
    const card = hand(id)
    const own = await cardPoint(card)
    // A long press (touch) or a right click (mouse) looks at a card in every step; the keyboard: Enter on the card.
    if (touch) {
      const box = (await card.boundingBox())!
      const at = own === undefined ? { x: box.x + box.width / 2, y: box.y + box.height / 2 } : { x: box.x + own.x, y: box.y + own.y }
      await touchGesture(page, [{ from: at, to: at }], { holdMs: 700, steps: 1 })
    } else await card.click({ button: "right", ...(own === undefined ? {} : { position: own }) })
    await cardViewSettled(page)
  }
  // The harness's own notices (the card data set up) go first: only what the hints show is counted.
  await page.waitForFunction(() => document.querySelector("[data-sonner-toast]") === null, undefined, { timeout: 15_000 }).catch(() => undefined)
  await open(46)
  results["limit"] = await refusalNoteFacts(page, `${label}: the Gebirge after the land of the turn`, viewport, LIMIT_WORDS)
  results["axe"] = await accessibility(page, `${label}: card view with Forge's reason`)
  await page.screenshot({ path: path.join(reportDir, "screens", `lands-${viewport.name}-card-view.png`) })
  // Browsing: the next cards - Forge's reason for the Sumpf, "nothing offered" for a spell; nothing pops up, nothing is sent.
  const seen: Record<string, unknown> = {}
  const order = ["46", "54", "7", "13"]
  for (let step = 1; step < order.length; step++) {
    if (touch) {
      const centre = await viewPicture(page)
      await touchGesture(page, [{ from: centre, to: { x: centre.x - 140, y: centre.y } }])
    } else await page.keyboard.press("ArrowRight")
    await startHandPictures(page)
    const card = await viewedCard(page)
    check(card.id === order[step], `${label}: browsing showed card ${card.id}, expected ${order[step]}`)
    seen[card.id ?? "?"] = await refusalNoteFacts(page, `${label}: browsed to ${card.id}`, viewport, card.id === "13" ? LIMIT_WORDS : UNOFFERED_CARD_WORDS)
  }
  results["browsed"] = seen
  check((await toastTexts(page)).length === 0, `${label}: looking and browsing popped up ${JSON.stringify(await toastTexts(page))}`)
  await safe("looking and browsing")
  if (touch) await page.locator('[data-slot="card-lightbox-close"]').tap()
  else await page.keyboard.press("Escape")
  await page.locator('[data-slot="card-view"]').waitFor({ state: "detached" })
  // Keyboard (desktop): Tab to the hand, Enter on a card opens its view with the same words.
  if (!touch) {
    await hand(13).focus()
    await page.keyboard.press("Enter")
    await cardViewSettled(page)
    results["keyboard"] = await refusalNoteFacts(page, `${label}: the Sumpf opened with Enter`, viewport, LIMIT_WORDS)
    await page.keyboard.press("Escape")
    await page.locator('[data-slot="card-view"]').waitFor({ state: "detached" })
  }
  // A refused land dropped on the battlefield: nothing sent, Forge's reason once; a second drop replaces it.
  const field = await battlefieldPoint(page)
  await dragCard(page, hand(46), field, touch)
  await page.waitForTimeout(600)
  const first = await toastTexts(page)
  await dragCard(page, hand(13), field, touch)
  await page.waitForTimeout(600)
  const second = await toastTexts(page)
  // A spell Forge offers nothing for (Schwarzer Ritus): only that.
  await dragCard(page, hand(54), field, touch)
  await page.waitForTimeout(600)
  const spell = await toastTexts(page)
  results["drops"] = { first, second, spell }
  check(JSON.stringify(first) === JSON.stringify([LIMIT_WORDS]) && JSON.stringify(second) === JSON.stringify([LIMIT_WORDS]) && JSON.stringify(spell) === JSON.stringify([UNOFFERED_ACTION_WORDS]), `${label}: the refused drops said ${JSON.stringify({ first, second, spell })}`)
  check((await hand(46).count()) === 1 && (await hand(13).count()) === 1 && (await hand(54).count()) === 1, `${label}: a refused card left the hand`)
  await page.screenshot({ path: path.join(reportDir, "screens", `lands-${viewport.name}-drop.png`) })
  results["toastAxe"] = await accessibility(page, `${label}: the drop's reason`)
  await safe("dropping refused lands")
  for (const error of pageLog.errors) check(false, `${label}: ${error}`)
  await page.close()
  return results
}

/** Prompt 51: the decks of the land game - the player's Forests and Exploration (an additional land each turn), the AI's Mountains. */
function landDecks(): readonly unknown[] {
  const now = new Date().toISOString()
  const deck = (name: string, main: readonly { readonly count: number; readonly name: string }[]) => ({
    id: randomUUID(),
    name,
    format: "constructed",
    main,
    sideboard: [],
    commander: [],
    source: { kind: "arena", text: `Deck\n${main.map((entry) => `${entry.count} ${entry.name}`).join("\n")}`, importedAt: now },
    createdAt: now,
    updatedAt: now,
  })
  return [
    deck("E2E Länder", [
      { count: 34, name: "Forest" },
      { count: 26, name: "Exploration" },
    ]),
    deck("E2E Länder KI", [{ count: 60, name: "Mountain" }]),
  ]
}

/**
 * The land hints in a real game with the real engine (prompt 51, `--lands-only`), with Forge's auto-pass "Immer fragen"
 * (so Forge asks in every step, also in the second main phase and the AI's turn) and the AI's turn at "Schnell":
 *  - the player's first land: "Länder 0/1" before, "Länder 1/1" after; a second Forest in the same turn is refused - the
 *    card view says Forge's reason where its button would be, a drop sends nothing and says the same reason;
 *  - Exploration cast: Forge allows two ("Länder 1/2"), the next Forest is playable and played ("Länder 2/2"), a third
 *    refused in Forge's plural words; a spell Forge does not offer (another Exploration without mana) dropped: only
 *    that Forge offers nothing;
 *  - the second main phase shares the limit (the chip still used up, the reason the same);
 *  - the AI's turn: "Kein Land im KI-Zug" and Forge's reason on a Forest; the player's beginning of the turn: Forge's
 *    reason "not now";
 *  - the next own turn: Forge counts afresh, a Forest is playable again.
 * Every input counted in the game's recording (the player's messages): the hints send nothing.
 */
async function landsInRealGame(browser: Browser, base: string, viewport: Viewport): Promise<Record<string, unknown>> {
  const label = `land hints (${viewport.name}, real game)`
  const touch = viewport.touch
  const context = await newContext(browser, viewport)
  const page = await context.newPage()
  const pageLog = watch(page)
  const started = Date.now()
  const results: Record<string, unknown> = {}
  const shot = (name: string) => page.screenshot({ path: path.join(reportDir, "screens", `lands-${viewport.name}-game-${name}.png`) })
  try {
    await loadDecks(page, base, landDecks())
    // The settings: Forge asks at every priority ("Immer fragen"), the AI's turn fast.
    await page.goto(new URL("/settings", base).href, { waitUntil: "domcontentloaded" })
    const settings = page.getByRole("region", { name: "Gegnerzug" })
    await settings.waitFor()
    await page.waitForFunction(() => document.querySelector('[aria-labelledby="settings-opponent-turn-title"] [role="radio"]:not([disabled])') !== null)
    await settings.getByRole("radio", { name: /^Schnell/ }).click()
    await settings.getByRole("radio", { name: /^Immer fragen/ }).click()
    await page.waitForFunction(() => [...document.querySelectorAll('[aria-labelledby="settings-opponent-turn-title"] [role="radio"]')].some((radio) => radio.getAttribute("aria-checked") === "true" && (document.getElementById(radio.getAttribute("aria-labelledby") ?? "")?.textContent ?? "").startsWith("Immer fragen")), undefined, { timeout: 10_000 })
    await page.waitForTimeout(300)
    await page.goto(new URL("/play", base).href, { waitUntil: "domcontentloaded" })
    await chooseDeck(page, "Dein Deck wählen", "E2E Länder")
    await chooseDeck(page, "Deck der KI wählen", "E2E Länder KI")
    await enginePanel(page).getByText("Bereit", { exact: true }).waitFor({ timeout: 180_000 })
    results["startMs"] = await startAndWait(page)
    const decision = page.getByRole("region", { name: "Entscheidung" })
    const answers = decision.getByRole("group", { name: "Antworten, die Forge anbietet" })
    const card = (id: number) => page.locator(`[data-area="hand"] button[data-slot="game-card"][data-card="${id}"]`)
    const inputs = async () => ((await dumpDatabase(page, ["matchLog"]))["matchLog"] ?? []).filter((entry) => (entry as { from: string }).from === "player").length
    /** The player's inputs since `before`, once the recorder has stored them (it writes in batches of 100 ms). */
    const sentSince = async (before: number, expected: number) => {
      for (let tries = 0; tries < 20 && (await inputs()) - before < expected; tries++) await page.waitForTimeout(150)
      return (await inputs()) - before
    }
    const activate = async (locator: Locator) => (touch ? locator.tap() : locator.click())
    const press = async (name: string) => {
      const button = answers.getByRole("button", { name, exact: true })
      await button.waitFor()
      await page.waitForTimeout(ARMED_AFTER_MS)
      await activate(button)
    }
    const named = (text: string, names: readonly string[]) => names.some((name) => text.startsWith(name))
    const FOREST = ["Wald", "Forest"]
    const EXPLORATION = ["Erforschung", "Exploration"]
    const chip = () => page.evaluate(() => document.querySelector('[data-strip-fact="lands"] [aria-hidden="true"]')?.textContent?.replace(/\s+/g, " ").trim() ?? null)
    const chipChanged = (before: string | null) => page.waitForFunction((was) => (document.querySelector('[data-strip-fact="lands"] [aria-hidden="true"]')?.textContent?.replace(/\s+/g, " ").trim() ?? null) !== was, before, { timeout: 60_000 })
    /** Looks at hand card `id`: its card view's refusal note (or none), closed again; nothing may be sent. */
    const look = async (id: number, expected: string | null, what: string) => {
      const before = await inputs()
      const target = card(id)
      const own = await cardPoint(target)
      if (touch) await target.tap(own === undefined ? {} : { position: own })
      else await target.click(own === undefined ? {} : { position: own })
      await cardViewSettled(page)
      const facts = await refusalNoteFacts(page, `${label}: ${what}`, viewport, expected)
      await shot(what.replace(/[^a-z0-9]+/gi, "-").toLowerCase())
      const axe = await accessibility(page, `${label}: ${what}`)
      if (touch) await page.locator('[data-slot="card-lightbox-close"]').tap()
      else await page.keyboard.press("Escape")
      await page.locator('[data-slot="card-view"]').waitFor({ state: "detached" })
      check((await inputs()) === before, `${label}: looking at a card (${what}) sent an input`)
      return { ...facts, axe }
    }
    /** Drops hand card `id` on the battlefield where Forge refuses it: nothing sent, `expected` once. */
    const refusedDrop = async (id: number, expected: string, what: string) => {
      const before = await inputs()
      await dragCard(page, card(id), await battlefieldPoint(page), touch)
      await page.waitForTimeout(800)
      const said = await toastTexts(page)
      const after = await inputs()
      check(after === before && (await card(id).count()) === 1 && said.includes(expected), `${label}: dropping ${what} ${JSON.stringify({ said, before, after, inHand: await card(id).count() })}`)
      return { said, sent: after - before }
    }
    const goals: Record<string, unknown> = {}
    const steps: string[] = []
    let firstTurn: number | null = null
    let allowedTwo = false
    let extraTurn: number | null = null
    for (let step = 0; step < 400 && Date.now() - started < 900_000; step++) {
      await youAreAsked(page)
      await waitForDecision(page)
      await page.waitForTimeout(200)
      const view = await readTable(page)
      steps.push(`${view.turn}:${view.phase}:${view.kind}`)
      if (view.kind === "Entscheidung") {
        await press(view.answers.some((button) => button.name === "Spielen") ? "Spielen" : view.answers.find((button) => button.enabled)!.name)
        continue
      }
      if (view.kind === "Mulligan") {
        await press("Behalten")
        continue
      }
      if (view.kind !== "Priorität") {
        // Exploration's resolution asks nothing; anything else (paying its cost) is answered with Forge's first offer, never "Abbrechen".
        const ok = view.answers.find((button) => button.enabled && button.name !== "Abbrechen")
        if (ok === undefined) {
          check(false, `${label}: an unexpected decision "${view.kind}" (${view.line} ${view.text})`)
          break
        }
        await press(ok.name)
        continue
      }
      const stackEmpty = view.answers.some((button) => button.meaning === "pass" && button.name === "Weiter")
      if (!stackEmpty) {
        await press("Verrechnen lassen")
        continue
      }
      const shown = await chip()
      const forests = view.hand.filter((each) => named(each.label, FOREST))
      const playableForest = forests.find((each) => each.mark === "usable")
      const refusedForest = forests.find((each) => each.mark !== "usable")
      const mainOwn = view.owner === "me" && (view.phase === "MAIN1" || view.phase === "MAIN2")
      // The AI's turn: no numbers, Forge's reason on a Forest of the hand.
      if (view.owner === "ai" && goals["opponent"] === undefined && forests.length > 0) {
        check(shown === "Kein Land im KI-Zug", `${label}: in the AI's turn the chip says "${shown}"`)
        goals["opponent"] = { turn: view.turn, phase: view.phase, chip: shown, look: await look(forests[0]!.id, NOT_YOUR_TURN_WORDS, "a Forest in the AI's turn") }
      }
      // The player's beginning of the turn (Forge asks in the upkeep or the draw step): Forge's reason "not now".
      if (view.owner === "me" && (view.phase === "UPKEEP" || view.phase === "DRAW") && goals["timing"] === undefined && forests.length > 0) {
        goals["timing"] = { turn: view.turn, phase: view.phase, chip: shown, look: await look(forests[0]!.id, TIMING_WORDS, "a Forest at the beginning of the turn") }
      }
      if (mainOwn && view.phase === "MAIN1" && firstTurn === null && playableForest !== undefined && forests.length >= 2 && /^Länder 0\/1$/.test(shown ?? "")) {
        // 1. The first land of the turn: 0/1, played by dragging, 1/1.
        const before = await inputs()
        await dragCard(page, card(playableForest.id), await battlefieldPoint(page), touch)
        await page.waitForFunction((id) => document.querySelector(`section[aria-label="Dein Spielfeld"] [data-card="${id}"], section[aria-label="Dein Spielfeld"] [data-pile-cards~="${id}"]`) !== null, String(playableForest.id), { timeout: 60_000 })
        await chipChanged(shown).catch(() => undefined)
        const after = await chip()
        const sent = await sentSince(before, 1)
        check(after === "Länder 1/1" && sent === 1, `${label}: after the first land the chip says "${after}", ${sent} inputs`)
        firstTurn = view.turn
        goals["first"] = { turn: view.turn, before: shown, after }
        await shot("first-land")
        continue
      }
      if (mainOwn && view.turn === firstTurn && goals["second"] === undefined && refusedForest !== undefined) {
        // 2. The second land of the same turn: Forge's reason in the card view and on a drop; nothing sent.
        check(shown === "Länder 1/1", `${label}: before the second land the chip says "${shown}"`)
        goals["second"] = { chip: shown, look: await look(refusedForest.id, LIMIT_WORDS, "the second Forest of the turn"), drop: await refusedDrop(refusedForest.id, LIMIT_WORDS, "the second Forest of the turn") }
        continue
      }
      const exploration = view.hand.find((each) => named(each.label, EXPLORATION) && each.mark === "usable")
      if (mainOwn && goals["second"] !== undefined && !allowedTwo && exploration !== undefined && view.phase === "MAIN1" && shown === "Länder 1/1") {
        // 3. Exploration: dragged onto the battlefield (cast; Forge's priority with it on the stack is passed above).
        const before = await inputs()
        await dragCard(page, card(exploration.id), await battlefieldPoint(page), touch)
        await page.waitForFunction((was) => document.querySelector('[data-slot="game-decision"]')?.getAttribute("data-question") !== was, view.question, { timeout: 60_000 })
        const sent = await sentSince(before, 1)
        check(sent === 1, `${label}: casting Exploration sent ${sent} inputs`)
        allowedTwo = true
        extraTurn = view.turn
        continue
      }
      if (mainOwn && view.turn === extraTurn && goals["extra"] === undefined && shown === "Länder 1/2" && playableForest !== undefined) {
        // 4. Forge allows two: the next Forest is playable and played - 2/2; a third is refused in Forge's plural words.
        await dragCard(page, card(playableForest.id), await battlefieldPoint(page), touch)
        await page.waitForFunction((id) => document.querySelector(`section[aria-label="Dein Spielfeld"] [data-card="${id}"], section[aria-label="Dein Spielfeld"] [data-pile-cards~="${id}"]`) !== null, String(playableForest.id), { timeout: 60_000 })
        await chipChanged(shown).catch(() => undefined)
        const after = await chip()
        check(after === "Länder 2/2", `${label}: after the second land with Exploration the chip says "${after}"`)
        goals["extra"] = { before: shown, after }
        await shot("two-lands")
        continue
      }
      if (mainOwn && view.turn === extraTurn && goals["extra"] !== undefined && goals["extraRefused"] === undefined) {
        const third = view.hand.find((each) => named(each.label, FOREST) && each.mark !== "usable")
        const spell = view.hand.find((each) => named(each.label, EXPLORATION) && each.mark !== "usable")
        goals["extraRefused"] = {
          chip: shown,
          look: third === undefined ? "no third Forest in the hand" : await look(third.id, LIMIT_MANY_WORDS, "a third Forest with Exploration"),
          spell: spell === undefined ? "no Exploration left in the hand" : await refusedDrop(spell.id, UNOFFERED_ACTION_WORDS, "an Exploration Forge does not offer"),
        }
        continue
      }
      if (view.owner === "me" && view.phase === "MAIN2" && view.turn === firstTurn && goals["main2"] === undefined && refusedForest !== undefined) {
        // 5. The second main phase shares the limit.
        check(shown === "Länder 1/1" || shown === "Länder 2/2", `${label}: in the second main phase the chip says "${shown}"`)
        goals["main2"] = { chip: shown, look: await look(refusedForest.id, shown === "Länder 2/2" ? LIMIT_MANY_WORDS : LIMIT_WORDS, "a Forest in the second main phase") }
        await shot("main2")
        await press("Weiter")
        continue
      }
      if (view.owner === "me" && view.phase === "MAIN1" && firstTurn !== null && view.turn > firstTurn && goals["next"] === undefined) {
        // 6. The next own turn: Forge counts afresh, a Forest is playable again.
        check(/^Länder 0\/[12]$/.test(shown ?? "") && (playableForest !== undefined || forests.length === 0), `${label}: the next own turn: chip "${shown}", Forests ${JSON.stringify(forests)}`)
        goals["next"] = { turn: view.turn, chip: shown, playable: playableForest !== undefined }
        await shot("next-turn")
      }
      if (goals["next"] !== undefined && !allowedTwo && view.owner === "me" && view.phase === "MAIN1" && shown === "Länder 0/1" && playableForest !== undefined && view.hand.some((each) => named(each.label, EXPLORATION))) {
        // Exploration not yet cast (none in the hand before): the land of this turn first, then Exploration (above).
        await dragCard(page, card(playableForest.id), await battlefieldPoint(page), touch)
        await chipChanged(shown).catch(() => undefined)
        continue
      }
      // Done once Exploration's turn is over too (it may come in a later turn, when the hand had none before).
      if (goals["next"] !== undefined && (goals["extraRefused"] !== undefined || view.turn > (firstTurn ?? 0) + 8) && view.owner === "me" && view.phase === "MAIN1" && view.turn !== extraTurn) break
      await press("Weiter")
    }
    results["goals"] = goals
    check(["first", "second", "main2", "opponent", "next", "extra", "extraRefused"].every((goal) => goals[goal] !== undefined), `${label}: not everything was reached ${JSON.stringify({ goals: Object.keys(goals), steps: steps.slice(-40) })}`)
    results["steps"] = steps.length
    await concedeGame(page)
    for (const error of pageLog.errors) check(false, `${label}: ${error}`)
    results["ms"] = Date.now() - started
    return results
  } finally {
    await context.close()
  }
}


// ── Jumpstart (prompt 61) ─────────────────────────────────────────────────

/** Four Jumpstart halves of 20, a normal deck and a Commander deck - cards the engine knows (engine/fixtures/decks). */
function jumpstartDecks(): readonly unknown[] {
  const now = new Date().toISOString()
  const deck = (name: string, main: Record<string, number>, commander: Record<string, number> = {}) => {
    const entries = (cards: Record<string, number>) => Object.entries(cards).map(([card, count]) => ({ count, name: card }))
    const text = (title: string, cards: Record<string, number>) => `${title}\n${entries(cards).map((entry) => `${entry.count} ${entry.name}`).join("\n")}`
    return {
      id: randomUUID(),
      name,
      format: Object.keys(commander).length > 0 ? "commander" : "constructed",
      main: entries(main),
      sideboard: [],
      commander: entries(commander),
      source: { kind: "arena", text: Object.keys(commander).length > 0 ? `${text("Commander", commander)}\n\n${text("Deck", main)}` : text("Deck", main), importedAt: now },
      createdAt: now,
      updatedAt: now,
    }
  }
  return [
    deck("E2E Hälfte Goblins", { Mountain: 8, "Raging Goblin": 2, "Goblin Piker": 2, "Gray Ogre": 2, "Hill Giant": 2, Shock: 2, "Lightning Bolt": 2 }),
    deck("E2E Hälfte Elfen", { Forest: 8, "Llanowar Elves": 2, "Grizzly Bears": 2, "Centaur Courser": 2, "Giant Spider": 2, "Giant Growth": 2, "Trained Armodon": 2 }),
    deck("E2E Hälfte Feuer", { Mountain: 8, "Goblin Raider": 2, "Canyon Minotaur": 2, "Volcanic Hammer": 2, "Fire Elemental": 2, "Raging Goblin": 2, Shock: 2 }),
    deck("E2E Hälfte Wildnis", { Forest: 8, "Runeclaw Bear": 2, "Kalonian Tusker": 2, "Rampant Growth": 2, "Craw Wurm": 2, "Grizzly Bears": 2, "Llanowar Elves": 2 }),
    deck("E2E Normal", { Mountain: 24, "Raging Goblin": 12, Shock: 12, "Hill Giant": 12 }),
    deck("E2E Commander", { Mountain: 99 }, { "Krenko, Mob Boss": 1 }),
  ]
}

/**
 * The mode comes from the deck (prompt 61) on the play page, at `viewport`: the first choice lists every deck with its
 * mode, a half brings "Zweite Hälfte" at once, the second half's and the AI's pickers offer only halves and say how many
 * decks they leave out, the first half cannot be chosen twice, nothing asks for a mode; axe in every state, touch
 * targets of 44 px. With `play`, a real Jumpstart game against two random halves of the AI follows: Forge gets one deck
 * of 40, the game page names the mode and both halves, the game is conceded, the match list and the replay name them.
 */
async function jumpstartPlayPage(browser: Browser, base: string, viewport: Viewport, play: boolean): Promise<Record<string, unknown>> {
  const label = `jumpstart (${viewport.name})`
  const context = await newContext(browser, viewport)
  const page = await context.newPage()
  const pageLog = watch(page)
  const started = Date.now()
  const results: Record<string, unknown> = {}
  const axe: Record<string, number> = {}
  const shot = (name: string) => page.screenshot({ path: path.join(reportDir, "screens", `jumpstart-${viewport.name}-${name}.png`) })
  const looked = async (name: string) => {
    axe[name] = await accessibility(page, `${label}: ${name}`)
    await shot(name)
  }
  const picker = async (trigger: string) => {
    await page.getByRole("button", { name: trigger }).click()
    const dialog = page.getByRole("dialog", { name: trigger })
    await dialog.waitFor()
    await animationsDone(dialog)
    return dialog
  }
  const option = (dialog: Locator, deck: string) => dialog.getByRole("button", { name: new RegExp(`^${deck}( gewählt)?$`) })
  const hiddenNote = (dialog: Locator) => dialog.locator('[data-slot="deck-picker-hidden"]').textContent().then((text) => text?.trim() ?? null, () => null)
  try {
    await loadDecks(page, base, jumpstartDecks())
    await page.goto(new URL("/play", base).href, { waitUntil: "domcontentloaded" })
    await page.getByText("Noch kein Deck gewählt.").waitFor()
    check((await page.getByRole("radio").count()) === 0 && (await page.getByText(/Modus wählen|Format wählen/).count()) === 0, `${label}: the play page asks for a mode`)

    // 1. The first choice: every deck, each with its mode.
    let dialog = await picker("Dein Deck wählen")
    const descriptions: Record<string, string> = {}
    for (const deck of ["E2E Hälfte Goblins", "E2E Normal", "E2E Commander"]) {
      descriptions[deck] = ((await option(dialog, deck).getAttribute("aria-describedby").then(async (ids) => page.evaluate((list) => (list ?? "").split(" ").map((id) => document.getElementById(id)?.textContent ?? "").join(" "), ids))) ?? "").replace(/\s+/g, " ").trim()
    }
    check(descriptions["E2E Hälfte Goblins"]?.startsWith("Jumpstart-Hälfte 20 Karten") && descriptions["E2E Normal"]?.startsWith("Normal 60 Karten") && descriptions["E2E Commander"]?.startsWith("Commander 99 Karten"), `${label}: the first choice's modes ${JSON.stringify(descriptions)}`)
    check((await dialog.getByRole("button").filter({ hasText: /^E2E / }).count()) === 6 && (await hiddenNote(dialog)) === null, `${label}: the first choice does not list all six decks`)
    results["firstChoice"] = descriptions
    await looked("first-choice")
    await option(dialog, "E2E Hälfte Goblins").click()
    await overlaysGone(page)

    // 2. At once: the second half, the start says what is missing.
    await page.getByText("Noch keine zweite Hälfte gewählt.").waitFor()
    const note = ((await page.locator("#play-start-note").first().textContent()) ?? "").trim()
    check(note === "Wähle die zweite Hälfte deines Jumpstart-Decks.", `${label}: the start note says "${note}"`)
    check(await page.getByRole("button", { name: "Partie starten" }).first().isDisabled(), `${label}: a game can start with one half`)
    await looked("second-half-missing")

    // 3. The second half: only halves, the first one disabled, a line for the others.
    dialog = await picker("Zweite Hälfte wählen")
    const secondNote = await hiddenNote(dialog)
    check(secondNote === "2 Decks passen nicht zu Jumpstart.", `${label}: the second half's picker says "${secondNote}"`)
    check((await option(dialog, "E2E Normal").count()) === 0 && (await option(dialog, "E2E Commander").count()) === 0, `${label}: the second half's picker offers decks of another mode`)
    check(await option(dialog, "E2E Hälfte Goblins").isDisabled(), `${label}: the first half can be chosen twice`)
    if (viewport.touch) {
      const heights = await dialog.getByRole("button").evaluateAll((buttons) => buttons.map((button) => button.getBoundingClientRect().height))
      check(heights.every((height) => height >= 44), `${label}: a choice in the second half's picker under 44 px ${JSON.stringify(heights)}`)
    }
    await looked("second-half-picker")
    await option(dialog, "E2E Hälfte Elfen").click()
    await overlaysGone(page)
    await page.getByText("Zufällig – deine beiden anderen Jumpstart-Hälften.").waitFor()

    // 4. The AI's halves: random from the other two halves, the others left out with a line.
    dialog = await picker("Hälften der KI wählen")
    const aiNote = await hiddenNote(dialog)
    check(aiNote === "2 Decks passen nicht zu Jumpstart.", `${label}: the AI's picker says "${aiNote}"`)
    check(!(await dialog.getByRole("button", { name: /^Zufällig/ }).isDisabled()), `${label}: random halves for the AI are not possible`)
    await looked("ai-picker")
    await page.keyboard.press("Escape")
    await overlaysGone(page)
    const touchRows = viewport.touch ? await page.getByRole("group", { name: "Decks der Partie" }).getByRole("button").evaluateAll((buttons) => buttons.map((button) => button.getBoundingClientRect().height)) : []
    check(touchRows.every((height) => height >= 44), `${label}: a button of the play page under 44 px ${JSON.stringify(touchRows)}`)
    await looked("ready")

    if (play) {
      // 5. A real Jumpstart game: two random halves of the AI, one deck of 40 each.
      await enginePanel(page).getByText("Bereit", { exact: true }).waitFor({ timeout: 180_000 })
      results["startMs"] = await startAndWait(page)
      const header = ((await dumpDatabase(page, ["matches"]))["matches"] ?? []) as { human: { deck: { name: string; main: { count: number }[] } }; ai: { deck: { name: string; main: { count: number }[] } }; format: string }[]
      const match = header.at(-1)
      const total = (deck: { main: { count: number }[] } | undefined) => (deck?.main ?? []).reduce((sum, entry) => sum + entry.count, 0)
      check(match?.format === "constructed" && match.human.deck.name === "Jumpstart: E2E Hälfte Goblins + E2E Hälfte Elfen" && total(match.human.deck) === 40, `${label}: the recorded player's deck ${JSON.stringify({ format: match?.format, name: match?.human.deck.name, cards: total(match?.human.deck) })}`)
      const aiName = match?.ai.deck.name ?? ""
      check(/^Jumpstart: E2E Hälfte (Feuer|Wildnis) \+ E2E Hälfte (Feuer|Wildnis)$/.test(aiName) && aiName.split(" + ").length === 2 && new Set(aiName.replace("Jumpstart: ", "").split(" + ")).size === 2 && total(match?.ai.deck) === 40, `${label}: the AI's random halves ${JSON.stringify({ aiName, cards: total(match?.ai.deck) })}`)
      results["decks"] = { human: match?.human.deck.name, ai: aiName }
      const { result } = await concedeGame(page)
      const facts = ((await result.textContent()) ?? "").replace(/\s+/g, " ")
      check(facts.includes("ModusJumpstart") && facts.includes("Du (Jumpstart: E2E Hälfte Goblins + E2E Hälfte Elfen)") && facts.includes(`Forge-KI (${aiName})`), `${label}: the game's result names ${facts.slice(0, 400)}`)
      await looked("game-result")
      await page.goto(new URL("/matches", base).href, { waitUntil: "domcontentloaded" })
      await page.getByText("Jumpstart: E2E Hälfte Goblins + E2E Hälfte Elfen gegen Forge-KI").waitFor()
      await looked("matches")
    }
    for (const error of pageLog.errors.filter((each) => !droppedPicture(each))) check(false, `${label}: ${error}`)
    results["axe"] = axe
    results["ms"] = Date.now() - started
    return results
  } finally {
    await context.close()
  }
}

// ── Prompt 62: the match report ───────────────────────────────────────────

/** The report's outline (src/matches/report-words.ts HEADINGS), in its binding order. */
const REPORT_OUTLINE = [
  "# OpenMana-Partiebericht",
  "## 1. Vorwort für die lesende KI",
  "## 2. Kopf",
  "## 3. Deckliste des Spielers",
  "## 4. Starthand und Mulligan",
  "## 5. Zugprotokoll",
  "## 6. Spielende",
  "## Anhang A – Kennung → Name",
  "## Anhang B – Deckliste der Forge-KI (während der Partie nicht bekannt)",
  "## Anhang C – Herkunft",
] as const

/** What a saved report must hold: the outline in order, every turn with its parts, Forge's number of turns. */
function checkReportText(text: string, label: string): Record<string, unknown> {
  const lines = text.split("\n")
  const at = REPORT_OUTLINE.map((heading) => lines.indexOf(heading))
  check(at.every((index) => index >= 0) && at.every((index, i) => i === 0 || index > at[i - 1]!), `${label}: the report's outline ${JSON.stringify(at)}`)
  const turns = [...text.matchAll(/^### Zug (\d+) \((\d+)\. Zug (des Spielers|der Forge-KI)\)$/gm)].map(([, turn, , side]) => ({ turn: Number(turn), side }))
  check(turns.length > 0, `${label}: the report has no turn`)
  const sections = text.split("\n### Zug ").slice(1).map((part) => part.split("\n## ")[0]!)
  for (const section of sections) {
    const player = /Zug des Spielers\)/.test(section.split("\n")[0]!)
    const parts = ["#### Lage zu Beginn", "#### Ablauf", ...(player ? ["#### Ungenutzte Möglichkeiten"] : []), "#### Stand am Zugende"]
    check(parts.every((part) => section.includes(`\n${part}\n`)), `${label}: Zug ${section.slice(0, 30)} lacks a part`)
  }
  const forge = /Zugzahl laut Forge: (\d+)\./.exec(text)
  if (forge !== null) check(Number(forge[1]) === turns.at(-1)?.turn, `${label}: the last turn ${turns.at(-1)?.turn} is not Forge's ${forge[1]}`)
  check(text.includes("Diese Liste war dem Spieler während der Partie **nicht bekannt**."), `${label}: appendix B is not marked as unknown`)
  return { bytes: Buffer.byteLength(text), turns: turns.length, decisions: (text.match(/\*\*E\d+\*\* · /g) ?? []).length, forgeTurns: forge?.[1] ?? null }
}

/**
 * "Bericht speichern" on the recorded fixture game (protocol 9; src/test/fixtures/replay.json) in the match list and
 * the replay's menu at a small phone, the foldable's three sizes and a desktop: the same Markdown file from both,
 * touch targets, no overflow, axe; a recording of an older protocol imported beside it has the button disabled with
 * the replay's words.
 */
async function reportFromRecording(browser: Browser, base: string): Promise<Record<string, unknown>> {
  log("Match report (recorded fixture game: match list and replay menu, an older protocol disabled with the replay's words)")
  const fixture = JSON.parse(fs.readFileSync(path.join(root, "src/test/fixtures/replay.json"), "utf8"))
  const older = structuredClone(fixture.replay)
  older.match.id = "00000000-0000-4000-8000-000000000062"
  older.match.startedAt = new Date(Date.parse(fixture.replay.match.startedAt) - 3_600_000).toISOString()
  older.match.endedAt = new Date(Date.parse(fixture.replay.match.endedAt) - 3_600_000).toISOString()
  older.match.engine.protocol = 8
  for (const entry of older.log as { matchId: string; from: string; message: Record<string, unknown> }[]) {
    entry.matchId = older.match.id
    if (entry.from === "engine" && (entry.message["type"] === "game.started" || entry.message["type"] === "engine.ready")) entry.message["protocol"] = 8
  }
  const unreadable = "Diese Aufzeichnung verwendet ein anderes Engine-Protokoll. JSON speichern bleibt verfügbar."
  const result: Record<string, unknown> = {}
  for (const viewport of [RESPONSIVE_VIEWPORTS[0]!, ...FOLD_VIEWPORTS, VIEWPORTS[2]!]) {
    const label = `report ${viewport.name}`
    const context = await newContext(browser, viewport)
    const page = await context.newPage()
    const pageLog = watch(page)
    const workers = countWorkers(page)
    try {
      await page.goto(new URL("/matches", base).href, { waitUntil: "networkidle" })
      await page.getByText("Noch keine Partien", { exact: true }).waitFor()
      const file = page.getByLabel("Wiedergabedatei")
      await file.setInputFiles({ name: "recorded-forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture.replay)) })
      await page.getByText("Wiedergabe geladen", { exact: true }).waitFor()
      await file.setInputFiles({ name: "older-protocol.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(older)) })
      const list = page.getByRole("list", { name: "Gespeicherte Partien" })
      await list.getByRole("listitem").nth(1).waitFor()
      const readable = list.getByRole("listitem").nth(0)
      const old = list.getByRole("listitem").nth(1)
      // The older protocol: disabled, described by the replay's words.
      const oldButton = old.getByRole("button", { name: "Bericht speichern" })
      const described = await oldButton.evaluate((button) => document.getElementById(button.getAttribute("aria-describedby") ?? "")?.textContent ?? null)
      check((await oldButton.isDisabled()) && described === unreadable, `${label}: the older protocol's button ${JSON.stringify({ disabled: await oldButton.isDisabled(), described })}`)
      check(await old.getByRole("button", { name: "JSON speichern" }).isEnabled(), `${label}: JSON speichern of the older protocol is disabled`)
      await page.waitForFunction(() => document.querySelector("[data-sonner-toast]") === null, undefined, { timeout: 10_000 })
      const button = readable.getByRole("button", { name: "Bericht speichern" })
      await button.scrollIntoViewIfNeeded()
      const box = await button.boundingBox()
      if (viewport.touch) check(box !== null && box.height >= 44, `${label}: "Bericht speichern" under 44 px ${JSON.stringify(box)}`)
      const fromList = await downloaded(page, () => button.click())
      check(fromList.name === `openmana-partiebericht-${fixture.replay.match.id}.md`, `${label}: file name ${fromList.name}`)
      const facts = checkReportText(fromList.text, `${label} (list)`)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      check(overflow <= 0, `${label}: the match list overflows by ${overflow} px`)
      const listAxe = await accessibility(page, `${label}: match list`)
      // Only the viewport: a full-page screenshot ends Chrome's touch emulation for the rest of the page (pointer: coarse goes).
      await page.screenshot({ path: path.join(reportDir, "screens", `report-list-${viewport.name}.png`) })
      // The replay's menu: the same file.
      await readable.getByRole("link", { name: "Ansehen", exact: true }).click()
      await page.getByRole("button", { name: "Wiedergabemenü" }).click()
      const menu = page.getByRole("dialog", { name: "Wiedergabe", exact: true })
      await menu.waitFor()
      await animationsDone(menu)
      const menuButton = menu.getByRole("button", { name: "Bericht speichern" })
      await menuButton.scrollIntoViewIfNeeded()
      const menuBox = await menuButton.boundingBox()
      if (viewport.touch) check(menuBox !== null && menuBox.height >= 44, `${label}: the menu's "Bericht speichern" under 44 px ${JSON.stringify(menuBox)}`)
      const menuAxe = await accessibility(page, `${label}: replay menu`)
      const fromMenu = await downloaded(page, () => menuButton.click())
      check(fromMenu.name === fromList.name && fromMenu.text === fromList.text, `${label}: the replay's report differs from the list's`)
      await page.screenshot({ path: path.join(reportDir, "screens", `report-menu-${viewport.name}.png`) })
      // The older protocol's replay page: the same words, the report disabled.
      await page.goto(new URL(`/matches/${older.match.id}`, base).href, { waitUntil: "networkidle" })
      const pageButton = page.getByRole("button", { name: "Bericht speichern" })
      await pageButton.waitFor()
      const pageDescribed = await pageButton.evaluate((element) => document.getElementById(element.getAttribute("aria-describedby") ?? "")?.textContent ?? null)
      check((await pageButton.isDisabled()) && pageDescribed === unreadable, `${label}: the older protocol's replay page ${JSON.stringify({ disabled: await pageButton.isDisabled(), pageDescribed })}`)
      const olderAxe = await accessibility(page, `${label}: older protocol`)
      check(workers.created() === 0, `${label}: an engine started`)
      result[viewport.name] = { ...facts, listAxe, menuAxe, olderAxe, overflow, button: box, menuButton: menuBox }
      for (const error of pageLog.errors) check(false, `${label}: ${error}`)
    } finally {
      await context.close()
    }
  }
  return result
}

/** The decks of the report's real game: creatures, burn and lands for the player, creatures for the AI. */
function reportDecks(): readonly unknown[] {
  const now = new Date().toISOString()
  const deck = (name: string, main: readonly { readonly count: number; readonly name: string }[]) => ({
    id: randomUUID(),
    name,
    format: "constructed",
    main,
    sideboard: [],
    commander: [],
    source: { kind: "arena", text: `Deck\n${main.map((entry) => `${entry.count} ${entry.name}`).join("\n")}`, importedAt: now },
    createdAt: now,
    updatedAt: now,
  })
  return [
    deck("E2E Bericht", [
      { count: 24, name: "Mountain" },
      { count: 12, name: "Goblin Piker" },
      { count: 12, name: "Hill Giant" },
      { count: 12, name: "Shock" },
    ]),
    deck("E2E Bericht KI", [
      { count: 24, name: "Forest" },
      { count: 18, name: "Llanowar Elves" },
      { count: 18, name: "Grizzly Bears" },
    ]),
  ]
}

/** What the player did in a recorded game (from the recording only): the prompt's five things to have in the report. */
function playedFacts(log: readonly { from: string; message: Record<string, unknown> }[]): Record<"land" | "cast" | "attack" | "block" | "passWithPlayable", boolean> {
  const facts = { land: false, cast: false, attack: false, block: false, passWithPlayable: false }
  let me: number | null = null
  type RecordedState = { players: { id: number; me: boolean; zones: { hand: { playable?: boolean }[] } }[] }
  let state = null as RecordedState | null
  const questions = new Map<number, { kind: string; purpose?: string; buttons?: { nr: number; meaning?: string }[] }>()
  for (const entry of log) {
    const message = entry.message
    if (entry.from === "engine") {
      if (message["type"] === "state") {
        const recorded = message as unknown as RecordedState
        state = recorded
        me ??= recorded.players.find((player) => player.me)?.id ?? null
      } else if (message["type"] === "question") questions.set(message["id"] as number, message as never)
      else if (message["type"] === "observation") {
        for (const action of message["actions"] as { kind: string; player: number | null; blocks?: { blockers: unknown[] }[] }[]) {
          if (action.player !== me) continue
          if (action.kind === "land") facts.land = true
          if (action.kind === "cast") facts.cast = true
          if (action.kind === "attack") facts.attack = true
          if (action.kind === "block" && (action.blocks ?? []).some((each) => each.blockers.length > 0)) facts.block = true
        }
      }
    } else if (message["type"] === "answer" && message["kind"] === "buttons") {
      const question = questions.get(message["question"] as number)
      const meaning = question?.buttons?.find((button) => button.nr === message["button"])?.meaning
      const hand = state?.players.find((player) => player.me)?.zones.hand ?? []
      if (question?.purpose === "priority" && meaning === "pass" && hand.some((card) => card.playable === true)) facts.passWithPlayable = true
    }
  }
  return facts
}

/**
 * Prompt 62 with the real engine: a whole game on a phone through the readiness player (lands, spells, attacks,
 * blocks, passes), played again with the next seed until the recording holds a land play, a spell, an attack and a
 * block of the player and a pass with a playable card in the hand (at most three games); then "Bericht speichern" in
 * the match list and the replay's menu, the same file, its outline, the player's actions in its words; the match list
 * at the foldable's three sizes with axe. Report and JSON are kept in the report directory (the example for Seafile).
 */
async function matchReportInRealGame(browser: Browser, base: string): Promise<Record<string, unknown>> {
  const viewport = VIEWPORTS[0]!
  const label = `report game (${viewport.name})`
  log(`Match report of a real game (${viewport.name}, real engine)`)
  const context = await newContext(browser, viewport)
  const page = await context.newPage()
  const pageLog = watch(page)
  const workers = countWorkers(page)
  const results: Record<string, unknown> = {}
  try {
    await loadDecks(page, base, reportDecks())
    const games: Record<string, unknown>[] = []
    let facts: Record<string, boolean> = {}
    let matchId = ""
    for (let attempt = 0; attempt < 4; attempt++) {
      await page.goto(new URL("/play", base).href, { waitUntil: "domcontentloaded" })
      await chooseDeck(page, "Dein Deck wählen", "E2E Bericht")
      await chooseDeck(page, "Deck der KI wählen", "E2E Bericht KI")
      await enginePanel(page).getByText("Bereit", { exact: true }).waitFor({ timeout: 180_000 })
      const startMs = await startAndWait(page)
      // A game the readiness player itself gives up on (its own gesture checks) is conceded and the next seed played:
      // what is under test here is the report of a whole game, not the player.
      let played: Awaited<ReturnType<typeof playGame>>
      try {
        played = await playGame(page, {
          id: `report-${attempt}`,
          seed: 6200 + attempt,
          touch: viewport.touch,
          mulligan: attempt === 0,
          maxMinutes: 20,
          check: (condition, message) => {
            check(condition, message)
            return Boolean(condition)
          },
          shot: async (name) => {
            await page.screenshot({ path: path.join(reportDir, "screens", `report-game-${name}.png`) })
          },
          notices: [],
        })
      } catch (error) {
        const reason = (error as Error).message.split("\n")[0] ?? ""
        log(`  ${label}: game ${attempt + 1}: the readiness player stopped (${reason.slice(0, 200)}); conceded, next seed`)
        games.push({ seed: 6200 + attempt, startMs, playerStopped: reason })
        await concedeGame(page)
        continue
      }
      check(played.result !== null, `${label}: game ${attempt + 1} did not reach Forge's result`)
      await page.waitForTimeout(500)
      const db = await dumpDatabase(page, ["matches", "matchLog"])
      const match = ((db["matches"] ?? []) as { id: string; startedAt: string }[]).sort((a, b) => b.startedAt.localeCompare(a.startedAt))[0]!
      matchId = match.id
      const log2 = ((db["matchLog"] ?? []) as { matchId: string; seq: number; from: string; message: Record<string, unknown> }[]).filter((entry) => entry.matchId === match.id).sort((a, b) => a.seq - b.seq)
      facts = playedFacts(log2)
      games.push({ seed: 6200 + attempt, startMs, result: played.result, turns: played.turns, ms: played.ms, entries: log2.length, facts })
      log(`  ${label}: game ${attempt + 1}: ${played.result}, ${played.turns} turns, ${JSON.stringify(facts)}`)
      if (Object.values(facts).every(Boolean)) break
    }
    results["games"] = games
    check(Object.values(facts).every(Boolean), `${label}: no game had a land play, a spell, an attack, a block and a pass with a playable card ${JSON.stringify(facts)}`)

    // The match list: the report and the JSON.
    await page.goto(new URL("/matches", base).href, { waitUntil: "domcontentloaded" })
    const list = page.getByRole("list", { name: "Gespeicherte Partien" })
    const item = list.getByRole("listitem").nth(0)
    await item.waitFor()
    const fromList = await downloaded(page, () => item.getByRole("button", { name: "Bericht speichern" }).click())
    const json = await downloaded(page, () => item.getByRole("button", { name: "JSON speichern" }).click())
    check(fromList.name === `openmana-partiebericht-${matchId}.md` && json.name === `openmana-wiedergabe-${matchId}.json`, `${label}: file names ${fromList.name}, ${json.name}`)
    results["report"] = checkReportText(fromList.text, label)
    const text = fromList.text
    const said = {
      land: /\] Der Spieler spielt ein Land: /.test(text),
      cast: /\] Der Spieler wirkt /.test(text),
      attack: /\] Der Spieler greift an \(nach E\d+\):/.test(text),
      block: /\] Der Spieler legt Blocker fest \(nach E\d+\):\n {2}- .+ blockt /.test(text),
      passWithPlayable: /Angebot: [^\n]*spielbar markiert: [^\n]*Hand[^\n]*\n {2}- Antwort: passt/.test(text),
      unusedRead: /Gelesen beim letzten Passen in einer eigenen Hauptphase/.test(text),
      damageWithSource: /fügt (dem Spieler|der Forge-KI) \d+ Schadenspunkte? zu \(nach E\d+\)/.test(text),
    }
    results["said"] = said
    check(said.land && said.cast && said.attack && said.block && said.passWithPlayable && said.damageWithSource, `${label}: the report does not tell what the player did ${JSON.stringify(said)}`)
    check(text.includes(`Zugzahl laut Forge: `) && text.includes("- Status: beendet"), `${label}: the report's end`)
    const forgeEnd = ((await dumpDatabase(page, ["matches"]))["matches"] as { id: string; end: { turns: number } | null }[]).find((each) => each.id === matchId)?.end
    check(forgeEnd !== null && forgeEnd !== undefined && text.includes(`Zugzahl laut Forge: ${forgeEnd.turns}.`), `${label}: Forge's ${forgeEnd?.turns} turns are not the report's`)
    // The replay's menu: the same file.
    await item.getByRole("link", { name: "Ansehen", exact: true }).click()
    await page.getByRole("button", { name: "Wiedergabemenü" }).click()
    const menu = page.getByRole("dialog", { name: "Wiedergabe", exact: true })
    await menu.waitFor()
    await animationsDone(menu)
    results["menuAxe"] = await accessibility(page, `${label}: replay menu`)
    const fromMenu = await downloaded(page, () => menu.getByRole("button", { name: "Bericht speichern" }).click())
    check(fromMenu.text === fromList.text, `${label}: the replay's report differs from the list's`)
    await page.keyboard.press("Escape")
    // The match list at the foldable's sizes.
    const sizes: Record<string, unknown> = {}
    for (const size of FOLD_VIEWPORTS) {
      await page.setViewportSize({ width: size.width, height: size.height })
      await page.goto(new URL("/matches", base).href, { waitUntil: "domcontentloaded" })
      const button = list.getByRole("listitem").nth(0).getByRole("button", { name: "Bericht speichern" })
      await button.scrollIntoViewIfNeeded()
      const box = await button.boundingBox()
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      check(box !== null && box.height >= 44 && overflow <= 0, `${label} ${size.name}: the button ${JSON.stringify(box)}, overflow ${overflow}`)
      const axe = await accessibility(page, `${label} ${size.name}: match list`)
      await page.screenshot({ path: path.join(reportDir, "screens", `report-game-list-${size.name}.png`) })
      sizes[size.name] = { box, overflow, axe }
    }
    results["sizes"] = sizes
    const again = await downloaded(page, () => list.getByRole("listitem").nth(0).getByRole("button", { name: "Bericht speichern" }).click())
    check(again.text === fromList.text, `${label}: a second report of the same recording differs`)
    results["files"] = { report: fromList.name, json: json.name }
    check(workers.max() <= 1, `${label}: ${workers.max()} engine workers at once`)
    for (const error of pageLog.errors.filter((each) => !droppedPicture(each))) check(false, `${label}: ${error}`)
    return results
  } finally {
    await context.close()
  }
}

// ── Run ──────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  fs.rmSync(reportDir, { recursive: true, force: true })
  fs.mkdirSync(path.join(reportDir, "screens", "full"), { recursive: true })
  if (!process.argv.includes("--no-build")) {
    log("Build")
    await build({ root, configFile: path.join(root, "vite.config.ts"), logLevel: "warn" })
  }
  const id = engineId()
  report["engineId"] = id
  const server = await preview({ root, configFile: path.join(root, "vite.config.ts"), logLevel: "warn", preview: { host: "127.0.0.1", port: 0 } })
  const base = server.resolvedUrls?.local[0]
  if (!base) throw new Error("vite preview did not report its URL")
  const executablePath = process.env["OPENMANA_CHROME"] || chromium.executablePath()
  const browser = await launchBrowser(executablePath)
  report["browser"] = `${path.basename(executablePath)} ${browser.version()}`
  log(`Chrome ${browser.version()}, app at ${base}`)
  try {
    if (oryxOnly) {
      await checkAssetLinks(base, "preview")
      await oryxNavigation(browser, base)
    } else if (responsiveOnly) {
      report["scope"] = "Every application route, empty/populated states and overlays at eight emulated viewports, retaining normal real Play prewarming. Real Forge resize invariance is checked in the full suite separately."
      report["responsive"] = await responsiveSurfaces(executablePath, base)
      await surfaces(executablePath, base, id)
    } else if (replayOnly) {
      report["replay"] = await replayLibrary(browser, base)
    } else if (dragOnly) {
      report["scope"] = "Playing by dragging in two real games with the real engine (mouse on a desktop, a thumb on a phone); no complete application suite."
      report["drag"] = { desktop: await dragInRealGame(browser, base, VIEWPORTS[2]!), phone: await dragInRealGame(browser, base, VIEWPORTS[0]!) }
    } else if (opponentOnly) {
      report["scope"] = "Following the opponent's turn in two real games with the real engine (a thumb on a phone, mouse and keyboard on a desktop): stage, tempo, stepwise \"Weiter\", interruption, layouts, background, less motion, settings and replay; no complete application suite."
      // OPENMANA_OPPONENT_ONLY=phone|desktop runs one of the two games (while working on it); both by default.
      const which = process.env["OPENMANA_OPPONENT_ONLY"]
      report["opponent"] = {
        ...(which === "desktop" ? {} : { phone: await opponentTurnInRealGame(browser, base, VIEWPORTS[0]!) }),
        ...(which === "phone" ? {} : { desktop: await opponentTurnInRealGame(browser, base, VIEWPORTS[2]!) }),
      }
    } else if (startHandOnly) {
      report["scope"] = "The start hand in full screen and browsing the hand (prompt 50): the recorded mulligan in the real table at the eight sizes and the foldable's three, gestures on a phone, a phone turned and a desktop, and two real games with the real engine (a thumb on a phone, mouse and keyboard on a desktop: two mulligans, the London mulligan's choice, the hand browsed on the table, the replay); no complete application suite."
      // OPENMANA_STARTHAND_ONLY=harness|phone|desktop runs one part (while working on it); all by default.
      const which = process.env["OPENMANA_STARTHAND_ONLY"]
      report["startHand"] = {
        ...(which === undefined || which === "phone" ? { phone: await startHandInRealGame(browser, base, VIEWPORTS[0]!) } : {}),
        ...(which === undefined || which === "desktop" ? { desktop: await startHandInRealGame(browser, base, VIEWPORTS[2]!) } : {}),
        ...(which === undefined || which === "harness" ? { harness: await startHandHarness(executablePath) } : {}),
      }
    } else if (landsOnly) {
      report["scope"] = "The land plays and refusal hints (prompt 51): recorded scenes in the real table at the eight sizes and the foldable's three (the strip's land chip, the battlefields' room, axe), the card view's reason and the refused drop on a phone, a phone turned, the foldable closed and a desktop, and two real games with the real engine (a thumb on a phone, mouse and keyboard on a desktop: the first land, the second refused, Exploration, the second main phase, the AI's turn, the next own turn); no complete application suite."
      // OPENMANA_LANDS_ONLY=harness|phone|desktop runs one part (while working on it); all by default.
      const which = process.env["OPENMANA_LANDS_ONLY"]
      report["lands"] = {
        ...(which === undefined || which === "phone" ? { phone: await landsInRealGame(browser, base, VIEWPORTS[0]!) } : {}),
        ...(which === undefined || which === "desktop" ? { desktop: await landsInRealGame(browser, base, VIEWPORTS[2]!) } : {}),
        ...(which === undefined || which === "harness" ? { harness: await landsHarness(executablePath) } : {}),
      }
    } else if (jumpstartOnly) {
      report["scope"] = "The mode from the deck (prompt 61): Jumpstart halves on the play page at the phone, the foldable's three sizes and a desktop (badges, the second half at once, pickers that leave out other modes and say how many, no half twice, axe, touch targets), and one real Jumpstart game with the real engine on the phone (two random halves of the AI, one deck of 40 each, the result and the match list naming both halves); the complete games to Forge's result are the readiness games jumpstart and jumpstart-fold; no complete application suite."
      const jumpstart: Record<string, unknown> = { phone: await jumpstartPlayPage(browser, base, VIEWPORTS[0]!, true) }
      for (const viewport of [...FOLD_VIEWPORTS, VIEWPORTS[2]!]) jumpstart[viewport.name] = await jumpstartPlayPage(browser, base, viewport, false)
      report["jumpstart"] = jumpstart
    } else if (reportOnly) {
      report["scope"] = "The match report (prompt 62): the recorded fixture game's report from the match list and the replay's menu at a small phone, the foldable's three sizes and a desktop (an older protocol disabled with the replay's words), and one real game with the real engine on a phone (a land play, a spell, an attack, a block and a pass with a playable card in the hand), its report from both pages at the foldable's sizes; no complete application suite."
      report["reportRecording"] = await reportFromRecording(browser, base)
      report["reportGame"] = await matchReportInRealGame(browser, base)
    } else if (focusedTable || tableOnly) {
      report["scope"] = tableOnly ? `All ${(TABLE_SCENES.length + BUILT_SCENES.length) * TABLE_VIEWPORTS.length} recorded/built scene/viewport checks and every original table/history/decision/combat/zone interaction; no fresh engine boot or complete application suite.` : helpOnly ? "Recorded Forge scenes and explicitly built question families; help, target markings, three viewports; no engine boot or full application suite." : historyOnly ? "Recorded real Forge log entries and current card inspection, three viewports; no engine boot or full application suite." : zonesOnly ? "Recorded Forge zones and explicitly built DFC presentation, three viewports, one page at a time; no engine boot or complete application regression suite." : "Recorded Forge combat scenes and one built order request, three viewports, one page at a time; no engine boot or complete application regression suite."
      await browser.close()
      report["gameTable"] = await tableHarness(executablePath)
    } else {
      await httpChecks(base, id)
      await devServerChecks(browser, id)
      await surfaces(executablePath, base, id)
      report["responsive"] = await responsiveSurfaces(executablePath, base)
      report["engine"] = [await engine(browser, base, id, VIEWPORTS[2]!), await engine(browser, base, id, VIEWPORTS[0]!)]
      report["replay"] = await replayLibrary(browser, base)
      report["reportRecording"] = await reportFromRecording(browser, base)
      await localData(browser, base)
      await localDataQuota(executablePath, base)
      await cardData(browser, base)
      await deckImport(browser, base, id)
      await pwa(base, executablePath)
      await withoutIsolation(browser)
      await oryxCloud(browser, base)
      await oryxNavigation(browser, base)
      await browser.close()
      report["gameTable"] = await tableHarness(executablePath)
    }
  } finally {
    await browser.close()
    await new Promise<void>((resolve) => server.httpServer.close(() => resolve()))
  }
  report["failures"] = failures
  fs.writeFileSync(path.join(reportDir, "report.json"), `${JSON.stringify(report, null, 2)}\n`)
  log(`\n${responsiveOnly ? "Responsive " : tableOnly ? "Table " : helpOnly ? "Help " : combatOnly ? "Combat " : zonesOnly ? "Zones " : historyOnly ? "History " : ""}${failures.length === 0 ? "E2E OK" : `E2E FAILED (${failures.length})`} – report: ${path.relative(root, path.join(reportDir, "report.json"))}`)
  process.exitCode = failures.length === 0 ? 0 : 1
}

/**
 * A card picture Chrome dropped because its card left the screen before it loaded (ERR_ABORTED) - in a real game the
 * stage's cards come and go with the AI's actions (prompt 49), as the table's cards do in its sections above: no failure
 * of the page or of Scryfall's (the readiness games and the live check count the same way). Any other failed request counts.
 */
function droppedPicture(error: string): boolean {
  return /^\[requestfailed\] https:\/\/cards\.scryfall\.io\/.* net::ERR_ABORTED$/.test(error)
}

/** Same browser configuration for application checks and each bounded table run. */
function launchBrowser(executablePath: string): Promise<Browser> {
  return chromium.launch({ executablePath, headless: true, args: ["--no-sandbox", ...graphicsArgs(), NO_REAL_CLOUD] })
}

await main()
