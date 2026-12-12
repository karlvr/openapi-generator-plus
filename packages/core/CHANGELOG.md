# @openapi-generator-plus/core

## 2.35.1

### Patch Changes

- 25f2dd4: Upgrade minimatch to v11 to fix security vulnerabilities

## 2.35.0

### Minor Changes

- ed348da: Wrap every binary part of a `multipart/form-data` body in a form object, whatever its content type
  
  Before, the core wrapped a binary part in a form object with a file `value` only when its encoding content type was `application/octet-stream`. A binary part with another content type, such as `image/jpeg`, stayed a plain binary value, so a caller could not give the part a filename. Now every binary part (`format: binary`), and every array of binary parts, gets the form object. The part's encoding keeps the content type from the API spec.
  
  This can change generated code. The type of a binary part with a content type other than `application/octet-stream` changes from a plain binary value to the part's form object, so a caller that sets that part directly does not compile.
- 22f1188: Keep the required request body when the core converts a multipart content to a form object
  
  When a `multipart/form-data` part needed metadata, such as a filename or headers, the core converted the content to a form object, and the content and its request body were then always optional. They are now required when the request body in the API spec is required.
  
  This can change generated code. The native type of a required multipart request body is no longer optional, so a caller that passes no value, or null, for that request body does not compile.

## 2.34.0

### Minor Changes

- f96d116: Add request body variant operations for a request body with more than one content
  
  A generator can now ask for one operation for each content of a request body, such as `application/json` and `multipart/form-data`. Before, a generator could only use the default content, which is the first content, so a client could not send the other media types.
  
  `CodegenGenerator` has two new hooks. The base generator implements both, so a generator that spreads `baseGenerator` does not need to change.
  
  - `requestBodyContentStrategy()` returns `CodegenRequestBodyContentStrategy.SINGLE_OPERATION` or `OPERATION_PER_CONTENT`. The base generator returns `SINGLE_OPERATION`, so the output does not change.
  - `toRequestBodyVariantName(operation, content)` returns the name of a variant operation. By default it adds `Multipart`, `Form`, `Json`, `Text`, `Binary` or the media type to the operation's name.
  
  With `OPERATION_PER_CONTENT`, the core adds a variant operation directly after the original operation for each further content whose native type is different from the native type of the default content. The original operation does not change. The variant operation has only its one content, and `requestBodyVariantOf` refers to the original operation. The core does not add a variant for a content without a schema, or for a wildcard media type.
  
  The names of the operations from the API spec take priority. When a variant's name is already in use in its group, the core adds a number to the variant's name, and it does not change the name of the other operation.
  
  `CodegenOperation` has a new property `requestBodyVariantOf`, which is `null` for an operation from the API spec.
- f722e70: Require Node 22 or later
  
  Each package now declares `"engines": { "node": ">=22" }`. Node 18 and Node 20 have reached
  end-of-life, and CI no longer tests them.

### Patch Changes

- 91cc0fc: Keep the subtypes of a discriminator, and the schemas in its `mapping`, when filtering by tag or path
- e33543f: Compare the component types of native types by their type strings
  
  `CodegenNativeType.equals` compared the component types by object identity. Two native types with equal component types that were different objects did not compare equal. A transforming native type creates a new component type for each access, so a transforming native type was never equal to another one, or to itself. `equals` now compares the type strings of the component types.
- 5d91861: Set the example flags of an operation when it has examples
  
  `hasParamExamples`, `hasQueryParamExamples`, `hasPathParamExamples`, `hasHeaderParamExamples`, `hasCookieParamExamples`, `hasFormParamExamples`, `hasRequestBodyExamples` and `hasResponseExamples` were always false. The check used the `length` of the examples, but `CodegenExamples` is an indexed collection, which does not have a `length`. A generator that uses these flags, for example to show an examples section in documentation, can now get true.
- Updated dependencies [f96d116]
- Updated dependencies [f722e70]
  - @openapi-generator-plus/types@2.24.0
  - @openapi-generator-plus/indexed-type@1.1.0
  - @openapi-generator-plus/utils@1.2.0

## 2.33.0

### Minor Changes

- 0399129: Model `additionalProperties: true` and `additionalProperties: {}` as a map of any values, not a map of strings.

  JSON Schema defines both forms to permit a value of any type, so a map of strings could not represent the values that a server sends, such as nested objects. A generator now receives the `any` schema type for the map's values.

## 2.32.0

### Minor Changes

