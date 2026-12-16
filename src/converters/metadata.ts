import * as v from "valibot"

/**
 * Attaches metadata such as `title` and `description` to a Valibot schema if present in the TypeBox schema.
 *
 * @param schema - The Valibot schema to attach metadata to.
 * @param typeboxSchema - The source TypeBox schema object.
 * @returns The Valibot schema augmented with metadata actions if present.
 */
export function applyMetadata<TSchema extends v.GenericSchema>(
    schema: TSchema,
    typeboxSchema: Record<string, unknown>
): TSchema {
    const actions: (v.TitleAction<unknown, string> | v.DescriptionAction<unknown, string>)[] = []

    if (typeof typeboxSchema.title === "string") {
        actions.push(v.title(typeboxSchema.title))
    }

    if (typeof typeboxSchema.description === "string") {
        actions.push(v.description(typeboxSchema.description))
    }

    if (actions.length === 0) {
        return schema
    }

    return (v.pipe as unknown as (s: TSchema, ...items: unknown[]) => TSchema)(schema, ...actions)
}
