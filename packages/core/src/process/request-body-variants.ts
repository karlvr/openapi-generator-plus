import { CodegenContent, CodegenMediaType, CodegenOperation, CodegenOperationGroups, CodegenRequestBody, CodegenRequestBodyContentStrategy } from '@openapi-generator-plus/types'
import * as idx from '@openapi-generator-plus/indexed-type'
import { InternalCodegenState } from '../types'
import { requestBodyHasExamples } from './operations'

/**
 * Add a request body variant operation for each further content of each operation's request body,
 * when the generator uses `CodegenRequestBodyContentStrategy.OPERATION_PER_CONTENT`.
 *
 * Use this after the names of the operations from the API spec are unique within their groups. A variant never
 * changes the name of another operation. When its name is already in use in its group, the variant's name gets a number.
 * Each variant goes directly after the operation it is a variant of.
 */
export function addRequestBodyVariants(groups: CodegenOperationGroups, state: InternalCodegenState): void {
	if (state.generator.requestBodyContentStrategy() !== CodegenRequestBodyContentStrategy.OPERATION_PER_CONTENT) {
		return
	}

	for (const group of idx.values(groups)) {
		const usedNames = new Set(group.operations.map(op => op.name.toLowerCase()))
		const operations: CodegenOperation[] = []

		for (const op of group.operations) {
			operations.push(op)

			for (const content of requestBodyVariantContents(op)) {
				const name = toUniqueVariantName(state.generator.toRequestBodyVariantName(op, content), usedNames)
				usedNames.add(name.toLowerCase())
				operations.push(toRequestBodyVariant(op, content, name))
			}
		}

		group.operations = operations
	}
}

/**
 * Returns the contents of the operation's request body that need a request body variant operation.
 */
function requestBodyVariantContents(op: CodegenOperation): CodegenContent[] {
	const requestBody = op.requestBody
	if (!requestBody || requestBody.contents.length < 2) {
		return []
	}

	/* Compare the native type strings, as they are the types in the generated signatures */
	const defaultNativeType = requestBody.defaultContent.nativeType?.nativeType
	return requestBody.contents.filter(content =>
		content !== requestBody.defaultContent
		&& !!content.schema
		&& !!content.nativeType
		&& !content.mediaType.wildcard
		&& content.nativeType.nativeType !== defaultNativeType,
	)
}

function toUniqueVariantName(name: string, usedNames: Set<string>): string {
	let result = name
	let iteration = 1
	while (usedNames.has(result.toLowerCase())) {
		iteration++
		result = `${name}${iteration}`
	}
	return result
}

function toRequestBodyVariant(op: CodegenOperation, content: CodegenContent, name: string): CodegenOperation {
	const requestBody: CodegenRequestBody = {
		...op.requestBody!,
		required: content.required,
		schema: content.schema,
		nativeType: content.nativeType,
		examples: content.examples,
		contents: [content],
		defaultContent: content,
		consumes: [content.mediaType],
	}

	return {
		...op,
		name,
		uniqueName: name,
		consumes: [content.mediaType],
		requestBody,
		requestBodyVariantOf: op,
		hasRequestBodyExamples: requestBodyHasExamples(requestBody),
	}
}

/**
 * Returns the default name of a request body variant operation: the operation's name with a suffix for the content's media type.
 * @param toIdentifier converts a name to the generator's identifier style
 */
export function defaultRequestBodyVariantName(operation: CodegenOperation, content: CodegenContent, toIdentifier: (name: string) => string): string {
	return toIdentifier(`${operation.name}_${mediaTypeSuffix(content.mediaType)}`)
}

function mediaTypeSuffix(mediaType: CodegenMediaType): string {
	const mimeType = mediaType.mimeType.toLowerCase()
	if (mimeType === 'multipart/form-data') {
		return 'multipart'
	} else if (mimeType === 'application/x-www-form-urlencoded') {
		return 'form'
	} else if (mimeType === 'application/json' || mimeType.endsWith('+json')) {
		return 'json'
	} else if (mimeType === 'text/plain') {
		return 'text'
	} else if (mimeType === 'application/octet-stream') {
		return 'binary'
	} else {
		return mimeType.replace(/[^a-z0-9]+/g, '_')
	}
}
