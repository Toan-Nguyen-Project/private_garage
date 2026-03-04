<template>
    <router-view />
</template>

<script setup>
console.log('👋 This message is being logged by "App.vue", included via Vite');
</script>

<style>
.top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
}

.title {
    font-size: 22px;
    font-weight: 600;
}

.subtitle {
    color: #888;
    margin-top: 4px;
}

.mb-16 {
    margin-bottom: 16px;
}

.action-wrapper {
    display: flex;
    gap: 8px;
}

.actions {
    display: flex;
    gap: 10px;
}
</style>