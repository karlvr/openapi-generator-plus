# openapi-generator-plus

## 2.23.0

### Minor Changes

- f722e70: Require Node 22 or later
  
  Each package now declares `"engines": { "node": ">=22" }`. Node 18 and Node 20 have reached
  end-of-life, and CI no longer tests them.

### Patch Changes

- 8121872: Do not load `@openapi-generator-plus/types` at runtime
  
  The CLI imported the `CodegenLogLevel` enum, so it needed the types package at runtime, but it did not declare it as a dependency. It found it only through core, so it failed when core was linked or when the package manager does not hoist. The CLI now uses the values of the log levels, and needs only core at runtime.
- Updated dependencies [91cc0fc]
- Updated dependencies [e33543f]
- Updated dependencies [5d91861]
- Updated dependencies [f96d116]
- Updated dependencies [f722e70]
  - @openapi-generator-plus/core@2.34.0

## 2.22.0

### Minor Changes

- 1c5a85b: Change `--activate-extension` to `--activate-patch` and `activateExtensions` to `activatePatches`.

### Patch Changes

- Updated dependencies [1c5a85b]
  - @openapi-generator-plus/core@2.28.0

## 2.21.1

### Patch Changes

- 9c9ca72: Fix `bundle` command to apply tag/path filters before removing extensions, so `--remove-extension` no longer strips `x-tags` (and other filter-relevant extensions) before they can be evaluated.

## 2.21.0

### Minor Changes

- 7535cff: New `--activate-extension <name>` flag on both `generate` and `bundle` (also `activateExtensions` in the config file). For each name, every `x-{name}-{key}` extension is promoted to `{key}` recursively throughout the spec, replacing any existing value. Useful for keeping target-specific overrides (e.g. `x-server-summary`, `x-client-description`) alongside the default values in a single spec. Repeatable and comma-separated; activations are applied in order, so `--activate-extension server,other` rewrites `x-server-x-other-foo` to `foo`.
- 61b227e: `bundle` command now accepts `-c <config file>` to load `inputPath` (single or array), `outputPath`, filter flags, `activateExtensions`, and `removeExtensions` from a config file. Positional inputs and `-o` on the command line override the config. If the resolved `outputPath` is a directory (or ends with `/`), the bundle is written into it using the basename of the first input.
- 47f4958: `generate` command now accepts multiple input specs (positional args or `inputPath` array in the config file) and merges them using the same last-wins semantics as `bundle` before generating code.
- 6d9ef81: `bundle` command now accepts multiple input specs and merges them into a single document. Last-wins on collisions (paths, components/definitions, tags) with a warning printed for each. Top-level metadata is taken from the first spec; mixing OpenAPI v2 and v3 inputs is rejected. Filters apply after merging.
- 6e689ea: New `--remove-extension <pattern>` flag on the `bundle` command. Each pattern targets vendor extension keys by their suffix (the part after `x-`), with `*` matching any character sequence — for example `--remove-extension server-*` strips every `x-server-*` key from the bundled output. Repeatable and comma-separated, and applied after `--activate-extension`. Backed by a new `removeExtensionsFromOpenAPISpec` export on `@openapi-generator-plus/core`.
- 42a26ba: Support filtering API specs before bundling or generating. Add `--include-tag`, `--exclude-tag`, `--include-path` and `--exclude-path` flags (repeatable or comma-separated) to the generate and bundle commands, and matching `includeTags` / `excludeTags` / `includePaths` / `excludePaths` keys in config files, to filter the loaded API spec before generation or bundling.
- 16299eb: Tag filtering now honours an `x-tags` extension on parameters, schema properties, request bodies, response codes, and media-type variants. When `--include-tag`/`--exclude-tag` is active, `x-tags` are additive to the enclosing operation's tags and let you filter inside an operation: drop a property (also removed from `required`), drop a single media-type variant, drop a response code, etc. `x-tags` on shared `components`/`definitions` are evaluated without an operation context and apply to the shared entry itself. The extension accepts either an array of strings or a single string.

### Patch Changes

- 61b227e: `bundle` command now creates parent directories for the output file path if they don't exist.
- 50aeed6: Upgrade node and dependencies including TypeScript 5 -> 6
- Updated dependencies [7535cff]
- Updated dependencies [50aeed6]
- Updated dependencies [6d9ef81]
- Updated dependencies [6e689ea]
- Updated dependencies [42a26ba]
- Updated dependencies [16299eb]
  - @openapi-generator-plus/core@2.27.0

## 2.20.2

### Patch Changes

- e27e278: Update dependencies
- Updated dependencies [4d1a6ef]
  - @openapi-generator-plus/core@2.24.0

## 2.20.1

### Patch Changes

