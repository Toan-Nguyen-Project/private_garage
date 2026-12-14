<template>
    <AdminLayout>
        <a-skeleton v-if="loading && !repair" active :paragraph="{ rows: 12 }" />

        <a-result v-else-if="!repair" status="404" title="Không tìm thấy phiếu sửa chữa"
            sub-title="Phiếu có thể đã bị xóa hoặc đường dẫn không đúng.">
            <template #extra>
                <a-button type="primary" @click="router.push('/repairs')">Về danh sách</a-button>
            </template>
        </a-result>

        <template v-else>
            <PageHeader :title="`Phiếu sửa chữa #${repair.id}`" back="/repairs">
                <template #tags>
                    <StatusTag :status="repair.status" />
                </template>
                <template #subtitle>
                    <span class="plate">{{ repair.licensePlate }}</span>
                    <span class="header-meta">{{ repair.vehicleType || "—" }} · {{ repair.unitName || "—" }}</span>
                </template>
                <template #extra>
                    <PrintButtons :repair-id="repair.id" />
                    <span class="text-secondary">Trạng thái</span>
                    <a-select :value="repair.status ?? undefined" style="width: 180px" :loading="statusSaving"
                        :disabled="statusSaving" @change="(value) => updateStatus(value as RepairStatus)">
                        <a-select-option v-for="status in ACTIVE_REPAIR_STATUSES" :key="status" :value="status">
                            {{ REPAIR_STATUS_LABELS[status] }}
                        </a-select-option>
                    </a-select>
                    <a-button v-if="repair.status === 'completed'" type="primary"
                        @click="router.push(`/repairs/${repair.id}/done`)">
                        <template #icon>
                            <ExportOutlined />
                        </template>
                        Bàn giao xe
                    </a-button>
                </template>
            </PageHeader>

            <a-alert v-if="repair.status === 'completed'" class="completed-alert" type="success" show-icon
                message="Xe đã sửa xong. Bấm &quot;Bàn giao xe&quot; khi đơn vị đến nhận xe." />

            <a-row :gutter="[16, 16]">
                <a-col :xs="24" :xl="9">
                    <a-card title="Thông tin tiếp nhận">
                        <a-descriptions :column="1" size="small" :colon="false" class="info-list">
                            <a-descriptions-item label="Biển số">
                                <span class="plate">{{ repair.licensePlate }}</span>
                            </a-descriptions-item>
                            <a-descriptions-item label="Loại xe">{{ repair.vehicleType || "—" }}</a-descriptions-item>
                            <a-descriptions-item label="Đơn vị">{{ repair.unitName || "—" }}</a-descriptions-item>
                            <a-descriptions-item label="Lý do">
                                <ReasonTag :reason="repair.repairReason" />
                            </a-descriptions-item>
                            <a-descriptions-item label="Thời gian vào">{{ formatDate(repair.startTime) }}</a-descriptions-item>
                            <a-descriptions-item label="Người giao xe">{{ repair.senderPerson || "—" }}</a-descriptions-item>
                            <a-descriptions-item label="Người nhận xe">{{ repair.receivedBy || "—" }}</a-descriptions-item>
                        </a-descriptions>

                        <div class="condition">
                            <div class="condition__label">Tình trạng ban đầu</div>
                            <div class="condition__text">{{ repair.initialCondition || "Không ghi nhận" }}</div>
                        </div>
                    </a-card>
                </a-col>

                <a-col :xs="24" :xl="15">
                    <div class="section-stack">
                        <a-card title="Tổ sửa chữa">
                            <template #extra>
                                <a-button size="small" @click="openMemberModal()">
                                    <template #icon>
                                        <PlusOutlined />
                                    </template>
                                    Thêm thợ
                                </a-button>
                            </template>

                            <a-table :columns="teamColumns" :data-source="repair.teamMembers" rowKey="id"
                                :pagination="false" size="middle"
                                :locale="{ emptyText: 'Chưa phân công thợ cho phiếu này' }">
                                <template #bodyCell="{ column, record }">
                                    <template v-if="column.key === 'name'">
                                        <div class="member-name">{{ record.name }}</div>
                                        <div v-if="record.rank || record.position" class="member-meta">
                                            {{ [record.rank, record.position].filter(Boolean).join(" · ") }}
                                        </div>
                                    </template>
                                    <template v-else-if="column.key === 'isLeader'">
                                        <a-tag v-if="record.isLeader" color="green" :bordered="false">
                                            <StarFilled /> Phụ trách
                                        </a-tag>
                                        <span v-else class="muted">Thành viên</span>
                                    </template>
                                    <template v-else-if="column.key === 'workDescription'">
                                        <span v-if="record.workDescription">{{ record.workDescription }}</span>
                                        <span v-else class="muted">—</span>
                                    </template>
                                    <template v-else-if="column.key === 'action'">
                                        <div class="table-actions">
                                            <a-tooltip title="Sửa">
                                                <a-button type="text" size="small" @click="openMemberModal(record as TeamRow)">
                                                    <template #icon>
                                                        <EditOutlined />
                                                    </template>
                                                </a-button>
                                            </a-tooltip>
                                            <a-popconfirm title="Bỏ thợ này khỏi phiếu?" ok-text="Bỏ" cancel-text="Hủy"
                                                @confirm="removeTeamMember(record.id)">
                                                <a-tooltip title="Xóa">
                                                    <a-button type="text" size="small" danger>
                                                        <template #icon>
                                                            <DeleteOutlined />
                                                        </template>
                                                    </a-button>
                                                </a-tooltip>
                                            </a-popconfirm>
                                        </div>
                                    </template>
                                </template>
                            </a-table>
                        </a-card>

                        <a-card title="Vật tư sử dụng">
                            <template #extra>
                                <a-button size="small" @click="openMaterialModal()">
                                    <template #icon>
                                        <PlusOutlined />
                                    </template>
                                    Thêm vật tư
                                </a-button>
                            </template>

                            <a-table :columns="materialColumns" :data-source="repair.materials" rowKey="id"
                                :pagination="false" size="middle"
                                :locale="{ emptyText: 'Chưa ghi nhận vật tư nào' }">
                                <template #bodyCell="{ column, record }">
                                    <template v-if="column.key === 'note'">
                                        <span v-if="record.note">{{ record.note }}</span>
                                        <span v-else class="muted">—</span>
                                    </template>
                                    <template v-else-if="column.key === 'action'">
                                        <div class="table-actions">
                                            <a-tooltip title="Sửa">
                                                <a-button type="text" size="small" @click="openMaterialModal(record as MaterialRow)">
                                                    <template #icon>
                                                        <EditOutlined />
                                                    </template>
                                                </a-button>
                                            </a-tooltip>
                                            <a-popconfirm title="Xóa vật tư này?" ok-text="Xóa" cancel-text="Hủy"
                                                @confirm="removeMaterial(record.id)">
                                                <a-tooltip title="Xóa">
                                                    <a-button type="text" size="small" danger>
                                                        <template #icon>
                                                            <DeleteOutlined />
                                                        </template>
                                                    </a-button>
                                                </a-tooltip>
                                            </a-popconfirm>
                                        </div>
                                    </template>
                                </template>
                            </a-table>
                        </a-card>
                    </div>
                </a-col>
            </a-row>
        </template>

        <a-modal v-model:open="memberModal" :title="memberForm.id ? 'Sửa phân công' : 'Thêm thợ vào phiếu'"
            :confirm-loading="submitting" ok-text="Lưu" cancel-text="Hủy" destroy-on-close @ok="submitMember">
            <a-form ref="memberFormRef" layout="vertical" :model="memberForm" class="modal-form">
                <a-form-item v-if="!memberForm.id" label="Thợ sửa chữa" name="memberId"
                    :rules="[{ required: true, message: 'Vui lòng chọn thợ' }]">
                    <a-select v-model:value="memberForm.memberId" placeholder="Chọn thợ" show-search
                        option-filter-prop="label" :not-found-content="'Không còn thợ nào để thêm'">
                        <a-select-option v-for="m in selectableMembers" :key="m.id" :value="m.id"
                            :label="m.name">
                            {{ m.name }}<span v-if="m.rank" class="text-secondary"> · {{ m.rank }}</span>
                        </a-select-option>
                    </a-select>
                </a-form-item>

                <a-form-item v-else label="Thợ sửa chữa">
                    <a-input :value="memberForm.name" disabled />
                </a-form-item>

                <a-form-item name="isLeader">
                    <a-checkbox v-model:checked="memberForm.isLeader">Là người phụ trách phiếu này</a-checkbox>
                </a-form-item>

                <a-form-item label="Nội dung công việc" name="workDescription">
                    <a-textarea v-model:value="memberForm.workDescription" :rows="3"
                        placeholder="Phần việc thợ này đảm nhận" />
                </a-form-item>
            </a-form>
        </a-modal>

        <a-modal v-model:open="materialModal" :title="materialForm.id ? 'Sửa vật tư' : 'Thêm vật tư'"
            :confirm-loading="submitting" ok-text="Lưu" cancel-text="Hủy" destroy-on-close @ok="submitMaterial">
            <a-form ref="materialFormRef" layout="vertical" :model="materialForm" class="modal-form">
                <a-row :gutter="16">
                    <a-col :span="16">
                        <a-form-item label="Tên vật tư" name="name"
                            :rules="[{ required: true, whitespace: true, message: 'Vui lòng nhập tên vật tư' }]">
                            <a-input v-model:value="materialForm.name" placeholder="VD: Lọc dầu động cơ" />
                        </a-form-item>
                    </a-col>
                    <a-col :span="8">
                        <a-form-item label="Số lượng" name="quantity"
                            :rules="[{ required: true, message: 'Nhập số lượng' }]">
                            <a-input-number v-model:value="materialForm.quantity" :min="1" :precision="0"
                                style="width: 100%" />
                        </a-form-item>
                    </a-col>
                </a-row>
                <a-form-item label="Ghi chú" name="note">
                    <a-textarea v-model:value="materialForm.note" :rows="2" />
                </a-form-item>
            </a-form>
        </a-modal>
    </AdminLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { message, type FormInstance, type TableColumnsType } from "ant-design-vue";
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    ExportOutlined,
    StarFilled,
} from "@ant-design/icons-vue";
import AdminLayout from "../../layouts/AdminLayout.vue";
import PageHeader from "../../components/PageHeader.vue";
import PrintButtons from "../../components/PrintButtons.vue";
import StatusTag from "../../components/StatusTag.vue";
import ReasonTag from "../../components/ReasonTag.vue";
import { formatDate } from "../../helpers/format.js";
import { ACTIVE_REPAIR_STATUSES, REPAIR_STATUS_LABELS } from "../../constant/enum.js";
import { errorMessage } from "../../helpers/error.ts";
import type { ChannelResult, RepairStatus } from "../../shared/ipcContract.ts";

