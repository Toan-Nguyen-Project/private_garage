<template>
    <AdminLayout>
        <PageHeader title="Bàn giao xe xuất xưởng" :back="`/repairs/${route.params.id}`">
            <template v-if="repair" #tags>
                <StatusTag :status="repair.status" />
            </template>
            <template v-if="repair" #subtitle>
                Phiếu #{{ repair.id }} · <span class="plate">{{ repair.licensePlate }}</span>
            </template>
        </PageHeader>

        <a-alert v-if="repair && repair.status !== 'completed'" class="mb-16" type="warning" show-icon
            message="Phiếu này chưa ở trạng thái &quot;Hoàn thành&quot;"
            description="Hãy kiểm tra lại trước khi bàn giao xe cho đơn vị." />

        <a-row :gutter="[16, 16]">
            <a-col :xs="24" :xl="8">
                <a-card title="Thông tin xe" :loading="!repair">
                    <a-descriptions v-if="repair" :column="1" size="small" :colon="false" class="info-list">
                        <a-descriptions-item label="Biển số">
                            <span class="plate">{{ repair.licensePlate }}</span>
                        </a-descriptions-item>
                        <a-descriptions-item label="Loại xe">{{ repair.vehicleType || "—" }}</a-descriptions-item>
                        <a-descriptions-item label="Đơn vị">{{ repair.unitName || "—" }}</a-descriptions-item>
                        <a-descriptions-item label="Lý do">
                            <ReasonTag :reason="repair.repairReason" />
                        </a-descriptions-item>
                        <a-descriptions-item label="Vào xưởng">{{ formatDate(repair.startTime) }}</a-descriptions-item>
                        <a-descriptions-item label="Thời gian ở xưởng">{{ stayDuration }}</a-descriptions-item>
                        <a-descriptions-item label="Phụ trách">{{ leaderName }}</a-descriptions-item>
                        <a-descriptions-item label="Vật tư đã dùng">{{ repair.materials.length }} loại</a-descriptions-item>
                    </a-descriptions>
                </a-card>
            </a-col>

            <a-col :xs="24" :xl="16">
                <a-card title="Nội dung bàn giao">
                    <a-form ref="formRef" layout="vertical" :model="form">
                        <a-row :gutter="20">
                            <a-col :span="12">
                                <a-form-item label="Thời gian ra" name="exitTime"
                                    :rules="[{ required: true, message: 'Vui lòng chọn thời gian ra' }]">
                                    <a-date-picker v-model:value="form.exitTime" show-time format="DD/MM/YYYY HH:mm"
                                        placeholder="Chọn ngày giờ ra" style="width: 100%" />
                                </a-form-item>
                            </a-col>
                            <a-col :span="12">
                                <a-form-item label="Người chỉ huy giao xe" name="handoverPerson"
                                    :rules="[{ required: true, whitespace: true, message: 'Vui lòng nhập người giao xe' }]">
                                    <a-input v-model:value="form.handoverPerson" placeholder="Họ tên người giao" />
                                </a-form-item>
                            </a-col>
                            <a-col :span="24">
                                <a-form-item label="Người nhận xe (thuộc đơn vị)" name="receiverPerson"
                                    :rules="[{ required: true, whitespace: true, message: 'Vui lòng nhập người nhận xe' }]">
                                    <a-input v-model:value="form.receiverPerson" placeholder="Họ tên người nhận xe" />
                                </a-form-item>
                            </a-col>
                        </a-row>

                        <a-form-item label="Tình trạng khi bàn giao" name="finalCondition">
                            <a-textarea v-model:value="form.finalCondition" :rows="4"
                                placeholder="Tình trạng xe, các hạng mục đã hoàn thành..." />
                        </a-form-item>

                        <a-form-item label="Ghi chú" name="notes">
                            <a-textarea v-model:value="form.notes" :rows="2" placeholder="Các lưu ý khác nếu có" />
                        </a-form-item>

                        <div class="form-actions">
                            <a-button @click="router.push(`/repairs/${route.params.id}`)">Hủy</a-button>
                            <a-button type="primary" :loading="loading" :disabled="!repair" @click="confirmSave">
                                <template #icon>
                                    <ExportOutlined />
                                </template>
                                Xác nhận bàn giao
                            </a-button>
                        </div>
                    </a-form>
                </a-card>
            </a-col>
        </a-row>
    </AdminLayout>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, reactive } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Modal, message, type FormInstance } from "ant-design-vue";
import { ExportOutlined } from "@ant-design/icons-vue";
import dayjs, { type Dayjs } from "dayjs";
import AdminLayout from "../../layouts/AdminLayout.vue";
import PageHeader from "../../components/PageHeader.vue";
import StatusTag from "../../components/StatusTag.vue";
import ReasonTag from "../../components/ReasonTag.vue";
import { formatDate } from "../../helpers/format.js";
import { errorMessage } from "../../helpers/error.ts";
import type { ChannelResult } from "../../shared/ipcContract.ts";

const route = useRoute();
const router = useRouter();
const repairId = Number(route.params.id);
const formRef = ref<FormInstance>();
const loading = ref(false);
const repair = ref<ChannelResult<"repair:get"> | null>(null);

const form = reactive<{
    exitTime?: Dayjs;
    handoverPerson: string;
    receiverPerson: string;
    finalCondition: string;
    notes: string;
}>({
    exitTime: dayjs(),
    handoverPerson: "",
    receiverPerson: "",
    finalCondition: "",
    notes: "",
});

const leaderName = computed(
    () => repair.value?.teamMembers.find((m) => m.isLeader)?.name || "Chưa phân công",
);

const stayDuration = computed(() => {
    if (!repair.value?.startTime) return "—";

    const end = form.exitTime || dayjs();
    const hours = Math.max(0, end.diff(dayjs(repair.value.startTime), "hour"));
    const days = Math.floor(hours / 24);
    const rest = hours % 24;

    if (days === 0) return `${rest} giờ`;
    return rest ? `${days} ngày ${rest} giờ` : `${days} ngày`;
});

async function loadRepairInfo() {
    const res = await window.api.repair.get(repairId);

    if (!res.ok) {
        message.error(res.error);
        return;
    }

    repair.value = res.data;
    form.finalCondition = res.data.finalCondition || "";
}

async function confirmSave() {
    try {
        await formRef.value?.validate();
    } catch {
        return;
    }

    Modal.confirm({
        title: `Xác nhận bàn giao xe ${repair.value?.licensePlate}?`,
        content: "Sau khi bàn giao, phiếu sẽ chuyển sang lịch sử và xe không còn trong xưởng.",
        okText: "Bàn giao",
        cancelText: "Hủy",
        onOk: save,
    });
}

async function save() {
    loading.value = true;

    try {
        const res = await window.api.repair.updateHandover(repairId, {
            ...form,
            exitTime: form.exitTime?.valueOf(),
        });

        if (!res.ok) throw new Error(res.error);

        message.success("Đã bàn giao xe");
        router.push("/histories");
    } catch (err) {
        message.error(errorMessage(err, "Không thể lưu thông tin bàn giao"));
    } finally {
        loading.value = false;
    }
}

onMounted(loadRepairInfo);
</script>

<style scoped>
.mb-16 {
    margin-bottom: 16px;
}

.info-list :deep(.ant-descriptions-item-label) {
    width: 130px;
    color: var(--text-secondary);
}
</style>
