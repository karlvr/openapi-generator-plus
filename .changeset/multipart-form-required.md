---
"@openapi-generator-plus/core": minor
---

Keep the required request body when the core converts a multipart content to a form object

When a `multipart/form-data` part needed metadata, such as a filename or headers, the core converted the content to a form object, and the content and its request body were then always optional. They are now required when the request body in the API spec is required.

This can change generated code. The native type of a required multipart request body is no longer optional, so a caller that passes no value, or null, for that request body does not compile.
