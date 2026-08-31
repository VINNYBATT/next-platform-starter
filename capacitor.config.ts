/**
 * Capacitor is NOT wired into the build yet (MASTER PROMPT §23, Phase 17)
 * — this file only reserves the shape so the mobile shell can be added
 * later without moving business logic. All product logic already lives
 * outside React components (in /engines, /providers, /services), which is
 * the part that actually has to be portable; this config is the thin
 * remainder.
 *
 * To activate: `npm install @capacitor/core @capacitor/cli`, then
 * `npx cap add ios` / `npx cap add android`, pointing `webDir` at a static
 * export or a bundled build of this app. `@capacitor/cli` is intentionally
 * NOT a dependency yet (§23: "do not require Capacitor to be fully
 * configured for production on day one"), so this is typed structurally
 * instead of importing `CapacitorConfig` — swap to that import once the
 * package is installed.
 */
interface CapacitorConfigShape {
  appId: string;
  appName: string;
  webDir: string;
  bundledWebRuntime: boolean;
}

const config: CapacitorConfigShape = {
  appId: 'com.othersidebet.app',
  appName: 'OtherSideBet',
  webDir: 'out',
  bundledWebRuntime: false,
};

export default config;
