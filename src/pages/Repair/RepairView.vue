<template>
    <AdminLayout>
        <a-skeleton v-if="loading" active :paragraph="{ rows: 10 }" />

        <div class="container" v-else-if="repair">
            <div class="header" style="margin-bottom: 24px;">
                <div>
                    <a-button type="link" @click="$router.go(-1)" style="padding: 0">
                        <template #icon>
                            <ArrowLeftOutlined />
                        </template> Quay lại
                    </a-button>
                    <h1 class="title">CHI TIẾT HỒ SƠ SỬA CHỬA</h1>
                    <p class="subtitle">
                        Mã số: #{{ repair?.id }} — {{ repair?.licensePlate }} ({{ repair?.vehicleType }})
                    </p>
                </div>

                <div class="header-status">
                    <a-tag :color="statusColor(repair?.status)"
                        style="padding: 6px 16px; font-size: 14px; margin-bottom: 8px;">
                        {{ REPAIR_STATUS_LABELS[repair?.status] || 'Không xác định' }}
                    </a-tag>
                </div>
            </div>

            <div class="section-stack">
                <a-row :gutter="16">
                    <a-col :span="12">
                        <a-card title="Thông tin tiếp nhận" bordered size="small">
                            <a-descriptions :column="1" bordered size="small">
                                <a-descriptions-item label="Đơn vị">{{ repair?.unitName }}</a-descriptions-item>
                                <a-descriptions-item label="Thời gian vào">{{ formatDate(repair?.startTime)
                                    }}</a-descriptions-item>
                                <a-descriptions-item label="Người nhận">{{ repair?.receivedBy || "—"
                                    }}</a-descriptions-item>
                                <a-descriptions-item label="Người gửi">{{ repair?.senderPerson || "—"
                                    }}</a-descriptions-item>
                                <a-descriptions-item label="Lý do sửa">
                                    <a-descriptions-item label="Lý do sửa">
                                        {{ REPAIR_REASON_LABELS[repair?.repairReason] || repair?.repairReason }}
                                    </a-descriptions-item>
                                </a-descriptions-item>
                                <a-descriptions-item label="Tình trạng vào">{{ repair?.initialCondition || "—"
                                    }}</a-descriptions-item>
                            </a-descriptions>
                        </a-card>
                    </a-col>

                    <a-col :span="12">
                        <a-card title="Thông tin xuất xưởng" bordered size="small" v-if="repair?.status === 'returned'">
                            <a-descriptions :column="1" bordered size="small">
                                <a-descriptions-item label="Thời gian ra">{{ formatDate(repair?.exitTime)
                                    }}</a-descriptions-item>
                                <a-descriptions-item label="Người giao">{{ repair?.handoverPerson
                                    }}</a-descriptions-item>
                                <a-descriptions-item label="Người nhận">{{ repair?.receiverPerson
                                    }}</a-descriptions-item>
                                <a-descriptions-item label="Tình trạng ra">{{ repair?.finalCondition || "—"
                                    }}</a-descriptions-item>
                                <a-descriptions-item label="Ghi chú">{{ repair?.notes || "—" }}</a-descriptions-item>
                            </a-descriptions>
                        </a-card>
                        <a-empty v-else description="Xe chưa bàn giao xuất xưởng" />
                    </a-col>
                </a-row>

                <a-card title="Tổ thợ thực hiện" bordered>
                    <a-table :columns="teamColumns" :data-source="repair?.teamMembers || []" :pagination="false"
                        rowKey="id" size="middle">
                        <template #bodyCell="{ column, record }">
                            <template v-if="column.dataIndex === 'isLeader'">
                                <a-tag v-if="record.isLeader" color="green">Người phụ trách</a-tag>
                                <span v-else>Thành viên</span>
                            </template>
                        </template>
                    </a-table>
                </a-card>

                <a-card title="Vật tư & Phụ tùng đã dùng" bordered>
                    <a-table :columns="materialColumns" :data-source="repair?.materials || []" :pagination="false"
                        rowKey="id" size="middle" />
                </a-card>
            </div>
        </div>

        <a-result v-else status="404" title="Không tìm thấy dữ liệu" sub-title="Có lỗi xảy ra khi tải hồ sơ sửa chữa.">
            <template #extra>
                <a-button type="primary" @click="$router.push('/repairs')">Về danh sách</a-button>
            </template>
        </a-result>
    </AdminLayout>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import { ArrowLeftOutlined } from "@ant-design/icons-vue";
import AdminLayout from "../../layouts/AdminLayout.vue";
import { REPAIR_REASON_LABELS, REPAIR_STATUS_LABELS } from "../../constant/enum";
import { formatDate } from "../../helpers/format";

const route = useRoute();
const repair = ref(null);
const loading = ref(true);

const teamColumns = [
    { title: "Họ và tên", dataIndex: "name" },
    { title: "Cấp bậc", dataIndex: "rank" },
    { title: "Vai trò", dataIndex: "isLeader" },
    { title: "Nội dung sửa", dataIndex: "workDescription" },
];

const materialColumns = [
    { title: "Tên vật tư", dataIndex: "name" },
    { title: "Số lượng", dataIndex: "quantity" },
    { title: "Ghi chú", dataIndex: "note" },
];

const statusColor = (status) => {
    const map = { pending: "orange", repairing: "blue", completed: "green", returned: "default" };
    return map[status] || "default";
};

async function fetchDetail() {
    loading.value = true;
    try {
        const id = route.params.id;
        const res = await window.api.repair.get(id);
        if (res.ok) {
            repair.value = res.data;
        }
    } finally {
        loading.value = false;
    }
}

onMounted(fetchDetail);
</script>

<style scoped>
.section-stack {
    display: flex;
    flex-direction: column;
    gap: 24px;
}
</style>