<template>
    <a-tag :color="(status && colors[status]) || 'default'" :bordered="false" class="status-tag">
        {{ (status && labels[status]) || status || "—" }}
    </a-tag>
</template>

<script setup lang="ts">
import { REPAIR_STATUS_COLORS, REPAIR_STATUS_LABELS } from "../constant/enum.js";

withDefaults(defineProps<{ status?: string | null }>(), { status: "" });

const colors: Partial<Record<string, string>> = REPAIR_STATUS_COLORS;
const labels: Partial<Record<string, string>> = REPAIR_STATUS_LABELS;
</script>

<style scoped>
.status-tag {
    font-weight: 500;
    margin-inline-end: 0;
}
</style>