- bf71d80: Keep the discriminator property in the schema that declares it

  A discriminator property was previously removed from the schema that declared it. For the
  declaring schema, and for each member, the property could be found in `discriminator` or
  `discriminatorValues`. However for a schema that a member inherits the property from,
  the property was lost.

  A schema may be used outside of its role in the discriminator hierarchy, so it's important to
  retain its properties.

  The property is no longer removed. `CodegenProperty.discriminators` records the
  discriminators and a generator can use that to decide how to render the
  property. A generator may narrow the type of the property to the member's own value, or delegate the
  serialization of the property to a runtime.

  This is a breaking change for generators that assumed the core removed these discriminator properties.

### Patch Changes

- 041358a: Ignore the nullability of a parameter or a header, and warn about it.

  A parameter and a header become text in a URL or in a header. That form has no null, and OpenAPI
  does not define how to send one. A receiver also cannot tell null from an empty value, so the
  nullability cannot survive a round trip. See
  https://github.com/OAI/OpenAPI-Specification/issues/1915

  `CodegenParameter.nullable` and `CodegenHeader.nullable` were already always `false`, but the
  native type still included null. So a template saw a non-nullable parameter with a nullable native
  type, and it could not generate correct code for either reading.

  The core now removes the nullability from the schema usage, so the native type loses null too, and
  it logs a warning that names the parameter or the header. The schema itself keeps its nullability,
  because another usage of the same schema can express it. A nullable property is unaffected.

- Updated dependencies [bf71d80]
- Updated dependencies [041358a]
  - @openapi-generator-plus/types@2.23.0
  - @openapi-generator-plus/utils@1.1.11

## 2.31.3

### Patch Changes

- 60e7d3e: Only conform an absorbing `anyOf` object to its members' interfaces when it can satisfy them.

  Absorbing a member under the object strategy makes its properties optional, as only one member
  need match, but the object still claimed to implement the interfaces derived from those members,
  which declare the same properties as required. Where a generator makes `required` part of a
  property's type it could not satisfy both, and the generated code did not compile:

  ```
  javac:  getWidth() in Shape cannot implement getWidth() in IRectangle
          return type java.lang.Integer is not compatible with int
  swiftc: type 'Shape' does not conform to protocol 'RectangleProtocol'
          note: protocol requires property 'width' with type 'Int'
  ```

  The generator is now asked, through `checkPropertyCompatibility`, whether the object's optional
  property satisfies the member's, and conformance is dropped when it does not. Generators that
  don't express `required` in the type keep it, as do members that require nothing. The object still
  absorbs every member's properties either way, so it remains a valid union of them.

## 2.31.2

### Patch Changes

- 44a1833: Derive a wrapper's value property and a `$ref`'d parameter's native type from the usage they end
  up with.

  Both adjusted a usage after its native type had been derived, so the type described the usage as
  it was before the change:

  - A wrapper's `value` property was created from the optional usage of the schema it wraps and then
    made required, so a generator that types `required` — Java's primitives, Swift's optionals — got
    the optional type for a value that is always present.
  - A parameter reached through a `$ref` that overrides `required` was typed before the override was
    applied, so it was typed as optional while being required. The same applied to `deprecated`.

  This is the same fault as the one fixed in `absorbProperties`, and generated types change for
  generators whose `nativeTypeUsageTransformer` depends on `required`.

## 2.31.1

### Patch Changes

- 89746d0: Re-derive the native type of properties that absorbing makes optional.

  An `anyOf` absorbed under the object strategy makes the properties it absorbs
  optional, but it left their native type as the one derived while they were
  still required. A generator whose `nativeTypeUsageTransformer` depends on
  `required` — where optionality is part of the type — then declared a property
  it could not leave unset. `allOf` already re-derived the native type when it
  makes a property required, so this brings absorbing into line with it.

## 2.31.0

### Minor Changes

- 3f5aa8d: Support OpenAPI 3.1 nullable idiom in `oneOf`

  A `oneOf` containing a `"null"` type member is now factored into a nullable schema of its remaining
  members, as an `anyOf` already was. `oneOf` and `anyOf` are equivalent here, as a `"null"` member is
  mutually exclusive with every other member.

  A `oneOf` of a single member and `"null"` is unwrapped to that member, made nullable, preserving the
  attributes declared alongside the `oneOf`. Previously it produced a two member union, which generators
  turned into a union type with a member wrapping the null value, which could be unusable at runtime.
  A `oneOf` with more members remains a union of those members, made nullable, and keeps its
  discriminator.

## 2.30.0

### Minor Changes

- 80ee1bb: Support OpenAPI 3.1 multi-type unions

