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

<script setup>
import { ref } from "vue";
import { message } from "ant-design-vue";
import { FilePdfOutlined, PrinterOutlined } from "@ant-design/icons-vue";

const props = defineProps({
    repairId: { type: [Number, String], required: true },
});

const printing = ref(false);
const exporting = ref(false);

async function print() {
    printing.value = true;

    try {
        const res = await window.api.repair.print(Number(props.repairId));

        if (!res.ok) return message.error(res.error);
        if (res.data.printed) message.success("Đã gửi phiếu tới máy in");
    } finally {
        printing.value = false;
    }
}

async function exportPdf() {
    exporting.value = true;

    try {
        const res = await window.api.repair.exportPdf(Number(props.repairId));

        if (!res.ok) return message.error(res.error);
        if (!res.data.canceled) message.success(`Đã lưu phiếu: ${res.data.path}`);
    } finally {
        exporting.value = false;
    }
}
</script>
