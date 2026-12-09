import { CodegenContent, CodegenDocument, CodegenOperation, CodegenRequestBodyContentStrategy } from '@openapi-generator-plus/types'
import { createTestDocument } from './common'
import { defaultRequestBodyVariantName } from '../process/request-body-variants'
import { camelCase } from 'lodash'

const SPEC = 'request-body-variants/request-body-variants.yml'

function operationNames(doc: CodegenDocument, groupName: string): string[] {
	const group = doc.groups.find(g => g.name === groupName)
	if (!group) {
		throw new Error(`Group not found: ${groupName}`)
	}
	return group.operations.map(op => op.name)
}

function findOperation(doc: CodegenDocument, name: string): CodegenOperation {
	for (const group of doc.groups) {
		const op = group.operations.find(op => op.name === name)
		if (op) {
			return op
		}
	}
	throw new Error(`Operation not found: ${name}`)
}

test('default strategy does not add variants', async() => {
	const result = await createTestDocument(SPEC)

	expect(operationNames(result, 'profile api')).toEqual(['updateProfile', 'updateProfileMultipart'])
	expect(operationNames(result, 'things api')).toEqual(['createThing', 'patchThing', 'replaceThing'])
	for (const group of result.groups) {
		for (const op of group.operations) {
			expect(op.requestBodyVariantOf).toBeNull()
		}
	}
})

test('a variant does not take the name of an operation from the spec', async() => {
	const result = await createTestDocument(SPEC, {
		requestBodyContentStrategy: CodegenRequestBodyContentStrategy.OPERATION_PER_CONTENT,
	})

	/* The variant goes directly after its original operation */
	expect(operationNames(result, 'profile api')).toEqual(['updateProfile', 'updateProfileMultipart2', 'updateProfileMultipart'])

	const fromSpec = findOperation(result, 'updateProfileMultipart')
	expect(fromSpec.requestBodyVariantOf).toBeNull()
	expect(fromSpec.uniqueName).toEqual('updateProfileMultipart')
	expect(fromSpec.fullPath).toEqual('/profile/image')

	const variant = findOperation(result, 'updateProfileMultipart2')
	expect(variant.uniqueName).toEqual('updateProfileMultipart2')
	expect(variant.fullPath).toEqual('/profile')
})

test('a variant has only its own content', async() => {
	const result = await createTestDocument(SPEC, {
		requestBodyContentStrategy: CodegenRequestBodyContentStrategy.OPERATION_PER_CONTENT,
	})

	const original = findOperation(result, 'updateProfile')
	const variant = findOperation(result, 'updateProfileMultipart2')
	const multipartContent = original.requestBody!.contents[1]

	expect(variant.requestBodyVariantOf).toBe(original)
	expect(variant.httpMethod).toEqual(original.httpMethod)
	expect(variant.path).toEqual(original.path)
	expect(variant.responses).toBe(original.responses)
	expect(variant.consumes!.map(mediaType => mediaType.mediaType)).toEqual(['multipart/form-data'])

	const requestBody = variant.requestBody!
	expect(requestBody.contents).toEqual([multipartContent])
	expect(requestBody.defaultContent).toBe(multipartContent)
	expect(requestBody.consumes).toEqual([multipartContent.mediaType])
	expect(requestBody.schema).toBe(multipartContent.schema)
	expect(requestBody.nativeType).toBe(multipartContent.nativeType)
	expect(requestBody.required).toEqual(multipartContent.required)
	expect(requestBody.examples).toBe(multipartContent.examples)
})

test('the original operation does not change', async() => {
	const withoutVariants = await createTestDocument(SPEC)
	const withVariants = await createTestDocument(SPEC, {
		requestBodyContentStrategy: CodegenRequestBodyContentStrategy.OPERATION_PER_CONTENT,
	})

	const before = findOperation(withoutVariants, 'updateProfile')
	const after = findOperation(withVariants, 'updateProfile')
	expect(after.requestBodyVariantOf).toBeNull()
	expect(after.consumes!.map(mediaType => mediaType.mediaType)).toEqual(['application/json', 'multipart/form-data'])
	expect(after.requestBody!.contents.map(content => content.mediaType.mediaType)).toEqual(['application/json', 'multipart/form-data'])
	expect(after.requestBody!.defaultContent.mediaType.mediaType).toEqual('application/json')
	expect(after.requestBody!.nativeType!.nativeType).toEqual(before.requestBody!.nativeType!.nativeType)
})

test('variants for form and text contents, but not for a wildcard content', async() => {
	const result = await createTestDocument(SPEC, {
		requestBodyContentStrategy: CodegenRequestBodyContentStrategy.OPERATION_PER_CONTENT,
	})

	expect(operationNames(result, 'things api')).toEqual(['createThing', 'createThingForm', 'createThingText', 'patchThing', 'replaceThing'])

	const form = findOperation(result, 'createThingForm')
	expect(form.requestBody!.defaultContent.mediaType.mediaType).toEqual('application/x-www-form-urlencoded')
	expect(form.requestBody!.nativeType!.nativeType).toEqual('ThingForm')

	const text = findOperation(result, 'createThingText')
	expect(text.requestBody!.defaultContent.mediaType.mediaType).toEqual('text/plain')
	expect(text.requestBody!.nativeType!.nativeType).toEqual('string')
	expect(text.requestBody!.examples).not.toBeNull()
	expect(text.hasRequestBodyExamples).toBe(true)
	expect(form.hasRequestBodyExamples).toBe(false)
})

test('no variant for a content with the same native type', async() => {
	const result = await createTestDocument(SPEC, {
		requestBodyContentStrategy: CodegenRequestBodyContentStrategy.OPERATION_PER_CONTENT,
	})

	const replace = findOperation(result, 'replaceThing')
	expect(replace.requestBody!.contents.map(content => content.mediaType.mediaType)).toEqual(['application/json', 'application/xml'])
	expect(operationNames(result, 'things api')).not.toContain('replaceThingApplicationXml')
})

test('default variant names', () => {
	const op = { name: 'updateProfile' } as CodegenOperation
	function variantName(mimeType: string): string {
		const content = { mediaType: { mediaType: mimeType, mimeType, encoding: null, wildcard: false } } as CodegenContent
		return defaultRequestBodyVariantName(op, content, camelCase)
	}

	expect(variantName('multipart/form-data')).toEqual('updateProfileMultipart')
	expect(variantName('application/x-www-form-urlencoded')).toEqual('updateProfileForm')
	expect(variantName('application/json')).toEqual('updateProfileJson')
	expect(variantName('application/vnd.api+json')).toEqual('updateProfileJson')
	expect(variantName('text/plain')).toEqual('updateProfileText')
	expect(variantName('application/octet-stream')).toEqual('updateProfileBinary')
	expect(variantName('application/xml')).toEqual('updateProfileApplicationXml')
})
