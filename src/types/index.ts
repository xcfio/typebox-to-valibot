/**
 * Options for customizing TypeBox to Valibot schema conversion.
 */
export interface TypeBoxToValibotOptions {
    /**
     * Whether to convert object schemas into loose objects (`v.looseObject`)
     * that allow unrecognized keys when `additionalProperties` is not explicitly set to `false`.
     *
     * @default false
     */
    readonly looseObjects?: boolean
}
