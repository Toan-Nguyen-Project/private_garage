<template>
    <a-tag :color="REPAIR_STATUS_COLORS[status] || 'default'" :bordered="false" class="status-tag">
        {{ REPAIR_STATUS_LABELS[status] || status || "—" }}
    </a-tag>
</template>

<script setup>
import { REPAIR_STATUS_COLORS, REPAIR_STATUS_LABELS } from "../constant/enum";

defineProps({
    status: { type: String, default: "" },
});
</script>

<style scoped>
.status-tag {
    font-weight: 500;
    margin-inline-end: 0;
}
</style>
