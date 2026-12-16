import { Type } from "typebox"
import * as v from "valibot"
import type { TypeBoxToValibotOptions } from "../types"

type ConverterFn = (schema: unknown, options?: TypeBoxToValibotOptions) => v.GenericSchema

/**
 * Converts a TypeBox Array schema into a Valibot Array schema with constraints.
 *
 * @param schema - TypeBox Array schema.
 * @param convert - Recursive converter function.
 * @param options - Conversion options.
 * @returns Valibot Array schema.
 */
export function convertArray(
    schema: Record<string, unknown>,
    convert: ConverterFn,
    options?: TypeBoxToValibotOptions
): v.GenericSchema {
    const itemSchema = schema.items ? convert(schema.items, options) : v.unknown()
    const actions: unknown[] = []

    if (typeof schema.minItems === "number") {
        actions.push(v.minLength(schema.minItems))
    }

    if (typeof schema.maxItems === "number") {
        actions.push(v.maxLength(schema.maxItems))
    }

    if (schema.uniqueItems === true) {
        actions.push(
            v.check((items: unknown) => {
                const seen = new Set<unknown>()
                for (const item of items as readonly unknown[]) {
                    const key: unknown = typeof item === "object" && item !== null ? JSON.stringify(item) : item
                    if (seen.has(key)) return false
                    seen.add(key)
                }
                return true
            }, "Array items must be unique")
        )
    }

    const base = v.array(itemSchema)
    if (actions.length === 0) {
        return base
    }

    return (v.pipe as unknown as (b: unknown, ...acts: unknown[]) => v.GenericSchema)(base, ...actions)
}

/**
 * Converts a TypeBox Object schema into a Valibot Object schema.
 * Handles required/optional properties, readonly modifiers, and additionalProperties.
 *
 * @param schema - TypeBox Object schema.
 * @param convert - Recursive converter function.
 * @param options - Conversion options.
 * @returns Valibot Object schema (strict, loose, or standard).
 */
export function convertObject(
    schema: Record<string, unknown>,
    convert: ConverterFn,
    options?: TypeBoxToValibotOptions
): v.GenericSchema {
    const properties = (schema.properties ?? {}) as Record<string, Record<string, unknown>>
    const requiredList = Array.isArray(schema.required) ? (schema.required as string[]) : []
    const requiredKeys = new Set(requiredList)

    const entries: Record<string, v.GenericSchema> = {}

    for (const [key, propSchema] of Object.entries(properties)) {
        const isOptional = Type.IsOptional(propSchema) || !requiredKeys.has(key)
        const isReadonly = Type.IsReadonly(propSchema)

        let prop = convert(propSchema, options)

        if (isReadonly) {
            prop = (v.pipe as unknown as (b: unknown, ...acts: unknown[]) => v.GenericSchema)(prop, v.readonly())
        }

        if (isOptional) {
            entries[key] = propSchema.default === undefined ? v.optional(prop) : v.optional(prop, propSchema.default)
        } else {
            entries[key] = prop
        }
    }

    if (schema.additionalProperties === false) {
        return v.strictObject(entries)
    }

    if (typeof schema.additionalProperties === "object" && schema.additionalProperties !== null) {
        const restSchema = convert(schema.additionalProperties, options)
        return v.objectWithRest(entries, restSchema)
    }

    if (options?.looseObjects) {
        return v.looseObject(entries)
    }

    return v.object(entries)
}

/**
 * Converts a TypeBox Record schema into a Valibot Record schema.
 *
 * @param schema - TypeBox Record schema.
 * @param convert - Recursive converter function.
 * @param options - Conversion options.
 * @returns Valibot Record schema.
 */
export function convertRecord(
    schema: Record<string, unknown>,
    convert: ConverterFn,
    options?: TypeBoxToValibotOptions
): v.GenericSchema {
    let valueSchema: v.GenericSchema = v.unknown()

    if (typeof schema.patternProperties === "object" && schema.patternProperties !== null) {
        const patterns = Object.values(schema.patternProperties as Record<string, unknown>)
        if (patterns.length > 0) {
            valueSchema = convert(patterns[0], options)
        }
    }

    return v.record(v.string(), valueSchema)
}

/**
 * Converts a TypeBox Tuple schema into a Valibot Tuple schema.
 *
 * @param schema - TypeBox Tuple schema.
 * @param convert - Recursive converter function.
 * @param options - Conversion options.
 * @returns Valibot Tuple schema.
 */
export function convertTuple(
    schema: Record<string, unknown>,
    convert: ConverterFn,
    options?: TypeBoxToValibotOptions
): v.GenericSchema {
    const items = Array.isArray(schema.items) ? (schema.items as unknown[]).map((item) => convert(item, options)) : []
    return v.tuple(items)
}

/**
 * Converts a TypeBox Union schema into a Valibot Union schema.
 *
 * @param schema - TypeBox Union schema.
 * @param convert - Recursive converter function.
 * @param options - Conversion options.
 * @returns Valibot Union schema.
 */
export function convertUnion(
    schema: Record<string, unknown>,
    convert: ConverterFn,
    options?: TypeBoxToValibotOptions
): v.GenericSchema {
    const optionsList = Array.isArray(schema.anyOf)
        ? (schema.anyOf as unknown[]).map((option) => convert(option, options))
        : []
    return v.union(optionsList)
}

/**
 * Converts a TypeBox Intersect schema into a Valibot Intersect schema.
 *
 * @param schema - TypeBox Intersect schema.
 * @param convert - Recursive converter function.
 * @param options - Conversion options.
 * @returns Valibot Intersect schema.
 */
export function convertIntersect(
    schema: Record<string, unknown>,
    convert: ConverterFn,
    options?: TypeBoxToValibotOptions
): v.GenericSchema {
    const optionsList = Array.isArray(schema.allOf)
        ? (schema.allOf as unknown[]).map((option) => convert(option, options))
        : []
    return v.intersect(optionsList)
}

/**
 * Converts a TypeBox Enum schema into a Valibot Picklist schema.
 *
 * @param schema - TypeBox Enum schema.
 * @returns Valibot Picklist schema.
 */
export function convertEnum(schema: Record<string, unknown>): v.GenericSchema {
    const enumValues = Array.isArray(schema.enum) ? (schema.enum as readonly unknown[]) : []
    const isPicklistCompatible = enumValues.every(
        (val) => typeof val === "string" || typeof val === "number" || typeof val === "bigint"
    )

    if (isPicklistCompatible && enumValues.length > 0) {
        return v.picklist(enumValues)
    }

    const literals = enumValues.map((val) => v.literal(val as v.Literal))
    return literals.length > 0 ? v.union(literals) : v.never()
}
