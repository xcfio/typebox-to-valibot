import { Type, type Static, type TSchema } from "typebox"
import * as v from "valibot"
import {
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
    convertString,
    convertSymbol,
    convertTuple,
    convertUndefined,
    convertUnion,
    convertUnknown,
    convertVoid
} from "./converters"
import type { TypeBoxToValibotOptions } from "./types"

/**
 * Converts a TypeBox schema or JSON Schema definition into an equivalent Valibot schema.
 *
 * @param rawSchema - The TypeBox schema to convert.
 * @param options - Conversion options.
 * @returns The converted Valibot schema.
 * @throws {TypeError} If the schema is invalid or unrecognized.
 */
export function convertSchema(rawSchema: unknown, options?: TypeBoxToValibotOptions): v.GenericSchema {
    if (!rawSchema || typeof rawSchema !== "object") {
        throw new TypeError(`Invalid schema: expected an object, received ${typeof rawSchema}`)
    }

    const s = rawSchema as Record<string, unknown>
    let base: v.GenericSchema

    if (Type.IsLiteral(s) || s.const !== undefined) {
        base = convertLiteral(s)
    } else if (Type.IsString(s) || s.type === "string") {
        base = convertString(s)
    } else if (Type.IsInteger(s) || s.type === "integer") {
        base = convertInteger(s)
    } else if (Type.IsNumber(s) || s.type === "number") {
        base = convertNumber(s)
    } else if (Type.IsBigInt(s) || s.type === "bigint") {
        base = convertBigInt(s)
    } else if (Type.IsBoolean(s) || s.type === "boolean") {
        base = convertBoolean()
    } else if (Type.IsNull(s) || s.type === "null") {
        base = convertNull()
    } else if (Type.IsUndefined(s) || s.type === "undefined") {
        base = convertUndefined()
    } else if (Type.IsVoid(s) || s.type === "void") {
        base = convertVoid()
    } else if (Type.IsSymbol(s) || s.type === "symbol") {
        base = convertSymbol()
    } else if (Type.IsEnum(s) || s.enum !== undefined) {
        base = convertEnum(s)
    } else if (Type.IsTuple(s)) {
        base = convertTuple(s, convertSchema, options)
    } else if (Type.IsArray(s) || s.type === "array") {
        base = convertArray(s, convertSchema, options)
    } else if (Type.IsRecord(s)) {
        base = convertRecord(s, convertSchema, options)
    } else if (Type.IsObject(s) || s.type === "object") {
        base = convertObject(s, convertSchema, options)
    } else if (Type.IsUnion(s) || s.anyOf !== undefined) {
        base = convertUnion(s, convertSchema, options)
    } else if (Type.IsIntersect(s) || s.allOf !== undefined) {
        base = convertIntersect(s, convertSchema, options)
    } else if (Type.IsNever(s) || (typeof s.not === "object" && s.not !== null)) {
        base = convertNever()
    } else if (Type.IsAny(s)) {
        base = convertAny()
    } else if (Type.IsUnknown(s)) {
        base = convertUnknown()
    } else if (Object.keys(s).length === 0) {
        base = convertAny()
    } else {
        throw new TypeError(`Unsupported or unrecognized TypeBox schema: ${JSON.stringify(s)}`)
    }

    return applyMetadata(base, s)
}

/**
 * Converts a TypeBox schema into an equivalent Valibot schema with full static type inference.
 *
 * Recursively maps TypeBox schema types, validation rules, modifiers, and metadata
 * into modular Valibot schema definitions and validation pipes.
 *
 * Supported TypeBox constructs:
 * - Primitives: `String`, `Number`, `Integer`, `BigInt`, `Boolean`, `Null`, `Undefined`, `Void`, `Symbol`, `Literal`
 * - Validations: `minLength`, `maxLength`, `pattern`, `format`, `minimum`, `maximum`, `exclusiveMinimum`, `exclusiveMaximum`, `multipleOf`
 * - Formats: `email`, `uuid`, `url`, `date-time`, `date`, `time`, `ipv4`, `ipv6`
 * - Complex types: `Array` (`minItems`, `maxItems`, `uniqueItems`), `Object`, `Record`, `Tuple`, `Union`, `Intersect`, `Enum`
 * - Modifiers: `Optional`, `Readonly`, and `additionalProperties` constraints
 * - Metadata: `title`, `description`
 *
 * @template T - The TypeBox schema type extending `TSchema`.
 * @param schema - The TypeBox schema to convert.
 * @param options - Optional configuration options for conversion.
 * @returns A Valibot schema typed with the static inferred type of `T`.
 *
 * @example
 * ```typescript
 * import { Type } from "typebox"
 * import * as v from "valibot"
 * import { typeboxToValibot } from "typebox-to-valibot"
 *
 * const UserSchema = Type.Object({
 *     id: Type.Number({ minimum: 1 }),
 *     name: Type.String({ minLength: 2 }),
 *     email: Type.String({ format: "email" }),
 *     role: Type.Optional(Type.Union([Type.Literal("admin"), Type.Literal("user")]))
 * })
 *
 * const valibotUser = typeboxToValibot(UserSchema)
 * const result = v.safeParse(valibotUser, { id: 1, name: "Alice", email: "alice@example.com" })
 * ```
 */
export function typeboxToValibot<T extends TSchema>(
    schema: T,
    options?: TypeBoxToValibotOptions
): v.GenericSchema<Static<T>> {
    let result = convertSchema(schema, options)

    if (Type.IsReadonly(schema)) {
        result = (v.pipe as unknown as (b: unknown, ...acts: unknown[]) => v.GenericSchema)(result, v.readonly())
    }

    if (Type.IsOptional(schema)) {
        const defaultVal = (schema as unknown as Record<string, unknown>).default
        result = defaultVal === undefined ? v.optional(result) : v.optional(result, defaultVal)
    }

    return result as v.GenericSchema<Static<T>>
}

/**
 * Alias for {@link typeboxToValibot}.
 */
export const toValibot = typeboxToValibot
