export default defineNuxtConfig({
  modules: ["@element-plus/nuxt", "nuxt-file-storage"],
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  nitro: {
    storage: {
      uploads: {
        driver: "fs",
        base: process.env.mount, // 文件将保存到 public/uploads，可直接通过 URL 访问
      },
    },
  },
  vite: {
    optimizeDeps: {
      include: [
        "element-plus/es",
        // 使用 glob 模式匹配所有组件样式，避免路径遗漏或错误
        "element-plus/es/components/**/style/css",
      ],
    },
  },
  fileStorage: {
    mount: process.env.mount,
  },
});
