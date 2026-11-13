import { readdir, stat } from 'node:fs/promises'
import { join, resolve } from 'node:path'

export default defineEventHandler(async (event) => {
	const query = getQuery(event)
	
	// 要读取的目录，默认 public 目录
	// 注意：生产环境要注意路径安全，避免任意目录读取
	const targetDir = query.path
		? resolve(process.cwd(), query.path as string)
		: resolve(process.cwd(), 'public')
	
	// 防止路径穿越，限制在项目根目录内
	const root = process.cwd()
	if (!targetDir.startsWith(root)) {
		throw createError({ statusCode: 403, statusMessage: '禁止访问该路径' })
	}
	
	try {
		const entries = await readdir(targetDir, { withFileTypes: true })
		
		const result = await Promise.all(
			entries.map(async (entry) => {
				const fullPath = join(targetDir, entry.name)
				const info = await stat(fullPath)
				
				return {
					name: entry.name,
					path: fullPath.replace(root, '').replace(/\\/g, '/'),
					isDirectory: entry.isDirectory(),
					isFile: entry.isFile(),
					size: info.size,
					mtime: info.mtime,
				}
			})
		)
		
		return {
			// dir: targetDir,
			count: result.length,
			items: result,
			success: true
		}
	} catch (err: any) {
		throw createError({
			statusCode: 500,
			statusMessage: `读取目录失败: ${err.message}`,
		})
	}
})