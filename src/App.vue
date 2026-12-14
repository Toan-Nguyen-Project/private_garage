<template>
    <a-config-provider :theme="appTheme" :locale="viVN">
        <router-view :key="$route.fullPath" />
    </a-config-provider>
</template>

<script setup lang="ts">
import dayjs from "dayjs";
import "dayjs/locale/vi";
import viVN from "ant-design-vue/es/locale/vi_VN";
import { appTheme } from "./theme.ts";

dayjs.locale("vi");
</script>