- 431d1e0: Upgrade dependencies including eslint 9 and updated linting rules
- Updated dependencies [431d1e0]
- Updated dependencies [f8fbe35]
  - @openapi-generator-plus/core@2.23.1

## 2.20.0

### Minor Changes

- 6a72372: Change package dependencies so that generator templates pull in the version of core they require

### Patch Changes

- Updated dependencies [778ef0c]
- Updated dependencies [4474205]
  - @openapi-generator-plus/core@2.20.0

## 2.19.0

### Patch Changes

- Updated dependencies [fe54120]
- Updated dependencies [609006e]
- Updated dependencies [a0d868d]
- Updated dependencies [207ebd5]
- Updated dependencies [c3d8509]
- Updated dependencies [33281d9]
- Updated dependencies [cbd8017]
- Updated dependencies [41862b9]
- Updated dependencies [343c53e]
- Updated dependencies [1537b09]
- Updated dependencies [70ed015]
- Updated dependencies [c130d49]
  - @openapi-generator-plus/core@2.19.0
  - @openapi-generator-plus/types@2.17.0

## 2.18.0

### Patch Changes

- d534dbe: Report remote API specification download errors
- Updated dependencies [9005afb]
- Updated dependencies [8f4555b]
  - @openapi-generator-plus/core@2.18.0
  - @openapi-generator-plus/types@2.16.0

## 2.17.0

### Patch Changes

- Updated dependencies
  - @openapi-generator-plus/core@2.17.0
  - @openapi-generator-plus/types@2.15.0

## 2.16.0

### Patch Changes

- abc2168: Change to use pnpm workspace: uris for monorepo packages
- 1fda1b4: Use pnpm 9
- Updated dependencies [ac079c7]
- Updated dependencies [f52e0a8]
- Updated dependencies [be9830d]
- Updated dependencies
- Updated dependencies [abc2168]
- Updated dependencies [cfc3835]
- Updated dependencies [1fda1b4]
- Updated dependencies [6ec95e8]
  - @openapi-generator-plus/types@2.14.0
  - @openapi-generator-plus/core@2.16.0

## 2.15.0

### Patch Changes

- b03806d: Downgrade node-fetch as it requires ESM
- cf1dbe0: Upgrade to node 20 and upgrade dependencies
- dede8c1: Add test that runs the CLI app
- 669ff5c: Remove glob-promise as glob is now async
- Updated dependencies [60d019b]
- Updated dependencies [fc5f83e]
- Updated dependencies [916cd75]
- Updated dependencies [9a65a18]
  - @openapi-generator-plus/types@2.13.0
  - @openapi-generator-plus/core@2.15.0

## 2.14.2

### Patch Changes

- 66957a6: Fix node-fetch by downgrading as v3 requires ESM

## 2.14.1

### Patch Changes

- 13be7b1: Fix missing `fetch` dependency for downloading specs
- 8890b9b: Improve spec input path URL detection to not have false positives on Windows
- Updated dependencies [8890b9b]
  - @openapi-generator-plus/core@2.14.1

## 2.14.0

### Minor Changes

- dba625d: Improve download of remote API specifications

### Patch Changes

- Updated dependencies [1e4eb38]
  - @openapi-generator-plus/types@2.12.0
  - @openapi-generator-plus/core@2.14.0

## 2.13.0

### Patch Changes

- Updated dependencies [2febe2a]
  - @openapi-generator-plus/types@2.11.0
  - @openapi-generator-plus/core@2.13.0

## 2.12.1

### Patch Changes

- Updated dependencies [5572091]
  - @openapi-generator-plus/core@2.12.1

## 2.12.0

### Patch Changes

- Updated dependencies [21bac4f]
- Updated dependencies [be71953]
- Updated dependencies [5bff6c8]
  - @openapi-generator-plus/types@2.10.0
  - @openapi-generator-plus/core@2.12.0

## 2.11.0

### Patch Changes

- Updated dependencies [73f6cf4]
  - @openapi-generator-plus/types@2.9.0
  - @openapi-generator-plus/core@2.11.0

## 2.10.0

### Patch Changes

- Updated dependencies [5c4818e]
- Updated dependencies [4fdf814]
- Updated dependencies [0530715]
- Updated dependencies [f01f197]
  - @openapi-generator-plus/types@2.8.1
  - @openapi-generator-plus/core@2.10.0

## 2.9.0

### Patch Changes

- Updated dependencies [9320c43]
- Updated dependencies [01c7855]
- Updated dependencies [faedb90]
- Updated dependencies [61a11d1]
- Updated dependencies [edcd1b8]
- Updated dependencies [31bd79f]
- Updated dependencies [3b1dec8]
- Updated dependencies [5949a32]
  - @openapi-generator-plus/core@2.9.0
  - @openapi-generator-plus/types@2.8.0

