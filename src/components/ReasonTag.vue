<template>
    <a-tag :color="entry?.color || 'default'" class="reason-tag">
        {{ entry?.text || reason || "—" }}
    </a-tag>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { reasonMap } from "../constant/enum.js";

const props = withDefaults(defineProps<{ reason?: string | null }>(), { reason: "" });

const reasons: Partial<Record<string, { text: string; color: string }>> = reasonMap;
const entry = computed(() => (props.reason ? reasons[props.reason] : undefined));
</script>

<style scoped>
.reason-tag {
    margin-inline-end: 0;
}
</style>
