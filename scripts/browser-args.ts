/*
 * How the test browsers draw - the one place for it (end-to-end tests, PWA test, readiness games).
 *
 * Headless Chrome draws with the processor (--disable-gpu, as always). Only when PRUEF_GPU=1 is set - the Dropzone test
 * dispatcher does that for a command its declaration file lists as "with a graphics card" - it draws on the card.
 */
export function graphicsArgs(env: NodeJS.ProcessEnv = process.env): string[] {
  return env["PRUEF_GPU"] === "1"
    ? ["--ignore-gpu-blocklist", "--enable-gpu", "--use-gl=angle", "--use-angle=gl-egl"]
    : ["--disable-gpu"]
}
