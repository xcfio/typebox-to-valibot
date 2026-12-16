# typebox-to-valibot

A TypeScript utility for converting TypeBox schemas to Valibot schemas with full type inference, validation pipe mappings, and modifier support.

## Requirements

- [Node.js](https://nodejs.org/) `>=26`.
- [pnpm](https://pnpm.io/) `>=12` (recommended).
- [TypeScript](https://www.typescriptlang.org/) `>=7` (recommended).

## Installation

```bash
npm install typebox-to-valibot
# or
pnpm add typebox-to-valibot
```

## Quick Start

```typescript
import { Type } from "typebox"
import * as v from "valibot"
import { typeboxToValibot } from "typebox-to-valibot"

const UserSchema = Type.Object({
    id: Type.Integer({ minimum: 1 }),
    name: Type.String({ minLength: 2 }),
    email: Type.String({ format: "email" }),
    role: Type.Optional(Type.Union([Type.Literal("admin"), Type.Literal("user")]))
})

// Convert to Valibot schema with inferred static type
const valibotSchema = typeboxToValibot(UserSchema)

// Validate with Valibot
const result = v.safeParse(valibotSchema, {
    id: 1,
    name: "Alice",
    email: "alice@example.com"
})

if (result.success) {
    console.log(result.output)
}
```

---

## API

### Schema Conversion

#### `typeboxToValibot(schema, options?)`

Converts a TypeBox schema into an equivalent Valibot schema with full static type inference (`v.GenericSchema<Static<T>>`).

- Preserves TypeScript static type inference via TypeBox's `Static<T>`
- Automatically converts top-level `Optional` and `Readonly` modifiers
- Attaches `title` and `description` metadata actions when present
- Accepts conversion options for customized object handling

> **Note:** `toValibot` and the `default` export are also exported as aliases.

```typescript
import { Type } from "typebox"
import { typeboxToValibot, toValibot } from "typebox-to-valibot"

const Schema = Type.String({ minLength: 3 })
const valibotSchema = typeboxToValibot(Schema)
```

**Options (`TypeBoxToValibotOptions`):**

| Option         | Type      | Default | Description                                                                                                   |
| -------------- | --------- | ------- | ------------------------------------------------------------------------------------------------------------- |
| `looseObjects` | `boolean` | `false` | When `true`, converts objects to `v.looseObject` allowing extra keys unless `additionalProperties` is `false` |

```typescript
const schema = typeboxToValibot(Type.Object({ name: Type.String() }), { looseObjects: true })
```

---

#### `convertSchema(rawSchema, options?)`

Low-level recursive converter that accepts a TypeBox schema or raw JSON Schema definition object and returns a `v.GenericSchema`.

```typescript
import { convertSchema } from "typebox-to-valibot"

const valibotSchema = convertSchema({
    type: "string",
    format: "email",
    title: "Email Address"
})
```

---

### Type Mappings

All major TypeBox types map directly to their corresponding Valibot schemas:

| TypeBox Schema          | Valibot Schema                       | Supported Rules / Validations                                              |
| ----------------------- | ------------------------------------ | -------------------------------------------------------------------------- |
| `Type.String()`         | `v.string()`                         | `minLength`, `maxLength`, `pattern`, `format`                              |
| `Type.Number()`         | `v.number()`                         | `minimum`, `maximum`, `exclusiveMinimum`, `exclusiveMaximum`, `multipleOf` |
| `Type.Integer()`        | `v.pipe(v.number(), v.integer(), …)` | `minimum`, `maximum`, `exclusiveMinimum`, `exclusiveMaximum`, `multipleOf` |
| `Type.BigInt()`         | `v.bigint()`                         | `minimum`, `maximum`, `exclusiveMinimum`, `exclusiveMaximum`               |
| `Type.Boolean()`        | `v.boolean()`                        | —                                                                          |
| `Type.Null()`           | `v.null()`                           | —                                                                          |
| `Type.Undefined()`      | `v.undefined()`                      | —                                                                          |
| `Type.Void()`           | `v.void()`                           | —                                                                          |
| `Type.Symbol()`         | `v.symbol()`                         | —                                                                          |
| `Type.Literal(val)`     | `v.literal(val)`                     | Literal string, number, or boolean                                         |
| `Type.Array(items)`     | `v.array(items)`                     | `minItems`, `maxItems`, `uniqueItems`                                      |
| `Type.Object(props)`    | `v.object(props)`                    | Required vs optional properties, readonly modifiers, rest schemas          |
| `Type.Record(K, V)`     | `v.record(v.string(), V)`            | Object dictionaries with string keys                                       |
| `Type.Tuple([...])`     | `v.tuple([...])`                     | Fixed-length heterogenous element arrays                                   |
| `Type.Union([...])`     | `v.union([...])`                     | Disjoint unions (`anyOf`)                                                  |
| `Type.Intersect([...])` | `v.intersect([...])`                 | Schema intersections (`allOf`)                                             |
| `Type.Enum(E)`          | `v.picklist(…)` / `v.union(…)`       | String, numeric, and bigint picklists; union of literal booleans           |
| `Type.Any()`            | `v.any()`                            | Permissive value type (also empty schema `{}`)                             |
| `Type.Unknown()`        | `v.unknown()`                        | Top type                                                                   |
| `Type.Never()`          | `v.never()`                          | Bottom type (`{ not: {} }`)                                                |

---

### String Formats

When a `format` keyword is specified on a string schema, it is translated into the appropriate Valibot validation action:

| Format        | Valibot Action      | Example                                     |
| ------------- | ------------------- | ------------------------------------------- |
| `email`       | `v.email()`         | `"user@example.com"`                        |
| `uuid`        | `v.uuid()`          | `"123e4567-e89b-12d3-a456-426614174000"`    |
| `url` / `uri` | `v.url()`           | `"https://example.com"`                     |
| `date-time`   | `v.isoTimestamp()`  | `"2026-12-16T12:00:00.000Z"`                |
| `date`        | `v.isoDate()`       | `"2026-12-16"`                              |
| `time`        | `v.isoTimeSecond()` | `"12:00:00"`                                |
| `ipv4`        | `v.ipv4()`          | `"192.168.1.1"`                             |
| `ipv6`        | `v.ipv6()`          | `"2001:0db8:85a3:0000:0000:8a2e:0370:7334"` |

```typescript
const Schema = Type.String({ format: "email" })
// => v.pipe(v.string(), v.email())
```

---

### Objects & Modifiers

#### Optional & Default Values

Properties marked with `Type.Optional()` are converted to `v.optional()`. If a `default` value is provided, it is forwarded as the fallback value in Valibot:

```typescript
const User = Type.Object({
    role: Type.Optional(Type.String({ default: "user" }))
})

const schema = typeboxToValibot(User)
v.parse(schema, {}) // { role: "user" }
```

#### Readonly Modifier

Properties wrapped in `Type.Readonly()` have `v.readonly()` appended to their validation pipe:

```typescript
const Schema = Type.Object({
    id: Type.Readonly(Type.Number())
})
```

#### Additional Properties & Strictness

`typebox-to-valibot` respects JSON Schema `additionalProperties` semantics:

- **Strict object:** `additionalProperties: false` converts to `v.strictObject(...)`.
- **Rest schema:** `additionalProperties: TSchema` converts to `v.objectWithRest(entries, restSchema)`.
- **Loose object:** `{ looseObjects: true }` option converts to `v.looseObject(...)`.
- **Standard object:** Default converts to standard `v.object(...)`.

```typescript
// Disallow unknown keys
const StrictSchema = Type.Object({ name: Type.String() }, { additionalProperties: false })
const valibotStrict = typeboxToValibot(StrictSchema) // v.strictObject(...)

// Allow typed extra keys
const RestSchema = Type.Object({ name: Type.String() }, { additionalProperties: Type.Number() })
const valibotRest = typeboxToValibot(RestSchema) // v.objectWithRest(...)
```

#### TypeBox Utility Compositions

Complex TypeBox compositions work out of the box:

```typescript
const Base = Type.Object({
    id: Type.Number(),
    name: Type.String(),
    active: Type.Boolean()
})

const Picked = Type.Pick(Base, ["id", "name"])
const Omitted = Type.Omit(Base, ["active"])
const PartialSchema = Type.Partial(Base)
const RequiredSchema = Type.Required(PartialSchema)
const Keys = Type.KeyOf(Base)
```

---

### Isolated Converters & Metadata

Direct converter functions are exported for modular usage without overhead:

```typescript
import {
    convertString,
    convertNumber,
    convertInteger,
    convertBigInt,
    convertLiteral,
    convertBoolean,
    convertNull,
    convertUndefined,
    convertVoid,
    convertSymbol,
    convertArray,
    convertObject,
    convertRecord,
    convertTuple,
    convertUnion,
    convertIntersect,
    convertEnum,
    convertAny,
    convertUnknown,
    convertNever,
    applyMetadata
} from "typebox-to-valibot"

// Direct primitive conversion
const strSchema = convertString({ minLength: 5 })

// Attach metadata
const titled = applyMetadata(strSchema, {
    title: "Username",
    description: "Account username"
})
```

---

## License

MIT — see [LICENSE](LICENSE) for details.

## Links

| Resource    | URL                                                |
| ----------- | -------------------------------------------------- |
| GitHub      | https://github.com/xcfio/typebox-to-valibot        |
| npm         | https://www.npmjs.com/package/typebox-to-valibot   |
| Bug reports | https://github.com/xcfio/typebox-to-valibot/issues |
| Help        | https://dsc.gg/xcfio                               |

---

Made with ❤️ by [xcfio](https://github.com/xcfio)
