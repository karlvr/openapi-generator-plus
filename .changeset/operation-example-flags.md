---
"@openapi-generator-plus/core": patch
---

Set the example flags of an operation when it has examples

`hasParamExamples`, `hasQueryParamExamples`, `hasPathParamExamples`, `hasHeaderParamExamples`, `hasCookieParamExamples`, `hasFormParamExamples`, `hasRequestBodyExamples` and `hasResponseExamples` were always false. The check used the `length` of the examples, but `CodegenExamples` is an indexed collection, which does not have a `length`. A generator that uses these flags, for example to show an examples section in documentation, can now get true.
