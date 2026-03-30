<template>
    <AdminLayout>
        <div class="container" v-if="repair">
            <div class="header">
                <div>
                    <h1 class="title">CẬP NHẬT SỬA CHỬA</h1>
                    <p class="subtitle">
                        {{ repair.licensePlate }} — {{ repair.vehicleType }}
                    </p>
                </div>

                <div class="header-actions">
                    <a-space>
                        <span style="color: #666; font-weight: 500;">Trạng thái:</span>

                        <a-select v-model:value="repair.status" style="width: 180px" @change="updateStatus">
                            <a-select-option value="pending">Mới tiếp nhận</a-select-option>
                            <a-select-option value="repairing">Đang sửa chữa</a-select-option>
                            <a-select-option value="maintenancing">Đang bảo dưỡng</a-select-option>
                            <a-select-option value="waiting_parts">Chờ vật tư</a-select-option>
                            <a-select-option value="completed">Hoàn thành</a-select-option>
                        </a-select>
                    </a-space>
                </div>
            </div>

            <div class="section-stack">
                <a-card title="Thông tin xe" bordered>
                    <a-descriptions :column="1" bordered>
                        <a-descriptions-item label="Biển số">{{ repair.licensePlate }}</a-descriptions-item>
                        <a-descriptions-item label="Loại xe">{{ repair.vehicleType }}</a-descriptions-item>
                        <a-descriptions-item label="Đơn vị">{{ repair.unitName }}</a-descriptions-item>
                        <a-descriptions-item label="Thời gian vào">{{ formatDate(repair.startTime)
                            }}</a-descriptions-item>
                        <a-descriptions-item label="Người nhận">{{ repair.receivedBy || "—" }}</a-descriptions-item>
                        <a-descriptions-item label="Người giao xe">{{ repair.senderPerson || "—" }}</a-descriptions-item>
                        <a-descriptions-item label="Lý do sửa">{{ REPAIR_REASON_LABELS[repair?.repairReason] || repair?.repairReason }}</a-descriptions-item>
                        <a-descriptions-item label="Tình trạng ban đầu">{{ repair.initialCondition || "—"
                            }}</a-descriptions-item>
                    </a-descriptions>
                </a-card>

                <!-- TEAM -->
                <a-card title="Tổ sửa chữa" bordered>
                    <div class="card-action">
                        <a-button size="small" @click="openAddMember">+ Thêm thành viên</a-button>
                    </div>

                    <a-table :columns="teamColumns" :data-source="repair.teamMembers || []" rowKey="id"
                        :pagination="false" bordered>
                        <template #bodyCell="{ column, record }">
                            <template v-if="column.dataIndex === 'isLeader'">
                                <a-tag v-if="record.isLeader" color="green">Người phụ trách</a-tag>
                            </template>
                            <template v-else-if="column.key === 'action'">
                                <a-space>
                                    <a-button type="link" @click="openEditMember(record)">Sửa</a-button>
                                    <a-popconfirm title="Xóa?" @confirm="removeTeamMember(record.id)" ok-text="Xóa" cancel-text="Hủy">
                                        <a-button type="link" danger>Xóa</a-button>
                                    </a-popconfirm>
                                </a-space>
                            </template>
                        </template>
                    </a-table>
                </a-card>

                <!-- MATERIALS -->
                <a-card title="Vật tư sử dụng" bordered>
                    <div class="card-action">
                        <a-button size="small" @click="openAddMaterial">+ Thêm vật tư</a-button>
                    </div>

                    <a-table :columns="materialColumns" :data-source="repair.materials || []" rowKey="id"
                        :pagination="false" bordered>
                        <template #bodyCell="{ column, record }">
                            <template v-if="column.key === 'action'">
                                <a-space>
                                    <a-button type="link" @click="openEditMaterial(record)">Sửa</a-button>
                                    <a-popconfirm title="Xóa vật tư?" @confirm="removeMaterial(record.id)" ok-text="Xóa" cancel-text="Hủy">
                                        <a-button type="link" danger>Xóa</a-button>
                                    </a-popconfirm>
                                </a-space>
                            </template>
                        </template>
                    </a-table>
                </a-card>

            </div>

            <!-- COMPLETE MODAL -->
            <a-modal v-model:open="completeModal" title="Hoàn thành sửa chữa" @ok="onComplete"
                :confirm-loading="completeLoading" ok-text="Lưu" cancel-text="Hủy">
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

            <!-- ADD MEMBER MODAL -->
            <a-modal v-model:open="addMemberModal" title="Thêm thành viên" @ok="submitAddMember"
                :confirm-loading="submitting" ok-text="Lưu" cancel-text="Hủy">
                <a-form layout="vertical" :model="memberForm">
                    <a-form-item label="Chọn thợ" :rules="[{ required: true, message: 'Chọn thợ' }]">
                        <a-select v-model:value="memberForm.memberId" placeholder="Chọn thợ">
                            <a-select-option v-for="m in availableMembers" :key="m.id" :value="m.id">{{ m.name }} {{
                                m.rank ? ' — '
                                    + m.rank : '' }}</a-select-option>
                        </a-select>
                    </a-form-item>

                    <a-form-item label="Là người phụ trách">
                        <a-checkbox v-model:checked="memberForm.isLeader" />
                    </a-form-item>

                    <a-form-item label="Mô tả công việc">
                        <a-textarea v-model:value="memberForm.workDescription" :rows="3" />
                    </a-form-item>
                </a-form>
            </a-modal>

            <a-modal v-model:open="editMemberModal" title="Sửa thông tin thành viên" @ok="submitEditMember"
                :confirm-loading="submitting" ok-text="Lưu" cancel-text="Hủy">
                <a-form layout="vertical">
                    <a-form-item label="Là người phụ trách">
                        <a-checkbox v-model:checked="editMemberForm.isLeader" />
                    </a-form-item>
                    <a-form-item label="Mô tả công việc">
                        <a-textarea v-model:value="editMemberForm.workDescription" :rows="3" />
                    </a-form-item>
                </a-form>
            </a-modal>

            <!-- ADD MATERIAL MODAL -->
            <a-modal v-model:open="addMaterialModal" title="Thêm vật tư" @ok="onAddMaterial"
                :confirm-loading="submitting" ok-text="Lưu" cancel-text="Hủy">
                <a-form ref="addMaterialFormRef" layout="vertical" :model="materialForm">
                    <a-form-item label="Tên vật tư" :rules="[{ required: true }]">
                        <a-input v-model:value="materialForm.name" />
                    </a-form-item>
                    <a-form-item label="Số lượng" :rules="[{ required: true }]">
                        <a-input-number v-model:value="materialForm.quantity" :min="1" />
                    </a-form-item>
                    <a-form-item label="Ghi chú">
                        <a-textarea v-model:value="materialForm.note" :rows="2" />
                    </a-form-item>
                </a-form>
            </a-modal>

            <a-modal v-model:open="editMaterialModal" title="Sửa vật tư" @ok="submitEditMaterial"
                :confirm-loading="submitting" ok-text="Lưu" cancel-text="Hủy">
                <a-form layout="vertical">
                    <a-form-item label="Tên vật tư" :rules="[{ required: true }]">
                        <a-input v-model:value="editMaterialForm.name" />
                    </a-form-item>
                    <a-form-item label="Số lượng" :rules="[{ required: true }]">
                        <a-input-number v-model:value="editMaterialForm.quantity" :min="1" />
                    </a-form-item>
                    <a-form-item label="Ghi chú">
                        <a-textarea v-model:value="editMaterialForm.note" :rows="2" />
                    </a-form-item>
                </a-form>
            </a-modal>

        </div>
    </AdminLayout>
