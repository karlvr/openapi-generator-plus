import type { CodegenLogLevel } from '@openapi-generator-plus/types'
import c from 'ansi-colors'

/*
 * Use the values of CodegenLogLevel, not the enum. An import of the enum stays in the compiled JavaScript,
 * so the CLI would need @openapi-generator-plus/types at runtime. Each generator brings the version of core
 * and types that it needs, so the values are part of the API between them, and they do not change.
 */
const INFO: CodegenLogLevel.INFO = 0
const WARN: CodegenLogLevel.WARN = 1

export function log(level: CodegenLogLevel, message: string): void {
	switch (level) {
		case INFO:
			console.log(c.bold.blue('[INFO]'), message)
			return
		case WARN:
			console.warn(c.bold.yellow('[WARN]'), message)
			return
	}

	console.log(`[${level}]`, message)
}
