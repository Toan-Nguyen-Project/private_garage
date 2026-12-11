<template>
    <a-tag :color="reasonMap[reason]?.color || 'default'" class="reason-tag">
        {{ reasonMap[reason]?.text || reason || "—" }}
    </a-tag>
</template>

<script setup>
import { reasonMap } from "../constant/enum";

defineProps({
    reason: { type: String, default: "" },
});
</script>

<style scoped>
.reason-tag {
    margin-inline-end: 0;
}
</style>