</template>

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

<script setup>
import { ref, onMounted, reactive } from "vue"
import { useRoute } from "vue-router"
import { message } from "ant-design-vue"
import AdminLayout from "../../layouts/AdminLayout.vue"
import { formatDate } from "../../helpers/format"
import { REPAIR_REASON_LABELS } from "../../constant/enum"

const route = useRoute()

const repair = ref(null)
const loading = ref(false)

const availableMembers = ref([])

const submitting = ref(false)
const completeLoading = ref(false)

const completeModal = ref(false)
const addMemberModal = ref(false)
const editMemberModal = ref(false)
const addMaterialModal = ref(false)

const completeFormRef = ref()
const addMaterialFormRef = ref()
const editMaterialModal = ref(false)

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
})

const materialForm = reactive({
    name: "",
    quantity: 1,
    note: "",
})

const editMaterialForm = reactive({
    id: null,
    name: "",
    quantity: 1,
    note: "",
})

const teamColumns = [
    { title: "Tên", dataIndex: "name" },
    { title: "Phụ trách", dataIndex: "isLeader" },
    { title: "Mô tả", dataIndex: "workDescription" },
    { title: "Hành động", key: "action" },
]

const materialColumns = [
    { title: "Tên", dataIndex: "name" },
    { title: "Số lượng", dataIndex: "quantity" },
    { title: "Ghi chú", dataIndex: "note" },
    { title: "Hành động", key: "action" },
]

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