## 2.29.0

### Minor Changes

- fadf74b: Don't implement `anyOf` member interfaces when members share a property with incompatible types

  When an anyOf's object strategy absorbs its members into a single object, it now only makes that
  object implement the members' interfaces if the members' shared properties are mutually compatible.
  Previously a property that was, for example, nullable in one member but not another could produce a
  class that could not satisfy all of the member interfaces.

- 6510666: Build each discriminator member's value literal from the member's own property type

  When the members of a discriminated `oneOf`/`anyOf` each declare their own type for the discriminator
  property (for example, their own single-value enum), each member's discriminator value literal is now
  built from that member's own property rather than from the discriminator's single common type.
  Previously every member's literal referred to the first member's type, which does not contain the
  other members' values.

- 62e5961: Support allOf with a single ref to a non-object type such as an enum
- efcc60f: Support `anyOf` combining non-object schemas (primitives, enums or arrays) under the object strategy by wrapping each member.
- 25a656c: allOf with single ref to object type is also unwrapped

### Patch Changes

- 936d338: Support the common `x-enum-descriptions` vendor extensions to provide descriptions for enum values
- Updated dependencies [936d338]
  - @openapi-generator-plus/types@2.22.2
  - @openapi-generator-plus/utils@1.1.10

## 2.28.0

### Minor Changes

- 1c5a85b: Change `--activate-extension` to `--activate-patch` and `activateExtensions` to `activatePatches`.

## 2.27.0

### Minor Changes

- 7535cff: New `--activate-extension <name>` flag on both `generate` and `bundle` (also `activateExtensions` in the config file). For each name, every `x-{name}-{key}` extension is promoted to `{key}` recursively throughout the spec, replacing any existing value. Useful for keeping target-specific overrides (e.g. `x-server-summary`, `x-client-description`) alongside the default values in a single spec. Repeatable and comma-separated; activations are applied in order, so `--activate-extension server,other` rewrites `x-server-x-other-foo` to `foo`.
- 6d9ef81: `bundle` command now accepts multiple input specs and merges them into a single document. Last-wins on collisions (paths, components/definitions, tags) with a warning printed for each. Top-level metadata is taken from the first spec; mixing OpenAPI v2 and v3 inputs is rejected. Filters apply after merging.
- 6e689ea: New `--remove-extension <pattern>` flag on the `bundle` command. Each pattern targets vendor extension keys by their suffix (the part after `x-`), with `*` matching any character sequence — for example `--remove-extension server-*` strips every `x-server-*` key from the bundled output. Repeatable and comma-separated, and applied after `--activate-extension`. Backed by a new `removeExtensionsFromOpenAPISpec` export on `@openapi-generator-plus/core`.
- 42a26ba: Support filtering API specs before bundling or generating. Add `--include-tag`, `--exclude-tag`, `--include-path` and `--exclude-path` flags (repeatable or comma-separated) to the generate and bundle commands, and matching `includeTags` / `excludeTags` / `includePaths` / `excludePaths` keys in config files, to filter the loaded API spec before generation or bundling.
- 16299eb: Tag filtering now honours an `x-tags` extension on parameters, schema properties, request bodies, response codes, and media-type variants. When `--include-tag`/`--exclude-tag` is active, `x-tags` are additive to the enclosing operation's tags and let you filter inside an operation: drop a property (also removed from `required`), drop a single media-type variant, drop a response code, etc. `x-tags` on shared `components`/`definitions` are evaluated without an operation context and apply to the shared entry itself. The extension accepts either an array of strings or a single string.

### Patch Changes

- 50aeed6: Upgrade node and dependencies including TypeScript 5 -> 6
- Updated dependencies [50aeed6]
  - @openapi-generator-plus/indexed-type@1.0.1
  - @openapi-generator-plus/types@2.22.1
  - @openapi-generator-plus/utils@1.1.9

## 2.26.0

### Minor Changes

- 579757f: Allow parameter encoding to impact the native type used
- d0ceec9: Change type of CodegenParameterEncoding from string to CodegenEncodingStyle

### Patch Changes

- Updated dependencies [579757f]
- Updated dependencies [d0ceec9]
  - @openapi-generator-plus/types@2.22.0
  - @openapi-generator-plus/utils@1.1.8

## 2.25.0

### Minor Changes

- 93bf707: Discriminators are now uniqued if the same discriminator comes from multiple schemas

### Patch Changes

- Updated dependencies [93bf707]
  - @openapi-generator-plus/types@2.21.0
  - @openapi-generator-plus/utils@1.1.7

