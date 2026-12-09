import { CodegenDocument, CodegenOperation } from '@openapi-generator-plus/types'
import { createTestDocument } from './common'

function findOperation(doc: CodegenDocument, name: string): CodegenOperation {
	for (const group of doc.groups) {
		const op = group.operations.find(op => op.name === name)
		if (op) {
			return op
		}
	}
	throw new Error(`Operation not found: ${name}`)
}

test('operation example flags are true when there are examples', async() => {
	const result = await createTestDocument('examples/operation-examples.yml')
	const op = findOperation(result, 'withExamples')

	expect(op.hasParamExamples).toBe(true)
	expect(op.hasQueryParamExamples).toBe(true)
	expect(op.hasPathParamExamples).toBe(false)
	expect(op.hasRequestBodyExamples).toBe(true)
	expect(op.hasResponseExamples).toBe(true)
})

test('operation example flags are false when there are no examples', async() => {
	const result = await createTestDocument('examples/operation-examples.yml')
	const op = findOperation(result, 'withoutExamples')

	expect(op.hasParamExamples).toBe(false)
	expect(op.hasQueryParamExamples).toBe(false)
	expect(op.hasRequestBodyExamples).toBe(false)
	expect(op.hasResponseExamples).toBe(false)
})