## 2.8.1

### Patch Changes

- Updated dependencies [23ec19b]
- Updated dependencies [f9439c6]
- Updated dependencies [700b509]
- Updated dependencies [30d6516]
- Updated dependencies [01bb97d]
- Updated dependencies [dc4f1b7]
- Updated dependencies [f082b1a]
  - @openapi-generator-plus/core@2.8.1
  - @openapi-generator-plus/types@2.7.1

## 2.8.0

### Patch Changes

- Updated dependencies [a73e59c]
- Updated dependencies [7cff4eb]
- Updated dependencies [15223fb]
  - @openapi-generator-plus/core@2.8.0
  - @openapi-generator-plus/types@2.7.0

## 2.7.0

### Minor Changes

- 29717b7: Add general generation options, starting with configuring the requestBody identifier for an operation

### Patch Changes

- Updated dependencies [3531f21]
- Updated dependencies [29717b7]
  - @openapi-generator-plus/core@2.7.0
  - @openapi-generator-plus/types@2.6.0

## 2.6.0

### Patch Changes

- Updated dependencies [5fcceaa]
- Updated dependencies [f1f6b49]
- Updated dependencies [5adec2c]
- Updated dependencies [aa244ab]
  - @openapi-generator-plus/types@2.5.0
  - @openapi-generator-plus/core@2.6.0

## 2.5.0

### Patch Changes

- Updated dependencies [6b8089f]
  - @openapi-generator-plus/types@2.4.0
  - @openapi-generator-plus/core@2.5.0

## 2.4.0

### Patch Changes

- 6717fb3: Add missing --clean option to usage
- Updated dependencies [517e703]
- Updated dependencies [8eeed1f]
- Updated dependencies [ef73d86]
  - @openapi-generator-plus/core@2.4.0

## 2.3.3

### Patch Changes

- Updated dependencies [2b10a21]
  - @openapi-generator-plus/core@2.3.3

## 2.3.2

### Patch Changes

- Updated dependencies [621b174]
  - @openapi-generator-plus/core@2.3.2

## 2.3.1

### Patch Changes

- Updated dependencies [81da24d]
  - @openapi-generator-plus/core@2.3.1

## 2.3.0

### Patch Changes

- Updated dependencies [64cf2e6]
  - @openapi-generator-plus/core@2.3.0
  - @openapi-generator-plus/types@2.3.0

## 2.2.0

### Patch Changes

- Updated dependencies [616b459]
  - @openapi-generator-plus/core@2.2.0
  - @openapi-generator-plus/types@2.2.0

## 2.1.0

### Patch Changes

- Updated dependencies [6d88944]
  - @openapi-generator-plus/core@2.1.0
  - @openapi-generator-plus/types@2.1.0

## 2.0.0

### Patch Changes

- Updated dependencies [fb1ae88]
  - @openapi-generator-plus/core@2.0.0
  - @openapi-generator-plus/types@2.0.0

## 1.6.2

### Patch Changes

- d240501: Fix clean on Windows where filesystem timestamps differ from current system timestamp

## 1.6.0

### Patch Changes

- c88af7b: Upgrade dependencies
- Updated dependencies [43092cb]
- Updated dependencies [c88af7b]
  - @openapi-generator-plus/core@1.6.0
  - @openapi-generator-plus/types@1.4.1

## 1.5.1

### Patch Changes

- Updated dependencies [054d48d]
  - @openapi-generator-plus/core@1.5.1

## 1.3.0

### Patch Changes

- a8eb5af: Upgrade dependencies
- Updated dependencies [095d4b6]
- Updated dependencies [d248bef]
- Updated dependencies [e189df5]
- Updated dependencies [a8eb5af]
  - @openapi-generator-plus/types@1.3.0
  - @openapi-generator-plus/core@1.3.0

## 1.1.0

### Minor Changes

- 7e8d6c9: Add support for loading specs from a URL

### Patch Changes

- Updated dependencies [a047d06]
- Updated dependencies [7e8d6c9]
- Updated dependencies [1feb878]
  - @openapi-generator-plus/core@1.1.0

## 1.0.0

### Major Changes

- First major release

### Patch Changes

- Updated dependencies [d7f6d83]
- Updated dependencies
  - @openapi-generator-plus/core@1.0.0
  - @openapi-generator-plus/types@1.0.0

## 0.42.0

### Patch Changes

- Updated dependencies [1ca4910]
- Updated dependencies [5e15b3a]
- Updated dependencies [4f00292]
- Updated dependencies [5f754a2]
- Updated dependencies [3b72edb]
- Updated dependencies [f2fbd04]
- Updated dependencies [6872a0c]
- Updated dependencies [65accd3]
  - @openapi-generator-plus/core@0.42.0
  - @openapi-generator-plus/types@0.42.0

