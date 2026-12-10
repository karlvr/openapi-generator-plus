---
"openapi-generator-plus": patch
---

Do not load `@openapi-generator-plus/types` at runtime

The CLI imported the `CodegenLogLevel` enum, so it needed the types package at runtime, but it did not declare it as a dependency. It found it only through core, so it failed when core was linked or when the package manager does not hoist. The CLI now uses the values of the log levels, and needs only core at runtime.
