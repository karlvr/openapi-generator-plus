---
"@openapi-generator-plus/core": minor
---

Wrap every binary part of a `multipart/form-data` body in a form object, whatever its content type

Before, the core wrapped a binary part in a form object with a file `value` only when its encoding content type was `application/octet-stream`. A binary part with another content type, such as `image/jpeg`, stayed a plain binary value, so a caller could not give the part a filename. Now every binary part (`format: binary`), and every array of binary parts, gets the form object. The part's encoding keeps the content type from the API spec.

This can change generated code. The type of a binary part with a content type other than `application/octet-stream` changes from a plain binary value to the part's form object, so a caller that sets that part directly does not compile.