type RepairDetail = ChannelResult<"repair:get">;
type TeamRow = RepairDetail["teamMembers"][number];
type MaterialRow = RepairDetail["materials"][number];

const route = useRoute();
const router = useRouter();

const repairId = Number(route.params.id);
const repair = ref<RepairDetail | null>(null);
const loading = ref(true);
const statusSaving = ref(false);
const submitting = ref(false);
const availableMembers = ref<ChannelResult<"repair:listTeamMembers">>([]);

const memberModal = ref(false);
const memberFormRef = ref<FormInstance>();
const memberForm = reactive<{
    id: number | null;
    name: string;
    memberId?: number;
    isLeader: boolean;
    workDescription: string;
}>({
    id: null,
    name: "",
    memberId: undefined,
    isLeader: false,
    workDescription: "",
});

const materialModal = ref(false);
const materialFormRef = ref<FormInstance>();
const materialForm = reactive<{ id: number | null; name: string; quantity: number; note: string }>({
    id: null,
    name: "",
    quantity: 1,
    note: "",
});

const teamColumns: TableColumnsType<TeamRow> = [
    { title: "Thợ", key: "name" },
    { title: "Vai trò", key: "isLeader", width: 130 },
    { title: "Nội dung công việc", key: "workDescription" },
    { title: "", key: "action", width: 90, align: "right" },
];

