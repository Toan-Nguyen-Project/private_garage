<template>
    <div class="brand-mark" :style="{ width: `${size}px`, height: `${size}px`, fontSize: `${size * 0.5}px` }">
        <ToolFilled />
    </div>
</template>

<script setup lang="ts">
import { ToolFilled } from "@ant-design/icons-vue";

withDefaults(defineProps<{ size?: number }>(), { size: 36 });
</script>

<style scoped>
.brand-mark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    border-radius: 10px;
    color: #f4f1d0;
    background: linear-gradient(145deg, #6f8a3c 0%, #4a5d27 100%);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 2px 6px rgba(0, 0, 0, 0.25);
}
</style>
