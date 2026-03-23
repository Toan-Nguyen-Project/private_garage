<template>
    <AdminLayout>
        <div class="container" v-if="repair">

            <!-- HEADER -->
            <div class="header">
                <div>
                    <h1>Chi tiết sửa chữa</h1>
                    <p class="subtitle">
                        {{ repair.licensePlate }} — {{ repair.vehicleType }}
                    </p>
                </div>

                <div class="header-actions">
                    <a-space>

                        <!-- STATUS FLOW -->
                        <a-button v-if="repair.status === 'pending'" @click="updateStatus('assigned')">
                            Phân công
                        </a-button>

                        <a-button v-if="repair.status === 'assigned'" @click="updateStatus('repairing')">
                            Bắt đầu sửa
                        </a-button>

                        <a-button v-if="repair.status === 'repairing'" @click="updateStatus('waiting_parts')">
                            Chờ phụ tùng
                        </a-button>

                        <a-button v-if="repair.status === 'waiting_parts'" @click="updateStatus('repairing')">
                            Tiếp tục sửa
                        </a-button>

                        <a-button v-if="['repairing', 'waiting_parts'].includes(repair.status)" type="primary"
                            @click="completeModal = true">
                            Sửa xong
                        </a-button>

                        <a-button v-if="repair.status === 'completed'" @click="updateStatus('returned')">
                            Trả xe
                        </a-button>

                    </a-space>

                    <a-tag :color="statusColor(repair.status)">
                        {{ REPAIR_STATUS_LABELS[repair.status] }}
                    </a-tag>
                </div>
            </div>

            <div class="section-stack">

                <!-- INFO -->
                <a-card title="Thông tin xe" bordered>
                    <a-descriptions :column="1" bordered>
                        <a-descriptions-item label="Biển số">{{ repair.licensePlate }}</a-descriptions-item>
                        <a-descriptions-item label="Loại xe">{{ repair.vehicleType }}</a-descriptions-item>
                        <a-descriptions-item label="Đơn vị">{{ repair.unitName }}</a-descriptions-item>
                        <a-descriptions-item label="Thời gian vào">
                            {{ formatDate(repair.startTime) }}
                        </a-descriptions-item>
                        <a-descriptions-item label="Người nhận">
                            {{ repair.receivedBy || "—" }}
                        </a-descriptions-item>
                        <a-descriptions-item label="Tình trạng ban đầu">
                            {{ repair.initialCondition || "—" }}
                        </a-descriptions-item>
                    </a-descriptions>
                </a-card>

                <!-- TEAM -->
                <a-card title="Tổ sửa chữa" bordered>
                    <div class="card-action">
                        <a-button size="small" @click="openAddMember">+ Thêm thành viên</a-button>
                    </div>

                    <a-table :columns="teamColumns" :data-source="repair.teamMembers" rowKey="id" :pagination="false"
                        bordered>
                        <template #bodyCell="{ column, record }">

                            <template v-if="column.dataIndex === 'isLeader'">
                                <a-tag v-if="record.isLeader" color="green">Leader</a-tag>
                            </template>

                            <template v-else-if="column.dataIndex === 'workStart'">
                                {{ formatDate(record.workStart) }}
                            </template>

                            <template v-else-if="column.dataIndex === 'workEnd'">
                                {{ formatDate(record.workEnd) }}
                            </template>

                            <template v-else-if="column.key === 'action'">
                                <a-space>
                                    <a-button type="link" @click="openEditMember(record)">Sửa</a-button>
                                    <a-popconfirm title="Xóa?" @confirm="removeTeamMember(record.id)">
                                        <a-button type="link" danger>Xóa</a-button>
                                    </a-popconfirm>
                                </a-space>
                            </template>

                        </template>
                    </a-table>
                </a-card>

                <!-- MATERIALS -->
                <a-card title="Vật tư sử dụng" bordered>
                    <a-table :columns="materialColumns" :data-source="repair.materials" rowKey="id" :pagination="false"
                        bordered />
                </a-card>

            </div>

            <!-- COMPLETE MODAL -->
            <a-modal v-model:open="completeModal" title="Hoàn thành sửa chữa" @ok="onComplete"
                :confirm-loading="completeLoading">
                <a-form ref="completeFormRef" layout="vertical" :model="completeForm">

                    <a-form-item label="Tình trạng sau sửa" name="finalCondition" :rules="[{ required: true }]">
                        <a-textarea v-model:value="completeForm.finalCondition" />
                    </a-form-item>

                    <a-form-item label="Người bàn giao" name="handoverPerson" :rules="[{ required: true }]">
                        <a-input v-model:value="completeForm.handoverPerson" />
                    </a-form-item>

                    <a-form-item label="Người nhận" name="receiverPerson" :rules="[{ required: true }]">
                        <a-input v-model:value="completeForm.receiverPerson" />
                    </a-form-item>

                </a-form>
            </a-modal>

        </div>
    </AdminLayout>
