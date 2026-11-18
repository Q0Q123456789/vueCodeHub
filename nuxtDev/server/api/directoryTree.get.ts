// server/api/tree.get.ts
import { readdir } from 'node:fs/promises'
import { join, resolve } from 'node:path'

interface TreeNode {
	name: string
	path: string
	type: 'file' | 'directory'
	children?: TreeNode[]
}

async function buildTree(dir: string, root: string): Promise<TreeNode[]> {
	const entries = await readdir(dir, { withFileTypes: true })
	const nodes: TreeNode[] = []

	for (const entry of entries) {
		// 忽略隐藏文件和 node_modules
		if (entry.name.startsWith('.') || entry.name === 'node_modules') continue

		const fullPath = join(dir, entry.name)

		if (entry.isDirectory()) {
			nodes.push({
				name: entry.name,
				path: fullPath
					.replace(root, '')
					.replace(/\\/g, '/')
					.replace(/^\/?public/, ''),
				type: 'directory',
				children: await buildTree(fullPath, root)
			})
		} else {
			nodes.push({
				name: entry.name,
				path: fullPath
					.replace(root, '')
					.replace(/\\/g, '/')
					.replace(/^\/?public/, ''),
				type: 'file'
			})
		}
	}

	// 目录在前，文件在后
	return nodes.sort((a, b) => {
		if (a.type !== b.type) return a.type === 'directory' ? -1 : 1
		return a.name.localeCompare(b.name)
	})
}

export default defineEventHandler(async (event) => {
	const query = getQuery(event)
	const root = process.cwd()
	const targetDir = query.path ? resolve(root, query.path as string) : resolve(root, 'public')

	if (!targetDir.startsWith(root)) {
		throw createError({ statusCode: 403, statusMessage: '禁止访问该路径' })
	}

	return {
		success: true,
		data: await buildTree(targetDir, root)
	}
})
