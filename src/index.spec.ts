import { describe, it } from "vitest"
import assert from "node:assert"
import fn from "./"

describe("index.ts exports", () => {
    it("should export a function", () => {
        assert.strictEqual(typeof fn, "function")
    })

    it("should run", () => {
        assert.strictEqual(fn(), "Hello world")
    })
})