## 2.24.0

### Minor Changes

- 4d1a6ef: Add operationId to CodegenOperation so we can reproduce the original operationId from the spec

### Patch Changes

- Updated dependencies [4d1a6ef]
  - @openapi-generator-plus/types@2.20.0
  - @openapi-generator-plus/utils@1.1.6

## 2.23.1

### Patch Changes

- 431d1e0: Upgrade dependencies including eslint 9 and updated linting rules
- f8fbe35: Improve error message for string schema creation where the input schema is not of the right type
- Updated dependencies [431d1e0]
  - @openapi-generator-plus/utils@1.1.5

## 2.23.0

### Minor Changes

- 79073bd: Remove `toEnumMemberName` from built-in generator implementation

  I don't think it was sensible to default this to using `toConstantName` as enum member names are actually
  quite significant, especially in Java with its `enum.name()` and `EnumType.valueOf(String)` methods... so I
  think it's better than generator templates handle this specifically.

### Patch Changes

- Updated dependencies [79073bd]
  - @openapi-generator-plus/types@2.19.0
  - @openapi-generator-plus/utils@1.1.4

## 2.22.0

### Minor Changes

- 782c7ab: Ensure `pathParams` are in the order in which they appear in the path

  Having `pathParams` in order makes it more useful as a representation of the path parameters. The order they appear in the path is how I think developers should think about them.

## 2.21.0

### Minor Changes

- 8266830: Support default on a schema usage with a $ref

## 2.20.0

### Minor Changes

- 778ef0c: Introduce CodegenSchemaPurpose.PARENT to better describe why the parent schema is created
- 4474205: Pass purpose through to native type generator functions

### Patch Changes

- Updated dependencies [778ef0c]
- Updated dependencies [4474205]
  - @openapi-generator-plus/types@2.18.0
  - @openapi-generator-plus/utils@1.1.3

## 2.19.0

### Minor Changes

- fe54120: Fix unpopulated `defaultValue` property on CodegenParameter for OAI 3 specs
- a0d868d: Add info to CodegenNativeType to support generators to augment native types as required
- 207ebd5: Add schema scope to generator template's naming callbacks
- 33281d9: Add requiredParams to CodegenOperation
- 41862b9: Add config option for operation grouping strategy
- 343c53e: Try to use an operation group path even when grouping by tag
- 1537b09: Add uniqueName property to CodegenOperation for an identifier that is unique in the entire API (often based on the operationId)
- 70ed015: Add tags to CodegenOperationGroup containing common tags from its operations

### Patch Changes

- 609006e: Fix `allOf` property compatibility checking of inline object properties that have `required` specified on the `allOf` itself
- c3d8509: Add info logging about `allOf` property incompatibility to help explain the generator's choices
- cbd8017: Fix handling of OAI 3.1 nullable schema references using `anyOf`

  The generator did not properly use the referenced schema so it would not be generated as a top-level schema
  and its name would not be used.

- Updated dependencies [a0d868d]
- Updated dependencies [207ebd5]
- Updated dependencies [33281d9]
- Updated dependencies [41862b9]
- Updated dependencies [1537b09]
- Updated dependencies [70ed015]
- Updated dependencies [c130d49]
  - @openapi-generator-plus/types@2.17.0
  - @openapi-generator-plus/utils@1.1.2

## 2.18.0

### Minor Changes

- 9005afb: Add support for arrays without a specified items schema
- 8f4555b: Add support for an ANY schema represented by an empty schema object in OpenAPI

### Patch Changes

- Updated dependencies [8f4555b]
  - @openapi-generator-plus/types@2.16.0
  - @openapi-generator-plus/utils@1.1.1

## 2.17.0

### Minor Changes

- Improve support for schemas created to support different content encodings

### Patch Changes

- Updated dependencies
  - @openapi-generator-plus/types@2.15.0
  - @openapi-generator-plus/utils@1.1.0

## 2.16.0

### Minor Changes

- ac079c7: Introduce FILE schema type for files in a multipart body
- be9830d: Add more CodegenSchemaPurpose values for collection types and rename GENERAL to UNKNOWN
- 6ec95e8: Add purpose as a property in CodegenSchema so we know why schemas were created

### Patch Changes

- f52e0a8: Created arrays should be anonymous
- Maintain additional array metadata such as min and maxItems for new array schemas created due to content-encoding (such as multipart)
- abc2168: Change to use pnpm workspace: uris for monorepo packages
- cfc3835: Fix determination of whether properties override when a property is removed from an interface
- 1fda1b4: Use pnpm 9
- Updated dependencies [ac079c7]
- Updated dependencies [be9830d]
- Updated dependencies [abc2168]
- Updated dependencies [6ec95e8]
  - @openapi-generator-plus/types@2.14.0
  - @openapi-generator-plus/utils@1.0.3

