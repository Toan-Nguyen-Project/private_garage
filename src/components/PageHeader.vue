<template>
    <div class="page-header">
        <div class="page-header__main">
            <a-tooltip v-if="back" title="Quay lại">
                <a-button class="page-header__back" type="text" shape="circle" @click="goBack">
                    <template #icon>
                        <ArrowLeftOutlined />
                    </template>
                </a-button>
            </a-tooltip>

            <div>
                <div class="page-header__title-row">
                    <h1 class="page-header__title">{{ title }}</h1>
                    <slot name="tags" />
                </div>
                <p v-if="subtitle || $slots.subtitle" class="page-header__subtitle">
                    <slot name="subtitle">{{ subtitle }}</slot>
                </p>
            </div>
        </div>

        <div v-if="$slots.extra" class="page-header__extra">
            <slot name="extra" />
        </div>
    </div>
</template>

<script setup>
import { useRouter } from "vue-router";
import { ArrowLeftOutlined } from "@ant-design/icons-vue";

const props = defineProps({
    title: { type: String, required: true },
    subtitle: { type: String, default: "" },
    back: { type: String, default: "" },
});

const router = useRouter();

const goBack = () => {
    if (window.history.state?.back) router.back();
    else router.push(props.back);
};
</script>