const materialColumns: TableColumnsType<MaterialRow> = [
    { title: "Tên vật tư", dataIndex: "name" },
    { title: "Số lượng", dataIndex: "quantity", width: 100, align: "right" },
    { title: "Ghi chú", key: "note" },
    { title: "", key: "action", width: 90, align: "right" },
];

const selectableMembers = computed(() => {
    const assigned = new Set((repair.value?.teamMembers || []).map((m) => m.memberId));
    return availableMembers.value.filter((m) => !assigned.has(m.id));
});

async function fetchDetail() {
    try {
        const res = await window.api.repair.get(repairId);
        if (!res.ok) throw new Error(res.error);
        if (res.data.status === "returned") {
            router.replace(`/repairs/${res.data.id}/view`);
            return;
        }
        repair.value = res.data;
    } catch (err) {
        message.error(errorMessage(err));
    } finally {
        loading.value = false;
    }
}

async function fetchMembers() {
    const res = await window.api.repair.listTeamMembers();
    if (res.ok) availableMembers.value = res.data;
}

async function updateStatus(status: RepairStatus) {
    statusSaving.value = true;

    try {
        const res = await window.api.repair.updateStatus(repairId, status);
        if (!res.ok) throw new Error(res.error);

        message.success(`Đã chuyển sang "${REPAIR_STATUS_LABELS[status]}"`);
    } catch (err) {
        message.error(errorMessage(err));
    } finally {
        await fetchDetail();
        statusSaving.value = false;
    }
}