## 0.41.5

### Patch Changes

- 951d0af: Update dependencies
- Updated dependencies [951d0af]
  - @openapi-generator-plus/core@0.41.5
  - @openapi-generator-plus/types@0.41.5

## 0.41.2

### Patch Changes

- 7dc4d1c: Standardise terminology from generator module to generator template
- Updated dependencies [7dc4d1c]
  - @openapi-generator-plus/core@0.41.2
  - @openapi-generator-plus/types@0.41.2

## 0.41.1

### Patch Changes

- 42b19d0: Improve error messages when the spec isn't found

## 0.41.0

### Patch Changes

- Updated dependencies [f1ca172]
- Updated dependencies [d4a0d98]
- Updated dependencies [25a26cd]
- Updated dependencies [14c54ae]
- Updated dependencies [5c9b32d]
- Updated dependencies [51b10a5]
- Updated dependencies [eeb0f80]
- Updated dependencies [1f5efef]
- Updated dependencies [68b1c65]
- Updated dependencies [1969730]
- Updated dependencies [8ce82be]
- Updated dependencies [a9101dc]
- Updated dependencies [8e27626]
  - @openapi-generator-plus/core@0.41.0
  - @openapi-generator-plus/types@0.41.0

## 0.40.0

### Patch Changes

- Updated dependencies [a85452c]
- Updated dependencies [1155800]
- Updated dependencies [79f4729]
- Updated dependencies [58cb081]
- Updated dependencies [4ba6fdd]
  - @openapi-generator-plus/types@0.40.0
  - @openapi-generator-plus/core@0.40.0

## 0.39.0

### Patch Changes

- 0b04c82: Change usages of `any` to `unknown` where possible
- Updated dependencies [2c4c175]
- Updated dependencies [0b04c82]
- Updated dependencies [e1af31e]
- Updated dependencies [32bde64]
- Updated dependencies [4499766]
- Updated dependencies [f5c140e]
- Updated dependencies [5ccf71c]
  - @openapi-generator-plus/core@0.39.0
  - @openapi-generator-plus/types@0.39.0

## 0.38.0

### Patch Changes

- Updated dependencies [280aa4e]
- Updated dependencies [f04e527]
- Updated dependencies [6bfe5cd]
- Updated dependencies [5d07122]
- Updated dependencies [170bbea]
- Updated dependencies [60df9fd]
  - @openapi-generator-plus/core@0.38.0
  - @openapi-generator-plus/types@0.38.0

## 0.34.4

### Patch Changes

- Updated dependencies [8d801d7]
- Updated dependencies [8cb54fc]
- Updated dependencies [e4b2f87]
  - @openapi-generator-plus/core@0.37.0
  - @openapi-generator-plus/types@0.36.0

## 0.34.3

### Patch Changes

- Updated dependencies [1e6716d]
- Updated dependencies [80f85ae]
  - @openapi-generator-plus/core@0.36.0
  - @openapi-generator-plus/types@0.35.0

## 0.34.2

### Patch Changes

- Updated dependencies [a44b8d4]
  - @openapi-generator-plus/core@0.35.0
  - @openapi-generator-plus/types@0.34.0

## 0.34.1

### Patch Changes

- b167fa7: Improve output of cleaning paths by joining with the output path
- Updated dependencies [20fabe0]
  - @openapi-generator-plus/core@0.34.1
  - @openapi-generator-plus/types@0.33.1

## 0.34.0

### Minor Changes

- Updated dependencies [7c0d70c]
- Updated dependencies [7a7b42c]
- Updated dependencies [b465b1c]
  - @openapi-generator-plus/core@0.34.0

## 0.31.3

### Patch Changes

- Updated dependencies [880828f]
  - @openapi-generator-plus/core@0.33.0
  - @openapi-generator-plus/types@0.33.0

## 0.31.2

### Patch Changes

- Updated dependencies [9873f9b]
- Updated dependencies [f164605]
- Updated dependencies [609f283]
- Updated dependencies [d821e84]
- Updated dependencies [8d91265]
- Updated dependencies [e48312f]
- Updated dependencies [d8e932d]
- Updated dependencies [c7462dd]
  - @openapi-generator-plus/core@0.32.0
  - @openapi-generator-plus/types@0.32.0

## 0.31.1

### Patch Changes

- Fix broken build process that included incorrect relative dependencies
- Updated dependencies [undefined]
  - @openapi-generator-plus/core@0.31.1
  - @openapi-generator-plus/types@0.31.1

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

### Patch Changes

- Updated dependencies [5f7c37f]
  - @openapi-generator-plus/core@0.31.0
  - @openapi-generator-plus/types@0.31.0
