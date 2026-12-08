import { extname } from "path";
import dayjs from "dayjs";
import type { ServerFile } from "nuxt-file-storage";

export default defineEventHandler(async (event) => {
  // const files = await readMultipartFormData(event)
  const { files } = await readBody<{ files: ServerFile[] }>(event);

  if (!files || files.length === 0) {
    throw createError({ statusCode: 400, statusMessage: "没有收到文件" });
  }

  // 获取配置好的存储桶
  const storage = useStorage("uploads");
  const savedPaths: string[] = [];
  // 遍历上传的文件并保存到存储桶中
  for (const file of files) {
    // 获取文件扩展名并生成唯一文件名
    // const ext = extname(file.filename || '')
    // const uniqueName = `${Date.now()}-${file.filename || `file.${ext}`}`
    const dateFolder = `/${dayjs().format("YYYY-MM-DD")}`;
    // 写入二进制数据
    // await storage.setItemRaw
    const path = await storeFileLocally(file, file.name, dateFolder);
    savedPaths.push(path);
  }

  return {
    message: "File uploaded successfully",
    filename: savedPaths,
    success: true,
  };
});