function openMemberModal(record?: TeamRow) {
    Object.assign(memberForm, {
        id: record?.id ?? null,
        name: record?.name ?? "",
        memberId: undefined,
        isLeader: !!record?.isLeader,
        workDescription: record?.workDescription ?? "",
    });
    memberModal.value = true;
}

async function submitMember() {
    try {
        await memberFormRef.value?.validate();
    } catch {
        return;
    }

    submitting.value = true;

    try {
        const res = memberForm.id
            ? await window.api.repair.updateMember({
                id: memberForm.id,
                repairOrderId: repairId,
                isLeader: !!memberForm.isLeader,
                workDescription: memberForm.workDescription,
            })
            : await window.api.repair.assignMember({
                repairOrderId: repairId,
                memberId: Number(memberForm.memberId),
                isLeader: !!memberForm.isLeader,
                workDescription: memberForm.workDescription,
            });

        if (!res.ok) throw new Error(res.error);

        message.success(memberForm.id ? "Đã cập nhật phân công" : "Đã thêm thợ vào phiếu");
        memberModal.value = false;
        await fetchDetail();
    } catch (err) {
        message.error(errorMessage(err));
    } finally {
        submitting.value = false;
    }
}

async function removeTeamMember(id: number) {
    const res = await window.api.repair.removeMember(id);

    if (!res.ok) {
        message.error(res.error);
        return;
    }

    message.success("Đã bỏ thợ khỏi phiếu");
    await fetchDetail();
}

function openMaterialModal(record?: MaterialRow) {
    Object.assign(materialForm, {
        id: record?.id ?? null,
        name: record?.name ?? "",
        quantity: record?.quantity ?? 1,
        note: record?.note ?? "",
    });
    materialModal.value = true;
}

async function submitMaterial() {
    try {
        await materialFormRef.value?.validate();
    } catch {
        return;
    }

    submitting.value = true;

    try {
        const data = {
            name: materialForm.name.trim(),
            quantity: Number(materialForm.quantity),
            note: materialForm.note,
        };

        const res = materialForm.id
            ? await window.api.repair.updateMaterial(materialForm.id, data)
            : await window.api.repair.addMaterial({ ...data, repairOrderId: repairId });

        if (!res.ok) throw new Error(res.error);

        message.success(materialForm.id ? "Đã cập nhật vật tư" : "Đã thêm vật tư");
        materialModal.value = false;
        await fetchDetail();
    } catch (err) {
        message.error(errorMessage(err));
    } finally {
        submitting.value = false;
    }
}

async function removeMaterial(id: number) {
    const res = await window.api.repair.removeMaterial(id);

    if (!res.ok) {
        message.error(res.error);
        return;
    }

    message.success("Đã xóa vật tư");
    await fetchDetail();
}

onMounted(() => {
    fetchDetail();
    fetchMembers();
});
</script>

<style scoped>
.header-meta {
    margin-left: 10px;
}

.completed-alert {
    margin-bottom: 16px;
}

.info-list :deep(.ant-descriptions-item-label) {
    width: 120px;
    color: var(--text-secondary);
}

.condition {
    margin-top: 8px;
    padding: 12px 14px;
    border-radius: 8px;
    background: #f7f8f3;
}

.condition__label {
    margin-bottom: 4px;
    color: var(--text-secondary);
    font-size: 13px;
}

.condition__text {
    white-space: pre-wrap;
}

.member-name {
    font-weight: 500;
}

.member-meta {
    color: var(--text-secondary);
    font-size: 12px;
}

.modal-form {
    margin-top: 16px;
}
</style>
