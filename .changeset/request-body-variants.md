---
"@openapi-generator-plus/core": minor
"@openapi-generator-plus/types": minor
---

Add request body variant operations for a request body with more than one content

A generator can now ask for one operation for each content of a request body, such as `application/json` and `multipart/form-data`. Before, a generator could only use the default content, which is the first content, so a client could not send the other media types.

`CodegenGenerator` has two new hooks. The base generator implements both, so a generator that spreads `baseGenerator` does not need to change.

- `requestBodyContentStrategy()` returns `CodegenRequestBodyContentStrategy.SINGLE_OPERATION` or `OPERATION_PER_CONTENT`. The base generator returns `SINGLE_OPERATION`, so the output does not change.
- `toRequestBodyVariantName(operation, content)` returns the name of a variant operation. By default it adds `Multipart`, `Form`, `Json`, `Text`, `Binary` or the media type to the operation's name.

With `OPERATION_PER_CONTENT`, the core adds a variant operation directly after the original operation for each further content whose native type is different from the native type of the default content. The original operation does not change. The variant operation has only its one content, and `requestBodyVariantOf` refers to the original operation. The core does not add a variant for a content without a schema, or for a wildcard media type.

The names of the operations from the API spec take priority. When a variant's name is already in use in its group, the core adds a number to the variant's name, and it does not change the name of the other operation.

`CodegenOperation` has a new property `requestBodyVariantOf`, which is `null` for an operation from the API spec.
