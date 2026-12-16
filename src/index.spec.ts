import assert from "node:assert"
import { Type } from "typebox"
import * as v from "valibot"
import { describe, it } from "vitest"
import defaultExport, {
    applyMetadata,
    convertAny,
    convertArray,
    convertBigInt,
    convertBoolean,
    convertEnum,
    convertInteger,
    convertIntersect,
    convertLiteral,
    convertNever,
    convertNull,
    convertNumber,
    convertObject,
    convertRecord,
    convertSchema,
    convertString,
    convertSymbol,
    convertTuple,
    convertUndefined,
    convertUnion,
    convertUnknown,
    convertVoid,
    toValibot,
    typeboxToValibot
} from "./"

describe("typeboxToValibot", () => {
    describe("Direct and named exports", () => {
        it("should verify default export and alias identity", () => {
            assert.strictEqual(defaultExport, typeboxToValibot)
            assert.strictEqual(toValibot, typeboxToValibot)
        })

        it("should support direct invocation of isolated converter functions", () => {
            assert.strictEqual(v.is(convertString({}), "str"), true)
            assert.strictEqual(v.is(convertNumber({}), 123), true)
            assert.strictEqual(v.is(convertInteger({}), 123), true)
            assert.strictEqual(v.is(convertBigInt({}), 123n), true)
            assert.strictEqual(v.is(convertLiteral({ const: "lit" }), "lit"), true)
            assert.strictEqual(v.is(convertBoolean(), true), true)
            assert.strictEqual(v.is(convertNull(), null), true)
            assert.strictEqual(v.is(convertUndefined(), undefined), true)
            assert.strictEqual(v.is(convertVoid(), undefined), true)
            assert.strictEqual(v.is(convertSymbol(), Symbol("x")), true)
            assert.strictEqual(v.is(convertAny(), 123), true)
            assert.strictEqual(v.is(convertUnknown(), 123), true)
            assert.strictEqual(v.is(convertNever(), 123), false)
            assert.strictEqual(v.is(convertArray({}, convertSchema), [1, 2]), true)
            assert.strictEqual(v.is(convertObject({}, convertSchema), {}), true)
            assert.strictEqual(v.is(convertRecord({}, convertSchema), { a: 1 }), true)
            assert.strictEqual(v.is(convertTuple({}, convertSchema), []), true)
            assert.strictEqual(v.is(convertUnion({ anyOf: [{ type: "string" }] }, convertSchema), "a"), true)
            assert.strictEqual(v.is(convertIntersect({ allOf: [{ type: "string" }] }, convertSchema), "a"), true)
            assert.strictEqual(v.is(convertEnum({ enum: ["A"] }), "A"), true)

            const metadataSchema = applyMetadata(v.string(), { title: "T", description: "D" })
            assert.strictEqual(v.getTitle(metadataSchema), "T")
            assert.strictEqual(v.getDescription(metadataSchema), "D")
        })
    })

    describe("Primitive types", () => {
        it("should convert plain String", () => {
            const schema = typeboxToValibot(Type.String())
            assert.strictEqual(v.is(schema, "hello"), true)
            assert.strictEqual(v.is(schema, 123), false)
        })

        it("should convert String with minLength, maxLength, and pattern", () => {
            const schema = typeboxToValibot(
                Type.String({
                    minLength: 2,
                    maxLength: 5,
                    pattern: "^[a-z]+$"
                })
            )
            assert.strictEqual(v.is(schema, "abc"), true)
            assert.strictEqual(v.is(schema, "a"), false)
            assert.strictEqual(v.is(schema, "abcdef"), false)
            assert.strictEqual(v.is(schema, "ABC"), false)
        })

        it("should convert String with various formats", () => {
            const formats = [
                { format: "email", valid: "test@example.com", invalid: "not-an-email" },
                { format: "uuid", valid: "123e4567-e89b-12d3-a456-426614174000", invalid: "not-a-uuid" },
                { format: "url", valid: "https://example.com", invalid: "not-a-url" },
                { format: "uri", valid: "https://example.com", invalid: "not-a-url" },
                { format: "date-time", valid: "2026-12-16T12:00:00.000Z", invalid: "not-date-time" },
                { format: "date", valid: "2026-12-16", invalid: "not-date" },
                { format: "time", valid: "12:00:00", invalid: "not-time" },
                { format: "ipv4", valid: "192.168.1.1", invalid: "999.999.999.999" },
                { format: "ipv6", valid: "2001:0db8:85a3:0000:0000:8a2e:0370:7334", invalid: "not-ipv6" },
                { format: "custom-unhandled", valid: "anything", invalid: 123 }
            ]

            for (const { format, valid, invalid } of formats) {
                const schema = typeboxToValibot(Type.String({ format }))
                assert.strictEqual(v.is(schema, valid), true, `Failed valid check for format ${format}`)
                assert.strictEqual(v.is(schema, invalid), false, `Failed invalid check for format ${format}`)
            }
        })

        it("should convert plain Number", () => {
            const schema = typeboxToValibot(Type.Number())
            assert.strictEqual(v.is(schema, 42), true)
            assert.strictEqual(v.is(schema, "42"), false)
        })

        it("should convert Number with constraints", () => {
            const schema = typeboxToValibot(
                Type.Number({
                    minimum: 10,
                    maximum: 20,
                    exclusiveMinimum: 10,
                    exclusiveMaximum: 20,
                    multipleOf: 2
                })
            )
            assert.strictEqual(v.is(schema, 12), true)
            assert.strictEqual(v.is(schema, 10), false)
            assert.strictEqual(v.is(schema, 20), false)
            assert.strictEqual(v.is(schema, 13), false)
        })

        it("should convert plain Integer and Integer with constraints", () => {
            const plainInt = typeboxToValibot(Type.Integer())
            assert.strictEqual(v.is(plainInt, 5), true)
            assert.strictEqual(v.is(plainInt, 5.5), false)

            const constrainedInt = typeboxToValibot(
                Type.Integer({
                    minimum: 1,
                    maximum: 10,
                    exclusiveMinimum: 1,
                    exclusiveMaximum: 10,
                    multipleOf: 2
                })
            )
            assert.strictEqual(v.is(constrainedInt, 4), true)
            assert.strictEqual(v.is(constrainedInt, 1), false)
            assert.strictEqual(v.is(constrainedInt, 10), false)
            assert.strictEqual(v.is(constrainedInt, 3), false)
            assert.strictEqual(v.is(constrainedInt, 4.2), false)
        })

        it("should convert plain BigInt and BigInt with constraints", () => {
            const plainBigInt = typeboxToValibot(Type.BigInt())
            assert.strictEqual(v.is(plainBigInt, 100n), true)
            assert.strictEqual(v.is(plainBigInt, 100), false)

            const constrainedBigInt = typeboxToValibot(
                Type.BigInt({
                    minimum: 10n,
                    maximum: 50n,
                    exclusiveMinimum: 10n,
                    exclusiveMaximum: 50n
                })
            )
            assert.strictEqual(v.is(constrainedBigInt, 20n), true)
            assert.strictEqual(v.is(constrainedBigInt, 10n), false)
            assert.strictEqual(v.is(constrainedBigInt, 50n), false)

            // Number representation for bigint constraints
            const numBigInt = convertSchema({
                type: "bigint",
                minimum: 10,
                maximum: 50,
                exclusiveMinimum: 10,
                exclusiveMaximum: 50
            })
            assert.strictEqual(v.is(numBigInt, 20n), true)
            assert.strictEqual(v.is(numBigInt, 10n), false)
            assert.strictEqual(v.is(numBigInt, 50n), false)
        })

        it("should convert Boolean", () => {
            const schema = typeboxToValibot(Type.Boolean())
            assert.strictEqual(v.is(schema, true), true)
            assert.strictEqual(v.is(schema, false), true)
            assert.strictEqual(v.is(schema, "true"), false)
        })

        it("should convert Null", () => {
            const schema = typeboxToValibot(Type.Null())
            assert.strictEqual(v.is(schema, null), true)
            assert.strictEqual(v.is(schema, undefined), false)
        })

        it("should convert Undefined", () => {
            const schema = typeboxToValibot(Type.Undefined())
            assert.strictEqual(v.is(schema, undefined), true)
            assert.strictEqual(v.is(schema, null), false)
        })

        it("should convert Void", () => {
            const schema = typeboxToValibot(Type.Void())
            assert.strictEqual(v.is(schema, undefined), true)
            assert.strictEqual(v.is(schema, 123), false)
        })

        it("should convert Symbol", () => {
            const schema = typeboxToValibot(Type.Symbol())
            assert.strictEqual(v.is(schema, Symbol("test")), true)
            assert.strictEqual(v.is(schema, "test"), false)
        })

        it("should convert Literal", () => {
            const litStr = typeboxToValibot(Type.Literal("hello"))
            assert.strictEqual(v.is(litStr, "hello"), true)
            assert.strictEqual(v.is(litStr, "world"), false)

            const litNum = typeboxToValibot(Type.Literal(42))
            assert.strictEqual(v.is(litNum, 42), true)
            assert.strictEqual(v.is(litNum, 43), false)

            const litBool = typeboxToValibot(Type.Literal(true))
            assert.strictEqual(v.is(litBool, true), true)
            assert.strictEqual(v.is(litBool, false), false)
        })

        it("should convert Any, Unknown, and Never", () => {
            const anySchema = typeboxToValibot(Type.Any())
            assert.strictEqual(v.is(anySchema, "anything"), true)
            assert.strictEqual(v.is(anySchema, 123), true)

            const unkSchema = typeboxToValibot(Type.Unknown())
            assert.strictEqual(v.is(unkSchema, "anything"), true)
            assert.strictEqual(v.is(unkSchema, null), true)

            const neverSchema = typeboxToValibot(Type.Never())
            assert.strictEqual(v.is(neverSchema, "anything"), false)
            assert.strictEqual(v.is(neverSchema, null), false)

            const rawNeverSchema = convertSchema({ not: {} })
            assert.strictEqual(v.is(rawNeverSchema, "anything"), false)
        })
    })

    describe("Complex types", () => {
        it("should convert plain Array", () => {
            const schema = typeboxToValibot(Type.Array(Type.String()))
            assert.strictEqual(v.is(schema, ["a", "b"]), true)
            assert.strictEqual(v.is(schema, [1, 2]), false)
        })

        it("should convert Array without items (defaults to unknown)", () => {
            const schema = convertSchema({ type: "array" })
            assert.strictEqual(v.is(schema, ["a", 1, true]), true)
        })

        it("should convert Array with minItems, maxItems, and uniqueItems", () => {
            const schema = typeboxToValibot(
                Type.Array(Type.String(), {
                    minItems: 2,
                    maxItems: 4,
                    uniqueItems: true
                })
            )
            assert.strictEqual(v.is(schema, ["a", "b"]), true)
            assert.strictEqual(v.is(schema, ["a"]), false)
            assert.strictEqual(v.is(schema, ["a", "b", "c", "d", "e"]), false)
            assert.strictEqual(v.is(schema, ["a", "a"]), false)
        })

        it("should handle uniqueItems with object values and non-array check fallback", () => {
            const objArraySchema = typeboxToValibot(
                Type.Array(Type.Object({ id: Type.Number() }), {
                    uniqueItems: true
                })
            )
            assert.strictEqual(v.is(objArraySchema, [{ id: 1 }, { id: 2 }]), true)
            assert.strictEqual(v.is(objArraySchema, [{ id: 1 }, { id: 1 }]), false)

            // Direct check on check action callback with non-array input
            const uniqueArraySchema = convertSchema({
                type: "array",
                items: { type: "number" },
                uniqueItems: true
            })
            assert.strictEqual(v.is(uniqueArraySchema, "not-array"), false)
        })

        it("should convert Object with required, optional, and readonly properties", () => {
            const schema = typeboxToValibot(
                Type.Object({
                    req: Type.String(),
                    opt: Type.Optional(Type.Number()),
                    ro: Type.Readonly(Type.Boolean())
                })
            )

            assert.strictEqual(v.is(schema, { req: "hello", opt: 123, ro: true }), true)
            assert.strictEqual(v.is(schema, { req: "hello", ro: true }), true)
            assert.strictEqual(v.is(schema, { opt: 123, ro: true }), false)
        })

        it("should convert Object with default values for optional properties", () => {
            const schema = typeboxToValibot(
                Type.Object({
                    role: Type.Optional(Type.String({ default: "user" }))
                })
            )

            const parsed = v.parse(schema, {})
            assert.deepStrictEqual(parsed, { role: "user" })
        })

        it("should convert strict Object when additionalProperties is false", () => {
            const schema = typeboxToValibot(
                Type.Object(
                    {
                        name: Type.String()
                    },
                    { additionalProperties: false }
                )
            )

            assert.strictEqual(v.is(schema, { name: "Alice" }), true)
            assert.strictEqual(v.is(schema, { name: "Alice", extra: 123 }), false)
        })

        it("should convert Object with rest schema when additionalProperties is a schema", () => {
            const schema = typeboxToValibot(
                Type.Object(
                    {
                        name: Type.String()
                    },
                    { additionalProperties: Type.Number() }
                )
            )

            assert.strictEqual(v.is(schema, { name: "Alice", age: 30, score: 100 }), true)
            assert.strictEqual(v.is(schema, { name: "Alice", note: "invalid" }), false)
        })

        it("should convert loose Object when options.looseObjects is true", () => {
            const schema = typeboxToValibot(
                Type.Object({
                    name: Type.String()
                }),
                { looseObjects: true }
            )

            assert.strictEqual(v.is(schema, { name: "Alice", extra: "allowed" }), true)
        })

        it("should convert Object schema without properties field", () => {
            const schema = convertSchema({ type: "object" })
            assert.strictEqual(v.is(schema, {}), true)
        })

        it("should convert Record schema", () => {
            const schema = typeboxToValibot(Type.Record(Type.String(), Type.Number()))
            assert.strictEqual(v.is(schema, { a: 1, b: 2 }), true)
            assert.strictEqual(v.is(schema, { a: "invalid" }), false)

            // Record without patternProperties
            const fallbackRecord = convertSchema({
                "~kind": "Record",
                type: "object"
            })
            assert.strictEqual(v.is(fallbackRecord, { a: 123, b: "any" }), true)

            // Record with empty patternProperties object
            const emptyPatternRecord = convertSchema({
                "~kind": "Record",
                type: "object",
                patternProperties: {}
            })
            assert.strictEqual(v.is(emptyPatternRecord, { a: 123, b: "any" }), true)

            // Record with union of literals
            const literalUnionRecord = typeboxToValibot(
                Type.Record(Type.Union([Type.Literal("en"), Type.Literal("es")]), Type.String())
            )
            assert.strictEqual(v.is(literalUnionRecord, { en: "Hello", es: "Hola" }), true)
            assert.strictEqual(v.is(literalUnionRecord, { en: "Hello" }), false)
        })

        it("should convert Tuple schema", () => {
            const schema = typeboxToValibot(Type.Tuple([Type.String(), Type.Number()]))
            assert.strictEqual(v.is(schema, ["hello", 42]), true)
            assert.strictEqual(v.is(schema, ["hello", "42"]), false)
            assert.strictEqual(v.is(schema, ["hello"]), false)
            assert.strictEqual(v.is(schema, "not-array"), false)

            // Tuple with empty items fallback
            const emptyTuple = convertSchema({
                "~kind": "Tuple",
                type: "array"
            })
            assert.strictEqual(v.is(emptyTuple, []), true)
        })

        it("should convert Union schema", () => {
            const schema = typeboxToValibot(Type.Union([Type.String(), Type.Number()]))
            assert.strictEqual(v.is(schema, "hello"), true)
            assert.strictEqual(v.is(schema, 42), true)
            assert.strictEqual(v.is(schema, true), false)

            // Union with non-array anyOf
            const emptyUnion = convertSchema({ anyOf: null })
            assert.strictEqual(v.is(emptyUnion, "anything"), false)
        })

        it("should convert Intersect schema", () => {
            const schema = typeboxToValibot(
                Type.Intersect([Type.Object({ a: Type.String() }), Type.Object({ b: Type.Number() })])
            )
            assert.strictEqual(v.is(schema, { a: "test", b: 123 }), true)
            assert.strictEqual(v.is(schema, { a: "test" }), false)

            // Intersect with non-array allOf
            const emptyIntersect = convertSchema({ allOf: null })
            assert.strictEqual(v.is(emptyIntersect, {}), false)
        })

        it("should convert Enum schema (strings/numbers/bigints and booleans)", () => {
            enum StringEnum {
                Admin = "ADMIN",
                User = "USER"
            }
            const schema = typeboxToValibot(Type.Enum(StringEnum))
            assert.strictEqual(v.is(schema, "ADMIN"), true)
            assert.strictEqual(v.is(schema, "USER"), true)
            assert.strictEqual(v.is(schema, "GUEST"), false)

            // Numeric enum
            enum NumericEnum {
                First = 1,
                Second = 2
            }
            const numEnumSchema = typeboxToValibot(Type.Enum(NumericEnum))
            assert.strictEqual(v.is(numEnumSchema, 1), true)
            assert.strictEqual(v.is(numEnumSchema, 2), true)
            assert.strictEqual(v.is(numEnumSchema, 3), false)

            // BigInt enum
            const bigIntEnumSchema = convertSchema({
                enum: [100n, 200n]
            })
            assert.strictEqual(v.is(bigIntEnumSchema, 100n), true)
            assert.strictEqual(v.is(bigIntEnumSchema, 300n), false)

            // Enum with booleans (fallback to union of literals)
            const boolEnumSchema = convertSchema({
                enum: [true, false]
            })
            assert.strictEqual(v.is(boolEnumSchema, true), true)
            assert.strictEqual(v.is(boolEnumSchema, false), true)
            assert.strictEqual(v.is(boolEnumSchema, "other"), false)

            // Empty enum
            const emptyEnum = convertSchema({ enum: [] })
            assert.strictEqual(v.is(emptyEnum, "test"), false)

            // Non-array enum
            const nonArrayEnum = convertSchema({ enum: "invalid" })
            assert.strictEqual(v.is(nonArrayEnum, "test"), false)
        })
    })

    describe("Modifiers and Metadata", () => {
        it("should attach title and description metadata", () => {
            const schema = typeboxToValibot(
                Type.String({
                    title: "User Title",
                    description: "User Description"
                })
            )
            assert.strictEqual(v.getTitle(schema), "User Title")
            assert.strictEqual(v.getDescription(schema), "User Description")
        })

        it("should ignore non-string title and description", () => {
            const schema = convertSchema({
                type: "string",
                title: 123,
                description: true
            })
            assert.strictEqual(v.getTitle(schema), undefined)
            assert.strictEqual(v.getDescription(schema), undefined)
        })

        it("should handle top-level Optional modifier with and without default", () => {
            const optWithoutDefault = typeboxToValibot(Type.Optional(Type.String()))
            assert.strictEqual(v.is(optWithoutDefault, undefined), true)
            assert.strictEqual(v.is(optWithoutDefault, "test"), true)

            const optWithDefault = typeboxToValibot(Type.Optional(Type.String({ default: "fallback" })))
            assert.strictEqual(v.parse(optWithDefault, undefined), "fallback")
        })

        it("should handle top-level Readonly modifier", () => {
            const roSchema = typeboxToValibot(Type.Readonly(Type.String()))
            assert.strictEqual(v.is(roSchema, "test"), true)
            assert.strictEqual(v.is(roSchema, 123), false)
        })

        it("should support toValibot alias", () => {
            assert.strictEqual(toValibot, typeboxToValibot)
        })
    })

    describe("TypeBox utility compositions", () => {
        const BaseObj = Type.Object({
            a: Type.String(),
            b: Type.Number(),
            c: Type.Boolean()
        })

        it("should convert Type.Pick", () => {
            const schema = typeboxToValibot(Type.Pick(BaseObj, ["a", "b"]))
            assert.strictEqual(v.is(schema, { a: "test", b: 42 }), true)
            assert.strictEqual(v.is(schema, { a: "test" }), false)
        })

        it("should convert Type.Omit", () => {
            const schema = typeboxToValibot(Type.Omit(BaseObj, ["c"]))
            assert.strictEqual(v.is(schema, { a: "test", b: 42 }), true)
            assert.strictEqual(v.is(schema, { a: "test" }), false)
        })

        it("should convert Type.Partial", () => {
            const schema = typeboxToValibot(Type.Partial(BaseObj))
            assert.strictEqual(v.is(schema, {}), true)
            assert.strictEqual(v.is(schema, { a: "test" }), true)
            assert.strictEqual(v.is(schema, { a: 123 }), false)
        })

        it("should convert Type.Required", () => {
            const PartialObj = Type.Object({
                x: Type.Optional(Type.String()),
                y: Type.Optional(Type.Number())
            })
            const schema = typeboxToValibot(Type.Required(PartialObj))
            assert.strictEqual(v.is(schema, { x: "hello", y: 123 }), true)
            assert.strictEqual(v.is(schema, { x: "hello" }), false)
        })

        it("should convert Type.KeyOf", () => {
            const schema = typeboxToValibot(Type.KeyOf(BaseObj))
            assert.strictEqual(v.is(schema, "a"), true)
            assert.strictEqual(v.is(schema, "b"), true)
            assert.strictEqual(v.is(schema, "c"), true)
            assert.strictEqual(v.is(schema, "d"), false)
        })

        it("should convert Type.NonNullable", () => {
            const UnionWithNull = Type.Union([Type.String(), Type.Null(), Type.Undefined()])
            const schema = typeboxToValibot(Type.NonNullable(UnionWithNull))
            assert.strictEqual(v.is(schema, "hello"), true)
            assert.strictEqual(v.is(schema, null), false)
            assert.strictEqual(v.is(schema, undefined), false)
        })
    })

    describe("Valibot validation integration (safeParse and parse)", () => {
        it("should report issues through v.safeParse", () => {
            const schema = typeboxToValibot(
                Type.Object({
                    email: Type.String({ format: "email" }),
                    age: Type.Integer({ minimum: 18 })
                })
            )
            const valid = v.safeParse(schema, { email: "user@example.com", age: 20 })
            assert.strictEqual(valid.success, true)

            const invalid = v.safeParse(schema, { email: "invalid", age: 10 })
            assert.strictEqual(invalid.success, false)
            if (!invalid.success) {
                assert.strictEqual(invalid.issues.length >= 2, true)
            }
        })
    })

    describe("JSON Schema and edge-case fallbacks", () => {
        it("should convert plain empty JSON Schema to Any", () => {
            const schema = convertSchema({})
            assert.strictEqual(v.is(schema, "anything"), true)
            assert.strictEqual(v.is(schema, 123), true)
        })

        it("should throw TypeError for null or non-object schemas", () => {
            assert.throws(() => convertSchema(null), {
                name: "TypeError",
                message: "Invalid schema: expected an object, received object"
            })
            assert.throws(() => convertSchema(123), {
                name: "TypeError",
                message: "Invalid schema: expected an object, received number"
            })
        })

        it("should throw TypeError for unsupported schemas", () => {
            assert.throws(() => convertSchema({ unsupportedField: true }), {
                name: "TypeError"
            })
        })
    })
})
