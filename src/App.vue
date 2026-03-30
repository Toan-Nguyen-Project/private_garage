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
    color: #4B5320;
    text-transform: uppercase;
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

.ant-btn-primary {
    background-color: #343c0a !important;
    border-color: #4B5320 !important;
}

.ant-btn-primary:hover,
.ant-btn-primary:focus {
    background-color: #3f451a !important;
    border-color: #3f451a !important;
}

.ant-btn-primary:active {
    background-color: #2f3413 !important;
    border-color: #2f3413 !important;
}

.ant-table-thead>tr>th {
    text-transform: uppercase;
}
</style>