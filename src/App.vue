<template>
    <router-view />
</template>

<script setup>
</script>

<style>
.top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
}

.title {
    font-size: 24px;
    font-weight: 700;
    margin-bottom: 4px;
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