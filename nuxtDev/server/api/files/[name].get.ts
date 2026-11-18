// server/api/file.get.ts
import { readFile } from 'node:fs/promises'
import { join , resolve, extname} from 'node:path'
import { createReadStream, statSync } from 'node:fs'
import { createError } from 'h3'
import mime from 'mime-types'

export default defineEventHandler(async (event) => {
	const name = getRouterParam(event, 'name')
	const base = resolve(process.cwd(), './public/uploads')
	const target = resolve(base, String(name))
	// 安全校验：防止目录穿越
	if (!target.startsWith(base)) {
		throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
	}
	const stat = statSync(target, { throwIfNoEntry: false })
	if (!stat) throw createError({ statusCode: 404 })
	
	// 核心：根据文件路径或后缀获取 MIME 类型
	// mime.lookup 接受文件路径、文件名或纯后缀
	const contentType = mime.lookup(target) || 'application/octet-stream'
	
	setHeader(event, 'Content-Type', contentType)
	setHeader(event, 'Content-Length', stat.size)
	// 下载用 attachment，预览用 inline
	setHeader(event, 'Content-Disposition', `inline; filename="${encodeURIComponent(String(name))}"`)
	
	return sendStream(event, createReadStream(target))
})