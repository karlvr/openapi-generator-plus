import { CodegenNativeTypeImpl, CodegenTransformingNativeTypeImpl } from '../native-type'

test('equal plain native types', () => {
	const a = new CodegenNativeTypeImpl('Thing')
	const b = new CodegenNativeTypeImpl('Thing')
	expect(a.equals(b)).toBe(true)
	expect(a.equals(new CodegenNativeTypeImpl('Other'))).toBe(false)
	expect(a.equals(undefined)).toBe(false)
})

test('equal plain native types with component types', () => {
	const a = new CodegenNativeTypeImpl('Thing[]', { componentType: new CodegenNativeTypeImpl('Thing') })
	const b = new CodegenNativeTypeImpl('Thing[]', { componentType: new CodegenNativeTypeImpl('Thing') })
	const c = new CodegenNativeTypeImpl('Thing[]', { componentType: new CodegenNativeTypeImpl('Other') })
	const d = new CodegenNativeTypeImpl('Thing[]')
	expect(a.equals(b)).toBe(true)
	expect(a.equals(c)).toBe(false)
	expect(a.equals(d)).toBe(false)
	expect(d.equals(a)).toBe(false)
})

test('equal transforming native types', () => {
	const transformers = { default: (nativeType: { nativeType: string }) => `${nativeType.nativeType}?` }
	const a = new CodegenTransformingNativeTypeImpl(new CodegenNativeTypeImpl('Thing'), transformers)
	const b = new CodegenTransformingNativeTypeImpl(new CodegenNativeTypeImpl('Thing'), transformers)
	const c = new CodegenTransformingNativeTypeImpl(new CodegenNativeTypeImpl('Other'), transformers)
	expect(a.equals(b)).toBe(true)
	expect(a.equals(a)).toBe(true)
	expect(a.equals(c)).toBe(false)
})
