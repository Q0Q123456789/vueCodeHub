<template>
  <div>
    <el-upload
      class="upload-demo"
      drag
      action="/api/fileUpload"
      multiple
      :show-file-list="false"
      :on-success="onSuccess"
      :on-progress="onProgress"
      :on-change="onChange"
    >
      <el-icon class="el-icon-upload"><upload-filled /></el-icon>
      <div class="el-upload__text">拖拽或者<em>点击上传</em></div>
    </el-upload>
    <input
      class="el-upload"
      ref="fileInputRef"
      type="file"
      multiple
      @input="handleFileInput"
    />
    <el-button @click="upload">上传</el-button>
    <el-progress :percentage="percentage" status="success" />

    <el-tree
      style="max-width: 600px"
      :data="result"
      :props="defaultProps"
      @node-click="handleNodeClick"
    >
      <template #default="{ node, data }">
        <span class="custom-tree-node">
          <!-- 根据数据中的类型或是否有子节点显示不同图标 -->
          <el-icon v-if="data.type === 'directory'" class="node-icon">
            <Folder v-if="!node.expanded" />
            <FolderOpened v-else />
          </el-icon>
          <el-icon v-else class="node-icon">
            <Document />
          </el-icon>
          <span>{{ node.label }}</span>
        </span>
      </template>
    </el-tree>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from "element-plus";
import {
  UploadFilled,
  Folder,
  Document,
  FolderOpened,
} from "@element-plus/icons-vue";

interface Tree {
  name: string;
  children?: Tree[];
}

const percentage = ref(0);
const defaultProps = {
  children: "children",
  label: "name",
};

const fileInputRef = ref<HTMLInputElement | null>(null);
const { handleFileInput, files, clearFiles } = useFileStorage({
  clearOldFiles: false,
});

async function upload() {
  await $fetch("/api/fileUpload", {
    method: "POST",
    body: { files: files.value },
  });
  // 上传成功后清空已添加的文件，避免重复提交
  clearFiles(fileInputRef);
}

const onChange = (file: any, fileList: any) => {};

// 上传成功回调
const onSuccess = (response: any, file: any, fileList: any) => {
  if (response && response.success) {
    ElMessage({
      message: response.message || "File uploaded successfully!",
      type: "success",
    });
    percentage.value = 0; // Reset progress after successful upload
  } else {
    ElMessage({
      message: response.message || "File upload failed. Please try again.",
      type: "error",
    });
  }
};

// 上传进度回调
const onProgress = (event: any, file: any, fileList: any) => {
  percentage.value = Number(event.percent.toFixed(2));
};

// 获取树形目录数据
const result = ref<Tree[]>([]);
const { data } = await useFetch("/api/directoryTree", {
  query: { path: "public" },
});
result.value = data.value?.data || [];

// 点击tree
const handleNodeClick = (data: any) => {
  console.log("🚀 ~ handleNodeClick ~ data:", data);
};
</script>
<style lang="less" scoped>
.node-icon {
  margin-right: 5px;
}
</style>
