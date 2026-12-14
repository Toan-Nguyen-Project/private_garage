<template>
    <AdminLayout>
        <a-skeleton v-if="loading" active :paragraph="{ rows: 12 }" />

        <a-result v-else-if="!repair" status="404" title="Không tìm thấy hồ sơ"
            sub-title="Hồ sơ có thể đã bị xóa hoặc đường dẫn không đúng.">
            <template #extra>
                <a-button type="primary" @click="router.push('/histories')">Về lịch sử bàn giao</a-button>
            </template>
        </a-result>

        <template v-else>
            <PageHeader :title="`Hồ sơ sửa chữa #${repair.id}`" back="/histories">
                <template #tags>
                    <StatusTag :status="repair.status" />
                </template>
                <template #subtitle>
                    <span class="plate">{{ repair.licensePlate }}</span>
                    <span class="header-meta">{{ repair.vehicleType || "—" }} · {{ repair.unitName || "—" }}</span>
                </template>
                <template #extra>
                    <PrintButtons :repair-id="repair.id" />
                </template>
            </PageHeader>

            <div class="section-stack">
                <a-row :gutter="[16, 16]">
                    <a-col :xs="24" :lg="12">
                        <a-card title="Tiếp nhận" class="full-height">
                            <a-descriptions :column="1" size="small" :colon="false" class="info-list">
                                <a-descriptions-item label="Thời gian vào">{{ formatDate(repair.startTime) }}</a-descriptions-item>
                                <a-descriptions-item label="Lý do">
                                    <ReasonTag :reason="repair.repairReason" />
                                </a-descriptions-item>
                                <a-descriptions-item label="Người giao xe">{{ repair.senderPerson || "—" }}</a-descriptions-item>
                                <a-descriptions-item label="Người nhận xe">{{ repair.receivedBy || "—" }}</a-descriptions-item>
                                <a-descriptions-item label="Tình trạng vào">
                                    <span class="pre-wrap">{{ repair.initialCondition || "—" }}</span>
                                </a-descriptions-item>
                            </a-descriptions>
                        </a-card>
                    </a-col>

                    <a-col :xs="24" :lg="12">
                        <a-card title="Xuất xưởng" class="full-height">
                            <a-descriptions v-if="repair.status === 'returned'" :column="1" size="small" :colon="false"
                                class="info-list">
                                <a-descriptions-item label="Thời gian ra">{{ formatDate(repair.exitTime) }}</a-descriptions-item>
                                <a-descriptions-item label="Người giao xe">{{ repair.handoverPerson || "—" }}</a-descriptions-item>
                                <a-descriptions-item label="Người nhận xe">{{ repair.receiverPerson || "—" }}</a-descriptions-item>
                                <a-descriptions-item label="Tình trạng ra">
                                    <span class="pre-wrap">{{ repair.finalCondition || "—" }}</span>
                                </a-descriptions-item>
                                <a-descriptions-item label="Ghi chú">
                                    <span class="pre-wrap">{{ repair.notes || "—" }}</span>
                                </a-descriptions-item>
                            </a-descriptions>
                            <a-empty v-else :image="Empty.PRESENTED_IMAGE_SIMPLE" description="Xe chưa bàn giao xuất xưởng" />
                        </a-card>
                    </a-col>
                </a-row>

                <a-card title="Tổ thợ thực hiện">
                    <a-table :columns="teamColumns" :data-source="repair.teamMembers" :pagination="false" rowKey="id"
                        size="middle" :locale="{ emptyText: 'Không có thợ được phân công' }">
                        <template #bodyCell="{ column, record }">
                            <template v-if="column.key === 'isLeader'">
                                <a-tag v-if="record.isLeader" color="green" :bordered="false">
                                    <StarFilled /> Phụ trách
                                </a-tag>
                                <span v-else class="muted">Thành viên</span>
                            </template>
                        </template>
                    </a-table>
                </a-card>

                <a-card title="Vật tư, phụ tùng đã dùng">
                    <a-table :columns="materialColumns" :data-source="repair.materials" :pagination="false"
                        rowKey="id" size="middle" :locale="{ emptyText: 'Không ghi nhận vật tư' }" />
                </a-card>
            </div>
        </template>
    </AdminLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Empty } from "ant-design-vue";
import { StarFilled } from "@ant-design/icons-vue";
import AdminLayout from "../../layouts/AdminLayout.vue";
import PageHeader from "../../components/PageHeader.vue";
import PrintButtons from "../../components/PrintButtons.vue";
import StatusTag from "../../components/StatusTag.vue";
import ReasonTag from "../../components/ReasonTag.vue";
import { formatDate } from "../../helpers/format.js";
import type { ChannelResult } from "../../shared/ipcContract.ts";
import type { TableColumnsType } from "ant-design-vue";

type RepairDetail = ChannelResult<"repair:get">;

const route = useRoute();
const router = useRouter();
const repair = ref<RepairDetail | null>(null);
const loading = ref(true);

const teamColumns: TableColumnsType<RepairDetail["teamMembers"][number]> = [
    { title: "Họ và tên", dataIndex: "name" },
    { title: "Cấp bậc", dataIndex: "rank", customRender: ({ text }) => text || "—" },
    { title: "Vai trò", key: "isLeader", width: 140 },
    { title: "Nội dung công việc", dataIndex: "workDescription", customRender: ({ text }) => text || "—" },
];

const materialColumns: TableColumnsType<RepairDetail["materials"][number]> = [
    { title: "Tên vật tư", dataIndex: "name" },
    { title: "Số lượng", dataIndex: "quantity", width: 110, align: "right" },
    { title: "Ghi chú", dataIndex: "note", customRender: ({ text }) => text || "—" },
];

async function fetchDetail() {
    try {
        const res = await window.api.repair.get(Number(route.params.id));
        if (res.ok) repair.value = res.data;
    } finally {
        loading.value = false;
    }
}

onMounted(fetchDetail);
</script>

<style scoped>
.header-meta {
    margin-left: 10px;
}

.full-height {
    height: 100%;
}

.info-list :deep(.ant-descriptions-item-label) {
    width: 130px;
    color: var(--text-secondary);
}

.pre-wrap {
    white-space: pre-wrap;
}
</style>