## 2.15.0

### Minor Changes

- 60d019b: Add support for wildcard media types
- 916cd75: Interface and implementation properties should be separate from their source, so we can remove properties from specific schemas
- 9a65a18: Add additional metadata for multipart file properties

### Patch Changes

- fc5f83e: Extract test generator from core
- Updated dependencies [60d019b]
- Updated dependencies [cf1dbe0]
- Updated dependencies [9a65a18]
  - @openapi-generator-plus/types@2.13.0
  - @openapi-generator-plus/utils@1.0.2

## 2.14.1

### Patch Changes

- 8890b9b: Improve spec input path URL detection to not have false positives on Windows

## 2.14.0

### Minor Changes

- 1e4eb38: Fix handling of default response, which should represent all other response codes rather than representing the main response

### Patch Changes

- Updated dependencies [1e4eb38]
  - @openapi-generator-plus/types@2.12.0

## 2.13.0

### Minor Changes

- 2febe2a: Add overrides property to CodegenProperty

### Patch Changes

- Updated dependencies [2febe2a]
  - @openapi-generator-plus/types@2.11.0

## 2.12.1

### Patch Changes

- 5572091: Fix removal of discriminators from parent models

## 2.12.0

### Minor Changes

- 21bac4f: Remove global securityRequirements from CodegenDocument

  And test that the global `security` requirements are applied to operations that don't specify their own security.

- be71953: Detect and warn when a discriminator property is not marked as required
- 5bff6c8: Always remove discriminators from object properties

  Previously when the generator had introduced an _interface_—such as in some `allOf` cases when multiple-inheritance isn't supported (e.g. Java)—the discriminator properties were retained, which resulted in
  inconsistent behaviour.

### Patch Changes

- Updated dependencies [21bac4f]
  - @openapi-generator-plus/types@2.10.0

## 2.11.0

### Minor Changes

- 73f6cf4: Fix collectionFormat handling for OpenAPI v2

### Patch Changes

- Updated dependencies [73f6cf4]
  - @openapi-generator-plus/types@2.9.0

## 2.10.0

### Minor Changes

- 0530715: Support OpenAPI v3.1-style exclusiveMaximum and exclusiveMinimum

### Patch Changes

- 5c4818e: Add list of required properties to AllOfSummary
- f01f197: Ensure we output null rather than undefined even if the API spec contains invalid OAuth flows
- Updated dependencies [5c4818e]
- Updated dependencies [4fdf814]
  - @openapi-generator-plus/types@2.8.1

## 2.9.0

### Minor Changes

- faedb90: Support required on allOf schema
- 31bd79f: Support OpenAPI 3.1.0 style of nullable in type arrays and anyOf with null
- 3b1dec8: Add support for null schema

  A schema type of null is used in OpenAPI 3.1.0 instead of the nullable attribute.

### Patch Changes

- 9320c43: Centralise adding known schemas
- 01c7855: Use Array.isArray rather than typeof === 'object' + a cast
- 61a11d1: Don't "fix" allOf, anyOf and oneOf schemas to have a type of "object"
- edcd1b8: Improve handling of description with a $ref
- 5949a32: Improve error reporting when an unquoted null is used as a type
- Updated dependencies [faedb90]
- Updated dependencies [edcd1b8]
- Updated dependencies [3b1dec8]
  - @openapi-generator-plus/types@2.8.0

## 2.8.1

### Patch Changes

- 23ec19b: Fix missing pluralize dependency
- f9439c6: Import just the required function from lodash
- 700b509: Use import type on openapi-types imports
- 30d6516: Update dependencies
- 01bb97d: Fix response type compile problem with updated openapi-types
- dc4f1b7: Add global options to CodegenConfig
- f082b1a: CodegenOperationGroups should have been an IndexedCollectionType
- Updated dependencies [700b509]
- Updated dependencies [30d6516]
- Updated dependencies [dc4f1b7]
- Updated dependencies [f082b1a]
  - @openapi-generator-plus/types@2.7.1

## 2.8.0

### Minor Changes

- 7cff4eb: Add generator helper method to generate unique schema names

### Patch Changes

- a73e59c: Fix for header schemas that don't specify a type
- 15223fb: Fix hierarchy construction from allOf where there is a chain of inheritance
- Updated dependencies [7cff4eb]
  - @openapi-generator-plus/types@2.7.0

