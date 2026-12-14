<template>
    <a-button :loading="exporting" @click="exportPdf">
        <template #icon>
            <FilePdfOutlined />
        </template>
        Lưu PDF
    </a-button>
    <a-button :loading="printing" @click="print">
        <template #icon>
            <PrinterOutlined />
        </template>
        In phiếu
    </a-button>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { message } from "ant-design-vue";
import { FilePdfOutlined, PrinterOutlined } from "@ant-design/icons-vue";

const props = defineProps<{ repairId: number }>();

const printing = ref(false);
const exporting = ref(false);

async function print() {
    printing.value = true;

    try {
        const res = await window.api.repair.print(props.repairId);

        if (!res.ok) return message.error(res.error);
        if ("printed" in res.data) message.success("Đã gửi phiếu tới máy in");
    } finally {
        printing.value = false;
    }
}

async function exportPdf() {
    exporting.value = true;

    try {
        const res = await window.api.repair.exportPdf(props.repairId);

        if (!res.ok) return message.error(res.error);
        if ("path" in res.data) message.success(`Đã lưu phiếu: ${res.data.path}`);
    } finally {
        exporting.value = false;
    }
}
</script>