async function updateStatus(status) {
    loading.value = true
    try {
        const res = await window.api.repair.updateStatus(repair.value.id, status)
        if (!res.ok) throw new Error(res.error)

        message.success("Đã cập nhật trạng thái")
        await fetchDetail()
    } catch (err) {
        message.error(err.message)
        await fetchDetail()
    } finally {
        loading.value = false
    }
}

async function submitEditMember() {
    submitting.value = true
    try {
        const payload = {
            id: editMemberForm.id,
            repairOrderId: repair.value.id,
            isLeader: !!editMemberForm.isLeader,
            workDescription: editMemberForm.workDescription
        }
        const res = await window.api.repair.updateMember(payload)

        if (!res || !res.ok) {
            throw new Error(res?.error || "Cập nhật thất bại");
        }

        message.success("Cập nhật thành công")
        editMemberModal.value = false
        await fetchDetail()
    } catch (err) {
        message.error(err.message)
    } finally {
        submitting.value = false
    }
}

async function removeMaterial(id) {
    try {
        const res = await window.api.repair.removeMaterial(id)
        if (!res.ok) throw new Error(res.error)
        message.success("Đã xoá vật tư")
        await fetchDetail()
    } catch (err) {
        message.error(err.message)
    }
}

function openEditMaterial(record) {
    editMaterialForm.id = record.id
    editMaterialForm.name = record.name
    editMaterialForm.quantity = record.quantity
    editMaterialForm.note = record.note || ""
    editMaterialModal.value = true
}

async function submitEditMaterial() {
    if (!editMaterialForm.name) return message.warning("Nhập tên vật tư")
    submitting.value = true
    try {
        const payload = {
            name: editMaterialForm.name,
            quantity: Number(editMaterialForm.quantity),
            note: editMaterialForm.note
        }

        const res = await window.api.repair.updateMaterial(editMaterialForm.id, payload)

        if (!res.ok) throw new Error(res.error)

        message.success("Cập nhật vật tư thành công")
        editMaterialModal.value = false
        await fetchDetail()
    } catch (err) {
        message.error(err.message)
    } finally {
        submitting.value = false
    }
}

async function onComplete() {
    try {
        await completeFormRef.value.validate()
    } catch {
        return
    }

    completeLoading.value = true
    try {
        const res = await window.api.repair.complete(repair.value.id, completeForm)
        if (!res.ok) throw new Error(res.error)
        message.success("Hoàn thành")
        completeModal.value = false
        fetchDetail()
    } catch (err) {
        message.error(err.message)
    } finally {
        completeLoading.value = false
    }
}

function openAddMember() {
    addMemberModal.value = true
}

async function submitAddMember() {
    if (!memberForm.memberId) return message.warning("Chọn thành viên")
    submitting.value = true
    try {
        const payload = {
            repairOrderId: Number(repair.value.id),
            memberId: Number(memberForm.memberId),
            isLeader: !!memberForm.isLeader,
            workDescription: memberForm.workDescription
        }

        const res = await window.api.repair.assignMember(payload)

        if (res && res.ok) {
            message.success("Đã thêm thành viên")
            addMemberModal.value = false

            memberForm.memberId = null
            memberForm.isLeader = false
            memberForm.workDescription = ""
            await fetchDetail()
        } else {
            throw new Error(res?.error || "Lỗi không xác định")
        }
    } catch (err) {
        message.error(err.message)
    } finally {
        submitting.value = false
    }
}


async function removeTeamMember(id) {
    const res = await window.api.repair.removeMember(id)
    if (res.ok) {
        message.success("Đã xoá")
        fetchDetail()
    }
}

function openEditMember(record) {
    editMemberForm.id = record.id;
    editMemberForm.isLeader = !!record.isLeader;
    editMemberForm.workDescription = record.workDescription || "";
    editMemberModal.value = true;
}

function openAddMaterial() {
    addMaterialModal.value = true
}

async function onAddMaterial() {
    try { await addMaterialFormRef.value.validate() } catch { return }
    submitting.value = true
    try {
        const payload = {
            ...JSON.parse(JSON.stringify(materialForm)),
            repairOrderId: repair.value.id
        }

        const res = await window.api.repair.addMaterial(payload)
        if (!res.ok) throw new Error(res.error)

        message.success("Đã thêm vật tư")
        addMaterialModal.value = false

        Object.assign(materialForm, { name: "", quantity: 1, note: "" })
        await fetchDetail()
    } catch (err) {
        message.error(err.message)
    } finally { submitting.value = false }
}

onMounted(fetchDetail)
</script>