## 2.7.0

### Minor Changes

- 3531f21: When creating a schema name for array or map values, convert the property name to its singular form (in case it's a plural)
- 29717b7: Add general generation options, starting with configuring the requestBody identifier for an operation

### Patch Changes

- Updated dependencies [29717b7]
  - @openapi-generator-plus/types@2.6.0

## 2.6.0

### Minor Changes

- 5fcceaa: Add originalScopedName for schemas
- f1f6b49: Resolve situations where an interface might be implemented by a containing class, which Java doesn't support.

### Patch Changes

- 5adec2c: Nested map schema should be anonymous rather than assuming the name of the object
- aa244ab: Refactor finalising a schema to reflect possibility that naming might change and to detect invalid dupes
- Updated dependencies [5fcceaa]
  - @openapi-generator-plus/types@2.5.0

## 2.5.0

### Minor Changes

- 6b8089f: Wrapper objects should correctly report the underlying API type rather than object

### Patch Changes

- Updated dependencies [6b8089f]
  - @openapi-generator-plus/types@2.4.0

## 2.4.0

### Minor Changes

- 517e703: Wrapper classes should always be scoped to their point of use
- 8eeed1f: Use name from $ref as suggested name for components

### Patch Changes

- ef73d86: A schema might sometimes be added to the wrong scope

## 2.3.3

### Patch Changes

- 2b10a21: Re-release

## 2.3.2

### Patch Changes

- 621b174: Output a warning rather than failing when a schema contains an invalid additionalProperties

## 2.3.1

### Patch Changes

- 81da24d: Improve handling of additionalProperties edge-cases

## 2.3.0

### Minor Changes

- 64cf2e6: Add originalName to CodegenSchema to fix creating suggested names based on names that might have been modified by the generator's toSchemaName

### Patch Changes

- Updated dependencies [64cf2e6]
  - @openapi-generator-plus/types@2.3.0

## 2.2.0

### Minor Changes

- 616b459: Add checkAllOfInheritanceCompatibility to allow generators to perform more detailed checks for allOf inheritance compatibility

### Patch Changes

- Updated dependencies [616b459]
  - @openapi-generator-plus/types@2.2.0

## 2.1.0

### Minor Changes

- 6d88944: Reimplement initialValue as it is important for generators

### Patch Changes

- Updated dependencies [6d88944]
  - @openapi-generator-plus/types@2.1.0

## 2.0.0

### Major Changes

- fb1ae88: Change the default vs initial value approach by removing `initialValue` from `CodegenProperty`, replacing it with `defaultValue`, and only populating it if a default is specified in the schema.

  The `initialValue` function in `CodegenGenerator` has been removed. Previously the `initialValue` function would return a value to use if there wasn't a default in the schema, leading to default values in the generated code where no default was expected.

### Patch Changes

- Updated dependencies [fb1ae88]
  - @openapi-generator-plus/types@2.0.0
  - @openapi-generator-plus/utils@1.0.1

## 1.6.0

### Minor Changes

- 43092cb: Separate externally usable utility functions into @openapi-generator-plus/utils

### Patch Changes

- c88af7b: Upgrade dependencies
- Updated dependencies [c88af7b]
  - @openapi-generator-plus/types@1.4.1

## 1.5.1

### Patch Changes

- 054d48d: Fix double application of toSchemaName when creating an interface implementation

## 1.5.0

### Minor Changes

- 280dd6c: Add a suffix to wrapper schema names
- 5340088: Use serializedName as the basis for suggested names as it is the original name from the spec rather than a name that may have been modified by toSchemaName

### Patch Changes

- e2cf466: Add a test for oneOfs that are anonymous

## 1.4.0

### Minor Changes

- ee74aa9: Discover external schemas that are members of an external discriminator [#36]

## 1.3.0

### Minor Changes

- d248bef: Don't generate inheritance or interface comformance when allOf schemas are incompatible

### Patch Changes

- e189df5: Don't generate inheritance or interface comformance when allOf schemas are incompatible

## 1.1.0

### Minor Changes

- a047d06: Support required and deprecated on a \$ref to a parameter
- 7e8d6c9: Add support for loading specs from a URL
- 1feb878: Ignore enum specified on a boolean property

## 1.0.0

### Major Changes

- First major release

### Minor Changes

- d7f6d83: Add support for allowEmptyValue on parameters

### Patch Changes

- Updated dependencies
  - @openapi-generator-plus/indexed-type@1.0.0

## 0.42.0

### Minor Changes

- 1ca4910: Fix reserved schemas when there are multiple documents referenced in a spec
- 4f00292: Improve reuse of schemas to correct issue where duplicate schemas could be generated with the same name
- 3b72edb: Support an allOf member that contains additionalProperties, whether inline or not
- f2fbd04: Support an allOf member that is determined to be a Map because it is an object with additionalProperties and no properties
- 6872a0c: Make `uniquePropertiesIncludingInherited` function usable by generators, and add `uniquePropertiesIncludingInheritedForParents` function

### Patch Changes

- 5e15b3a: Fix findPropertyAndSchema methods searching of parents
- 5f754a2: Wrapper should be able to contain nullable values
- 65accd3: Fix removal of property for discriminators to only remove if it's not required by an interface

## 0.41.5

### Patch Changes

- 951d0af: Update dependencies

## 0.41.4

### Patch Changes

- 1291c63: Fix finding discriminators in allOf hierarchies

## 0.41.3

### Patch Changes

- 38e33c3: Fix native allOf to support an allOf that references another allOf

## 0.41.2

### Patch Changes

- 7dc4d1c: Standardise terminology from generator module to generator template

## 0.41.0

### Minor Changes

- f1ca172: Add interfaceCanBeNested() to generator to support Swift, which can't nest protocols
- 25a26cd: Add CodegenHierarchySchema for generators that require special handling of discriminator hierarchies
- 14c54ae: Artificially created properties now get an appropriate initial value
- eeb0f80: Always create a concrete implementation when we turn an object from the specification into an interface
- 68b1c65: Add debugStringify to improve logging of objects
- 1969730: Fix initial value on artificially created part properties for multipart forms
- a9101dc: Remove defunct FILE type and replace with BINARY type that recognises type string format binary
- 8e27626: Add properties back to CodegenParameterBase so it looks like CodegenSchemaUsage to templates, and add support for deprecated

### Patch Changes

- d4a0d98: Support references in examples
- 5c9b32d: Fix transformNativeTypeForUsage to transform the nativeType from the schema not the schema usage, to avoid double-transformation
- 51b10a5: Fix transforming of component types
- 1f5efef: Fix creation of interface implementations when inheritance isn't supported
- 8ce82be: Fix forced required on path parameters

## 0.40.0

### Minor Changes

- 1155800: Decouple CodegenSchemaUsage from CodegenTypeInfo

  This removes duplicated properties about a schema from CodegenSchemaUsage, but means that all generators need
  to reference schema info that isn't customised with usage through the `schema` property.

- 79f4729: Improve generated schema names in compositions

  Previously improved in f04e527 and improved again here

- 4ba6fdd: Remove CodegenTypeInfo and merge into CodegenSchema

  After decoupling it from CodegenSchemaUsage it was no longer relevant, and it represented the proliferation
  of type information that was the original problem.

## 0.39.0

### Minor Changes

- e1af31e: Remove defunct CodegenOperation.returnType
- 32bde64: Allow toLiteral and toDefaultValue to return `null` to signal that a literal or a default value cannot be created for the given type

  For example in Swift sometimes it isn't possible to assign something a default value without making an actual object with actual values.

- f5c140e: Remove CodegenSchemaUsage from CodegenContent and CodegenRequestBody as both may not have a schema
- 5ccf71c: Don't use console.warn for generator warnings as it outputs a stack trace in our tests

### Patch Changes

- 2c4c175: Fix missing transform of native type when creating a custom schema usage such as when generating artificial schema and properties
- 0b04c82: Change usages of `any` to `unknown` where possible
- 4499766: Fix infinite loop when resolving duplicate operation names

## 0.38.0

### Minor Changes

- 280aa4e: Schemas used in a native allOf, oneOf or allOf can now be required to have a name by the generator.

  As we sometimes want to have a name to refer to the composed schemas.

- f04e527: Improve suggested names on composed schemas
- 6bfe5cd: Wrapper value properties should be required
- 5d07122: Refactor discriminator type to expose an identifier name and serializedName, and tidy other property naming
- 170bbea: Allow generator to choose whether native compositions wrap non-objectlike members
- 60df9fd: Rename nativeOneOfCanBeScope to nativeCompositionCanBeScope and apply to all native compositions

## 0.37.0

### Minor Changes

- 8d801d7: If all subschemas are removed during post-processing, ensure we null the subschemas so generators treat the situation correctly
- 8cb54fc: Add CodegenGeneratorHelper to allow generators to augment the CodegenDocument
- e4b2f87: Change CodegenSchemaPurpose.MODEL to CodegenSchemaPurpose.GENERAL

## 0.36.0

### Minor Changes

- 1e6716d: Change CodegenDiscriminator to include schema usage info
- 80f85ae: Create native allOf's inline models as nested schemas rather than global schemas

## 0.35.0

### Minor Changes

- a44b8d4: Add vendor extensions to properties

## 0.34.1

### Patch Changes

- 20fabe0: Add null parents and children to CodegenWrapper to make it easier in templates that are handling object-like things

## 0.34.0

### Minor Changes

- 7c0d70c: allOf to object algorithm will create an inheritance hierarchy with a member that has a discriminator if possible

### Patch Changes

- 7a7b42c: Refactor by creating methods to manage parent/child, implementors/implements

  This also uncovered one missing side of those relationships in toCodegenInterfaceImplementationSchema

- b465b1c: Refactor: tidy parameter naming to better differentiate between api spec schemas and our own schemas

## 0.33.1

### Patch Changes

- 79eca1f: Fix handling of numbers in a spec that might be 0

## 0.33.0

### Minor Changes

- 880828f: Add serializedName to parameters for consistency with properties and convert parameter names to identifiers

  This is consistent with how properties are treated. Generators will need to update to use `serializedName` instead of
  `name` for parameters when serializing in requests.

## 0.32.0

### Minor Changes

- 9873f9b: Add support for parameter encoding styles
- f164605: Remove the defunct description attribute from CodegenOperationGroup

  The description wasn't ever populated, as per the spec, the description on Path Item is
  intended to be applied to every operation in the path.

  The mapping of path item to operation isn't exact—there could be multiple path items in one
  of our groups—so it doesn't make sense for us to have documentation at the operation group level.

- 609f283: Add explicit polymorphic property to schema

  So we can tell whether an object structure is intended to be polymorphic when
  we've converted it from `oneOf` etc to objects.

- d821e84: Add support for externalDocs on operations and schemas
- 8d91265: Handle boolean values of 'yes' and 'no' correctly
- c7462dd: Support servers on paths and operations

### Patch Changes

- e48312f: `allOf`: change suggested name for inline models in native mode

  The previous suggested name appended "parent", which didn't make sense, as when we're using a native `allOf` it's not a parent relationship.
  I chose "content" as it's the _content_ of the `allOf` schema?

  Maybe these anonymous schemas aren't such a good idea, and we should instead allow an `allOf` to have an inline schema, or its own properties.
  Maybe that's another generator option; allow inline schemas on an `allOf`, or generate a model to contain them.

- d8e932d: Fix an incorrect schema type used for date etc string types

  They were treated as files!

## 0.31.3

### Patch Changes

- baee363: Don't implement the interface if we extend its implementation (which itself implements the interface)

## 0.31.2

### Patch Changes

- ec79fab: Fix using an interface's implementation as a parent in an allOf

  We still absorbed the interface's properties, so we ended up duplicating the properties in
  our object schema, and in our parent object schema.

  This caused an issue in the Java generator as the bean validation annotations that we use
  are not allowed to appear twice on the same property in an inheritance hierarchy.

## 0.31.1

### Patch Changes

- Fix broken build process that included incorrect relative dependencies

## 0.31.0

### Minor Changes

- 5f7c37f: Refactor support for allOf, anyOf and oneOf so we can accurately represent these concepts in different languages with different capabilities.

  Previously we attempted to model these three concepts using objects, inheritance and interface conformance. This sort of worked for Java,
  for which these concepts are native. But it didn't work perfectly as Java doesn't support multiple-inheritance so an `allOf` with multiple
  refs caused problems, and we lost the idea of compatibility with the refs, as the generator didn't create interfaces.

  The previous approach didn't really work for TypeScript, which natively supports types like `A | B | C`, which is pretty good for `anyOf`
  and `oneOf`. There's some more commentary about this on https://stackoverflow.com/questions/52836812/how-do-json-schemas-anyof-type-translate-to-typescript
  I worked around the TypeScript issues with some gnarly (but less gnarly than this piece of work) post-processing on the `CodegenDocument`
  to take advantage of disjunctions for `oneOf`.

  Now the generator can indicate what form it supports for each of the composition types, and whether it supports inheritance—single or double.
  The core then does the work of creating the right schemas to accurately represent the structure, including creating extra interfaces to ensure
  that we accurately represent compatibility between types.

  This is all in aid of the first issue:

  https://github.com/karlvr/openapi-generator-plus/issues/1
