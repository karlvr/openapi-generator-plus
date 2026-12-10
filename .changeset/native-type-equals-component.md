---
"@openapi-generator-plus/core": patch
---

Compare the component types of native types by their type strings

`CodegenNativeType.equals` compared the component types by object identity. Two native types with equal component types that were different objects did not compare equal. A transforming native type creates a new component type for each access, so a transforming native type was never equal to another one, or to itself. `equals` now compares the type strings of the component types.
