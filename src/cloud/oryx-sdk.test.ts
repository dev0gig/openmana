// @vitest-environment node
/*
 * The ORYX SDK is an unchanged copy of the master in oryx-games/shared (every
 * game carries the same file; it is never edited here). An update copies both
 * files anew and changes the checksums below - nothing else.
 */
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { ORYX_SDK_VERSION } from "./oryx-sdk.js"

const sha256 = (file: string) => createHash("sha256").update(readFileSync(path.join(import.meta.dirname, file))).digest("hex")

describe("the vendored ORYX SDK", () => {
  it("is oryx-games/shared/oryx-sdk.js 1.2.0, byte for byte, with its types", () => {
    expect(ORYX_SDK_VERSION).toBe("1.2.0")
    expect(sha256("oryx-sdk.js")).toBe("7f9988659123bcfa7b987a9361976736b8fa4059a4867ec5b4ab6399192fb404")
    expect(sha256("oryx-sdk.d.ts")).toBe("39139fbfab9150d86df2efb0358f9b1a03af5d40535872ad3d295e0eb137a9cf")
  })
})
