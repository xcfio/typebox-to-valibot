import * as v from "valibot"

/**
 * Converts a TypeBox String schema into a Valibot String schema with validation pipes.
 *
 * @param schema - TypeBox String schema.
 * @returns Valibot String schema with applied validations.
 */
export function convertString(schema: Record<string, unknown>): v.GenericSchema {
    const actions: unknown[] = []

    if (typeof schema.minLength === "number") {
        actions.push(v.minLength(schema.minLength))
    }

    if (typeof schema.maxLength === "number") {
        actions.push(v.maxLength(schema.maxLength))
    }

    if (typeof schema.pattern === "string") {
        actions.push(v.regex(new RegExp(schema.pattern, "u")))
    }

    if (typeof schema.format === "string") {
        switch (schema.format) {
            case "email":
                actions.push(v.email())
                break
            case "uuid":
                actions.push(v.uuid())
                break
            case "url":
            case "uri":
                actions.push(v.url())
                break
            case "date-time":
                actions.push(v.isoTimestamp())
                break
            case "date":
                actions.push(v.isoDate())
                break
            case "time":
                actions.push(v.isoTimeSecond())
                break
            case "ipv4":
                actions.push(v.ipv4())
                break
            case "ipv6":
                actions.push(v.ipv6())
                break
        }
    }

    if (actions.length === 0) {
        return v.string()
    }

    return (v.pipe as unknown as (base: unknown, ...acts: unknown[]) => v.GenericSchema)(v.string(), ...actions)
}

/**
 * Converts a TypeBox Number schema into a Valibot Number schema with validation pipes.
 *
 * @param schema - TypeBox Number schema.
 * @returns Valibot Number schema with applied validations.
 */
export function convertNumber(schema: Record<string, unknown>): v.GenericSchema {
    const actions: unknown[] = []

    if (typeof schema.minimum === "number") {
        actions.push(v.minValue(schema.minimum))
    }

    if (typeof schema.maximum === "number") {
        actions.push(v.maxValue(schema.maximum))
    }

    if (typeof schema.exclusiveMinimum === "number") {
        actions.push(v.gtValue(schema.exclusiveMinimum))
    }

    if (typeof schema.exclusiveMaximum === "number") {
        actions.push(v.ltValue(schema.exclusiveMaximum))
    }

    if (typeof schema.multipleOf === "number") {
        actions.push(v.multipleOf(schema.multipleOf))
    }

    if (actions.length === 0) {
        return v.number()
    }

    return (v.pipe as unknown as (base: unknown, ...acts: unknown[]) => v.GenericSchema)(v.number(), ...actions)
}

/**
 * Converts a TypeBox Integer schema into a Valibot Number schema with integer validation.
 *
 * @param schema - TypeBox Integer schema.
 * @returns Valibot schema enforcing integer constraints.
 */
export function convertInteger(schema: Record<string, unknown>): v.GenericSchema {
    const actions: unknown[] = [v.integer()]

    if (typeof schema.minimum === "number") {
        actions.push(v.minValue(schema.minimum))
    }

    if (typeof schema.maximum === "number") {
        actions.push(v.maxValue(schema.maximum))
    }

    if (typeof schema.exclusiveMinimum === "number") {
        actions.push(v.gtValue(schema.exclusiveMinimum))
    }

    if (typeof schema.exclusiveMaximum === "number") {
        actions.push(v.ltValue(schema.exclusiveMaximum))
    }

    if (typeof schema.multipleOf === "number") {
        actions.push(v.multipleOf(schema.multipleOf))
    }

    return (v.pipe as unknown as (base: unknown, ...acts: unknown[]) => v.GenericSchema)(v.number(), ...actions)
}

/**
 * Converts a TypeBox BigInt schema into a Valibot BigInt schema with validation pipes.
 *
 * @param schema - TypeBox BigInt schema.
 * @returns Valibot BigInt schema with applied validations.
 */
export function convertBigInt(schema: Record<string, unknown>): v.GenericSchema {
    const actions: unknown[] = []

    if (typeof schema.minimum === "bigint" || typeof schema.minimum === "number") {
        actions.push(v.minValue(BigInt(schema.minimum)))
    }

    if (typeof schema.maximum === "bigint" || typeof schema.maximum === "number") {
        actions.push(v.maxValue(BigInt(schema.maximum)))
    }

    if (typeof schema.exclusiveMinimum === "bigint" || typeof schema.exclusiveMinimum === "number") {
        actions.push(v.gtValue(BigInt(schema.exclusiveMinimum)))
    }

    if (typeof schema.exclusiveMaximum === "bigint" || typeof schema.exclusiveMaximum === "number") {
        actions.push(v.ltValue(BigInt(schema.exclusiveMaximum)))
    }

    if (actions.length === 0) {
        return v.bigint()
    }

    return (v.pipe as unknown as (base: unknown, ...acts: unknown[]) => v.GenericSchema)(v.bigint(), ...actions)
}

/**
 * Converts a TypeBox Literal schema into a Valibot Literal schema.
 *
 * @param schema - TypeBox Literal schema.
 * @returns Valibot Literal schema.
 */
export function convertLiteral(schema: Record<string, unknown>): v.GenericSchema {
    return v.literal(schema.const as v.Literal)
}

/**
 * Converts a TypeBox Boolean schema into a Valibot Boolean schema.
 *
 * @returns Valibot Boolean schema.
 */
export function convertBoolean(): v.GenericSchema {
    return v.boolean()
}

/**
 * Converts a TypeBox Null schema into a Valibot Null schema.
 *
 * @returns Valibot Null schema.
 */
export function convertNull(): v.GenericSchema {
    return v.null()
}

/**
 * Converts a TypeBox Undefined schema into a Valibot Undefined schema.
 *
 * @returns Valibot Undefined schema.
 */
export function convertUndefined(): v.GenericSchema {
    return v.undefined()
}

/**
 * Converts a TypeBox Void schema into a Valibot Void schema.
 *
 * @returns Valibot Void schema.
 */
export function convertVoid(): v.GenericSchema {
    return v.void()
}

/**
 * Converts a TypeBox Symbol schema into a Valibot Symbol schema.
 *
 * @returns Valibot Symbol schema.
 */
export function convertSymbol(): v.GenericSchema {
    return v.symbol()
}

/**
 * Converts a TypeBox Any schema into a Valibot Any schema.
 *
 * @returns Valibot Any schema.
 */
export function convertAny(): v.GenericSchema {
    return v.any()
}

/**
 * Converts a TypeBox Unknown schema into a Valibot Unknown schema.
 *
 * @returns Valibot Unknown schema.
 */
export function convertUnknown(): v.GenericSchema {
    return v.unknown()
}

/**
 * Converts a TypeBox Never schema into a Valibot Never schema.
 *
 * @returns Valibot Never schema.
 */
export function convertNever(): v.GenericSchema {
    return v.never()
}
