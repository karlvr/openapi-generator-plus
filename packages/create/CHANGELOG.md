# create-openapi-generator-plus

## 1.2.0

### Minor Changes

- f722e70: Require Node 22 or later
  
  Each package now declares `"engines": { "node": ">=22" }`. Node 18 and Node 20 have reached
  end-of-life, and CI no longer tests them.

## 1.1.7

### Patch Changes

- 50aeed6: Upgrade node and dependencies including TypeScript 5 -> 6

## 1.1.6

### Patch Changes

- 71de8bb: Downgrade inquirer to fix menus

## 1.1.5

### Patch Changes

- e27e278: Update dependencies

## 1.1.4

### Patch Changes

- 431d1e0: Upgrade dependencies including eslint 9 and updated linting rules

## 1.1.3

### Patch Changes

- c63045c: Downgrade inquirer as the latest version requires esm

## 1.1.2

### Patch Changes

- cf1dbe0: Upgrade to node 20 and upgrade dependencies

## 1.1.1

### Patch Changes

- 146fa35: Create a .gitignore file to avoid node_modules being committed

## 1.1.0

### Minor Changes

- 36041ab: Support adding to an existing package.json

## 1.0.2

### Patch Changes

- c88af7b: Upgrade dependencies

## 1.0.1

### Patch Changes

- a8eb5af: Upgrade dependencies

## 1.0.0

### Major Changes

- First major release

## 0.2.1

### Patch Changes

- 951d0af: Update dependencies

## 0.2.0

### Minor Changes

- 6f7839d: Change npm script from build to generate

## 0.1.1

### Patch Changes

- efdf6df: Change the reported generator template name after selection to the official name
- bb32767: Check and warn if the destination is not empty before creating the project

## 0.1.0

### Minor Changes

- 677a744: Report selected package manager earlier
- b29b4e3: Check if package.json already exists first

## 0.0.6

### Patch Changes

- 82b706c: Add -p option to help
- 6ad27d7: Shorten and simplify presented generator template names

## 0.0.5

### Patch Changes

- d064a97: Fix search for generators to use keywords

## 0.0.4

### Patch Changes

- 7dc4d1c: Standardise terminology from generator module to generator template

## 0.0.3

### Patch Changes

- e032c88: Fix npm-init

## 0.0.2

### Patch Changes

- 5b6d231: Attempt to make it work with npm init

## 0.0.1

### Patch Changes

- 632af83: Create npm initializer template for starting a new project
