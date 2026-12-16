import { assert, describe, it } from "vitest"
import fn from "./"

describe("index.ts exports", () => {
    it("should export a function", () => {
        assert.typeOf(fn, "function")
    })
})
