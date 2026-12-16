import { readdir } from 'node:fs/promises'
import path from 'node:path'

export default defineEventHandler(async (event) => {
	const OLD_ROOT = 'C:\\Users\\46373\\Pictures'
	const NEW_ROOT = '/img/'
	const entries = await scanOnlyImages(OLD_ROOT)

	// 替换路径前缀
	const replaced = entries.map((p) => {
		const rel = path.relative(OLD_ROOT, p.path)
		return {
			...p,
			path: path.join(NEW_ROOT, rel).replace(/\\/g, '/'),
			items:
				p.items?.map((item: any) => {
					item.path = path.join(NEW_ROOT, path.relative(OLD_ROOT, item.path)).replace(/\\/g, '/')
					return {
						...item
					}
				}) || []
		}
	})

	return {
		data: replaced,
		success: true
	}
})

const imageExits = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.svg', '.ico']
async function scanOnlyImages(dirPath: any) {
	const entries = await readdir(dirPath, { withFileTypes: true })
	const images = []
	const folders = []

	for (const entry of entries) {
		const fullPath = path.join(dirPath, entry.name)

		if (entry.isFile() && imageExits.includes(path.extname(entry.name).toLowerCase())) {
			images.push({ name: entry.name, path: fullPath, directory: false })
		} else if (entry.isDirectory()) {
			const sub: any = await scanOnlyImages(fullPath)
			if (sub.length > 0) {
				folders.push({
					name: entry.name,
					path: fullPath,
					directory: true,
					items: sub
				})
			}
		}
	}

	return [...images, ...folders]
}