</template>

<script setup>
import { ref, onMounted, reactive } from "vue"
import { useRoute } from "vue-router"
import { message } from "ant-design-vue"
import AdminLayout from "../../layouts/AdminLayout.vue"
import { REPAIR_STATUS_LABELS } from "../../constant/enum"
import { formatDate } from "../../helpers/format"
import dayjs from "dayjs"

const route = useRoute()

const repair = ref(null)
const loading = ref(false)

const availableMembers = ref([])

const submitting = ref(false)
const completeLoading = ref(false)

const completeModal = ref(false)
const addMemberModal = ref(false)
const editMemberModal = ref(false)

const completeFormRef = ref()

/* FORMS */

const completeForm = reactive({
    finalCondition: "",
    handoverPerson: "",
    receiverPerson: "",
})

const memberForm = reactive({
    memberId: null,
    isLeader: false,
    workDescription: "",
})

const editMemberForm = reactive({
    id: null,
    isLeader: false,
    workDescription: "",
    workStart: null,
    workEnd: null,
    technicalNote: ""
})

/* TABLE */

const teamColumns = [
    { title: "Tên", dataIndex: "name" },
    { title: "Leader", dataIndex: "isLeader" },
    { title: "Mô tả", dataIndex: "workDescription" },
    { title: "Bắt đầu", dataIndex: "workStart" },
    { title: "Kết thúc", dataIndex: "workEnd" },
    { title: "Hành động", key: "action" },
]

const materialColumns = [
    { title: "Tên", dataIndex: "name" },
    { title: "Số lượng", dataIndex: "quantity" },
    { title: "Ghi chú", dataIndex: "note" },
]

/* STATUS COLOR */

const statusColor = (status) => {
    const map = {
        pending: "orange",
        assigned: "cyan",
        repairing: "blue",
        waiting_parts: "purple",
        completed: "green",
        returned: "default",
    }
    return map[status] || "default"
}

/* FETCH */

async function fetchDetail() {
    loading.value = true

    try {
        const res = await window.api.repair.get(route.params.id)
        if (!res.ok) throw new Error(res.error)

        repair.value = res.data

        const members = await window.api.repair.listTeamMembers()
        if (members.ok) availableMembers.value = members.data

    } catch (err) {
        message.error(err.message)
    }

    loading.value = false
}

/* STATUS */

async function updateStatus(status) {
    try {
        const res = await window.api.repair.updateStatus(repair.value.id, status)
        if (!res.ok) throw new Error(res.error)

        message.success("Đã cập nhật trạng thái")
        await fetchDetail()

    } catch (err) {
        message.error(err.message)
    }
}

/* MEMBER */

function openAddMember() {
    addMemberModal.value = true
}

async function removeTeamMember(id) {
    const res = await window.api.repair.removeMember(id)
    if (res.ok) {
        message.success("Đã xoá")
        fetchDetail()
    }
}

function openEditMember(record) {
    editMemberForm.id = record.id
    editMemberForm.isLeader = record.isLeader
    editMemberForm.workDescription = record.workDescription || ""
    editMemberForm.workStart = record.workStart ? dayjs(record.workStart) : null
    editMemberForm.workEnd = record.workEnd ? dayjs(record.workEnd) : null
    editMemberModal.value = true
}

/* COMPLETE */

async function onComplete() {
    try {
        await completeFormRef.value.validate()
    } catch {
        return
    }

    completeLoading.value = true

    try {
        const res = await window.api.repair.complete(
            repair.value.id,
            completeForm
        )

        if (!res.ok) throw new Error(res.error)

        message.success("Hoàn thành")
        completeModal.value = false
        fetchDetail()

    } catch (err) {
        message.error(err.message)
    }

    completeLoading.value = false
}

onMounted(fetchDetail)
</script>

<style scoped>
.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;
}

.header-actions {
    display: flex;
    gap: 12px;
    align-items: center;
}

.subtitle {
    color: #666;
}

.mb {
    margin-bottom: 16px;
}

.mt {
    margin-top: 12px;
}

.section-stack {
    display: flex;
    flex-direction: column;
    gap: 16px;
    margin-bottom: 16px;
}

.card-action {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 10px;
}
</style>