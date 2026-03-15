<template>
    <AdminLayout>
        <div class="container" v-if="repair">

            <!-- HEADER -->
            <div class="header">
                <div>
                    <h1>Chi tiết sửa chữa</h1>
                    <p class="subtitle">{{ repair.licensePlate }} — {{ repair.vehicleType }}</p>
                </div>

                <div class="header-actions">
                    <a-space>
                        <a-dropdown>
                            <template #overlay>
                                <a-menu>
                                    <a-menu-item @click="openAddMember">Thêm thợ</a-menu-item>
                                    <a-menu-item @click="openAddRequiredMaterial">Thêm vật tư yêu cầu</a-menu-item>
                                    <a-menu-item @click="openAddMaterialUsed">Xuất vật tư (đã dùng)</a-menu-item>
                                </a-menu>
                            </template>
                            <a-button>Thao tác</a-button>
                        </a-dropdown>

                        <a-space>

                            <!-- Phân công -->
                            <a-button v-if="repair.status === 'pending'" @click="updateStatus('assigned')">
                                Phân công
                            </a-button>

                            <!-- Bắt đầu sửa -->
                            <a-button v-if="repair.status === 'assigned'" @click="updateStatus('repairing')">
                                Bắt đầu sửa
                            </a-button>

                            <!-- Chờ phụ tùng -->
                            <a-button v-if="repair.status === 'repairing'" @click="updateStatus('waiting_parts')">
                                Chờ phụ tùng
                            </a-button>

                            <!-- Tiếp tục sửa -->
                            <a-button v-if="repair.status === 'waiting_parts'" @click="updateStatus('repairing')">
                                Tiếp tục sửa
                            </a-button>

                            <!-- Hoàn thành -->
                            <a-button v-if="['repairing', 'waiting_parts'].includes(repair.status)" type="primary"
                                @click="completeModal = true">
                                Sửa xong
                            </a-button>

                            <!-- Trả xe -->
                            <a-button v-if="repair.status === 'completed'" @click="updateStatus('returned')">
                                Trả xe
                            </a-button>

                        </a-space>
                    </a-space>

                    <a-tag :color="statusColor(repair.status)">
                        {{ REPAIR_STATUS_LABELS[repair.status] }}
                    </a-tag>
                </div>
            </div>

            <!-- VEHICLE + BASIC INFO -->
            <div class="section-stack">

                <!-- TIMELINE (status history) -->
                <a-card title="Dòng thời gian trạng thái" bordered>
                    <a-timeline>
                        <a-timeline-item v-for="h in history" :key="h.id">
                            <div><strong>{{ REPAIR_STATUS_LABELS[h.status] }}</strong> — {{ formatDate(h.createdAt) }}
                            </div>
                            <div v-if="h.note">{{ h.note }}</div>
                            <div v-if="h.changedBy">Người cập nhật: {{ h.changedByName || h.changedBy }}</div>
                        </a-timeline-item>
                        <a-timeline-item v-if="history.length === 0">Chưa có thay đổi trạng thái</a-timeline-item>
                    </a-timeline>
                </a-card>

                <a-card title="Thông tin xe" bordered>
                    <a-descriptions :column="1" bordered>
                        <a-descriptions-item label="Biển số">{{ repair.licensePlate }}</a-descriptions-item>
                        <a-descriptions-item label="Loại xe">{{ repair.vehicleType }}</a-descriptions-item>
                        <a-descriptions-item label="Đơn vị">{{ repair.unitName }}</a-descriptions-item>
                        <a-descriptions-item label="Thời gian vào">{{ formatDate(repair.startTime)
                            }}</a-descriptions-item>
                        <a-descriptions-item label="Người giao">{{ repair.deliveredBy || "—"
                            }}</a-descriptions-item>
                        <a-descriptions-item label="Người nhận">{{ repair.receivedBy || "—" }}</a-descriptions-item>
                        <a-descriptions-item label="Tình trạng ban đầu">{{ repair.initialCondition || "—"
                            }}</a-descriptions-item>
                        <a-descriptions-item label="Lý do">
                            <a-tag :color="reasonMap[repair.repairReason]?.color || 'default'">
                                {{ reasonMap[repair.repairReason]?.text || repair.repairReason }}
                            </a-tag>
                        </a-descriptions-item>
                    </a-descriptions>
                </a-card>

                <!-- TEAM -->
                <a-card title="Tổ sửa chữa" bordered>
                    <div style="margin-bottom:8px; display:flex; gap:8px; justify-content:flex-end;">
                        <a-button size="small" @click="openAddMember">+ Thêm thành viên</a-button>
                    </div>

                    <a-table :columns="teamColumns" :data-source="repair.teamMembers" rowKey="id" bordered
                        :pagination="false">

                        <template #bodyCell="{ column, record }">

                            <!-- Leader -->
                            <template v-if="column.dataIndex === 'isLeader'">
                                <a-tag v-if="record.isLeader" color="green">Leader</a-tag>
                            </template>

                            <!-- Work start -->
                            <template v-else-if="column.dataIndex === 'workStart'">
                                {{ formatDate(record.workStart) }}
                            </template>
                            <template v-else-if="column.dataIndex === 'workEnd'">
                                {{ formatDate(record.workEnd) }}
                            </template>

                            <!-- Action -->
                            <template v-else-if="column.key === 'action'">
                                <a-space>
                                    <a-button type="link" @click="openEditMember(record)">
                                        Sửa
                                    </a-button>
                                    <a-popconfirm title="Xóa thành viên?" ok-text="Xóa" cancel-text="Hủy"
                                        @confirm="removeTeamMember(record.id)">
                                        <a-button type="link" danger>Xóa</a-button>
                                    </a-popconfirm>
                                </a-space>
                            </template>

                        </template>

                    </a-table>
                </a-card>

                <!-- REQUIRED MATERIALS -->
                <a-card title="Vật tư yêu cầu" bordered>
                    <div style="margin-bottom:8px; display:flex; gap:8px; justify-content:flex-end;">
                        <a-button size="small" @click="openAddRequiredMaterial">+ Thêm yêu cầu</a-button>
                    </div>

                    <a-table :columns="requiredMaterialColumns" :data-source="repair.requiredMaterials" rowKey="id"
                        :pagination="false" bordered>

                        <template #bodyCell="{ column, record }">

                            <!-- STATUS -->
                            <template v-if="column.dataIndex === 'status'">
                                <a-select size="small" v-model:value="record.status" style="width:120px"
                                    @change="changeRequiredStatus(record.id, $event)">
                                    <a-select-option value="waiting">Chờ kho</a-select-option>
                                    <a-select-option value="approved">Đã duyệt</a-select-option>
                                    <a-select-option value="issued">Đã cấp</a-select-option>
                                </a-select>
                            </template>

                            <!-- ACTION -->
                            <template v-else-if="column.key === 'action'">
                                <a-popconfirm title="Xóa yêu cầu?" ok-text="Xóa" cancel-text="Hủy"
                                    @confirm="removeRequiredMaterial(record.id)">
                                    <a-button danger size="small">Xóa</a-button>
                                </a-popconfirm>
                            </template>

                        </template>

                    </a-table>
                </a-card>

                <!-- USED MATERIALS -->
                <a-card title="Vật tư đã sử dụng" class="mt" bordered>
                    <div style="margin-bottom:8px; display:flex; gap:8px; justify-content:flex-end;">
                        <a-button size="small" @click="openAddMaterialUsed">+ Xuất vật tư</a-button>
                    </div>

                    <a-table :columns="usedMaterialColumns" :data-source="repair.usedMaterials" rowKey="id"
                        :pagination="false" bordered>

                        <template #bodyCell="{ column, record }">

                            <!-- PRICE -->
                            <template v-if="column.dataIndex === 'price'">
                                {{ formatPrice(record.price) }}
                            </template>

                            <!-- ACTION -->
                            <template v-else-if="column.key === 'action'">
                                <a-popconfirm title="Xóa vật tư?" ok-text="Xóa" cancel-text="Hủy"
                                    @confirm="removeUsedMaterial(record.id)">
                                    <a-button danger size="small">Xóa</a-button>
                                </a-popconfirm>
                            </template>

                        </template>

                    </a-table>
                </a-card>

            </div>

            <a-modal v-model:open="completeModal" title="Hoàn thành sửa chữa" @ok="onComplete"
                :confirm-loading="completeLoading">

                <a-form ref="completeFormRef" layout="vertical" :model="completeForm">

                    <a-form-item label="Tình trạng sau sửa" name="finalCondition"
                        :rules="[{ required: true, message: 'Nhập tình trạng sau sửa' }]">
                        <a-textarea v-model:value="completeForm.finalCondition" :rows="3" />
                    </a-form-item>

                    <a-row :gutter="12">

                        <a-col :span="12">
                            <a-form-item label="Người bàn giao" name="handoverPerson"
                                :rules="[{ required: true, message: 'Nhập người bàn giao' }]">
                                <a-input v-model:value="completeForm.handoverPerson" />
                            </a-form-item>
                        </a-col>

                        <a-col :span="12">
                            <a-form-item label="Người nhận" name="receiverPerson"
                                :rules="[{ required: true, message: 'Nhập người nhận' }]">
                                <a-input v-model:value="completeForm.receiverPerson" />
                            </a-form-item>
                        </a-col>

                    </a-row>

                </a-form>

            </a-modal>

            <!-- ADD MEMBER MODAL -->
            <a-modal v-model:open="addMemberModal" title="Thêm thành viên" @ok="submitAddMember"
                :confirm-loading="submitting">
                <a-form layout="vertical" :model="memberForm">
                    <a-form-item label="Chọn thợ" :rules="[{ required: true, message: 'Chọn thợ' }]">
                        <a-select v-model:value="memberForm.memberId" placeholder="Chọn thợ">
                            <a-select-option v-for="m in availableMembers" :key="m.id" :value="m.id">{{ m.name }} {{
                                m.rank ? ' — '
                                    + m.rank : '' }}</a-select-option>
                        </a-select>
                    </a-form-item>

                    <a-form-item label="Là tổ trưởng">
                        <a-checkbox v-model:checked="memberForm.isLeader" />
                    </a-form-item>

                    <a-form-item label="Mô tả công việc">
                        <a-textarea v-model:value="memberForm.workDescription" :rows="3" />
                    </a-form-item>
                </a-form>
            </a-modal>

            <!-- ADD REQUIRED MATERIAL MODAL -->
            <a-modal v-model:open="addReqMatModal" title="Thêm yêu cầu vật tư" @ok="submitAddRequiredMaterial"
                :confirm-loading="submitting">
                <a-form ref="reqMatFormRef" :model="reqMatForm" layout="vertical">
                    <a-form-item label="Vật tư" name="materialId" :rules="[
                        { required: true, message: 'Chọn vật tư' }
                    ]">
                        <a-select v-model:value="reqMatForm.materialId">
                            <a-select-option v-for="m in materialsList" :key="m.id" :value="m.id">
                                {{ m.name }}
                            </a-select-option>
                        </a-select>
                    </a-form-item>

                    <a-form-item label="Số lượng yêu cầu" name="requiredQuantity" :rules="[
                        { required: true, message: 'Nhập số lượng' },
                        { type: 'number', min: 1, message: 'Số lượng phải ≥ 1' }
                    ]">
                        <a-input-number v-model:value="reqMatForm.requiredQuantity" :min="1" style="width:100%" />
                    </a-form-item>

                    <a-form-item label="Ghi chú">
                        <a-textarea v-model:value="reqMatForm.note" />
                    </a-form-item>
                </a-form>
            </a-modal>

            <!-- ADD MATERIAL USED MODAL -->
            <a-modal v-model:open="addUsedMatModal" title="Xuất vật tư (đã dùng)" @ok="submitAddMaterialUsed"
                :confirm-loading="submitting">
                <a-form ref="usedMatFormRef" :model="usedMatForm" layout="vertical">
                    <a-form-item label="Vật tư" name="materialId" :rules="[
                        { required: true, message: 'Chọn vật tư' }
                    ]">
                        <a-select v-model:value="usedMatForm.materialId">
                            <a-select-option v-for="m in materialsList" :key="m.id" :value="m.id">
                                {{ m.name }}
                            </a-select-option>
                        </a-select>
                    </a-form-item>

                    <a-form-item label="Số lượng" name="quantity" :rules="[
                        { required: true, message: 'Nhập số lượng' },
                        { type: 'number', min: 1, message: 'Số lượng phải ≥ 1' }
                    ]">
                        <a-input-number v-model:value="usedMatForm.quantity" :min="1" style="width:100%" />
                    </a-form-item>

                    <a-form-item label="Giá" name="price" :rules="[
                        { type: 'number', min: 0, message: 'Giá không hợp lệ' }
                    ]">
                        <a-input-number v-model:value="usedMatForm.price" :min="0" style="width:100%" />
                    </a-form-item>

                    <a-form-item label="Nguồn">
                        <a-input v-model:value="usedMatForm.source" />
                    </a-form-item>
                </a-form>
            </a-modal>

            <a-modal v-model:open="editMemberModal" title="Sửa thành viên" @ok="submitEditMember"
                :confirm-loading="submitting">

                <a-form layout="vertical">

                    <a-form-item label="Trưởng nhóm">
                        <a-switch v-model:checked="editMemberForm.isLeader" />
                    </a-form-item>

                    <a-form-item label="Mô tả công việc">
                        <a-textarea v-model:value="editMemberForm.workDescription" :rows="3" />
                    </a-form-item>

                    <a-form-item label="Bắt đầu">
                        <a-date-picker v-model:value="editMemberForm.workStart" show-time style="width:100%" />
                    </a-form-item>

                    <a-form-item label="Kết thúc">
                        <a-date-picker v-model:value="editMemberForm.workEnd" show-time style="width:100%" />
                    </a-form-item>

                    <a-form-item label="Ghi chú kỹ thuật">
                        <a-textarea v-model:value="editMemberForm.technicalNote" :rows="3" />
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
import { reasonMap, REPAIR_STATUS_LABELS } from "../../constant/enum"
import dayjs from "dayjs"
import { formatDate } from "../../helpers/format"

const route = useRoute()

const repair = ref(null)
const history = ref([])
const loading = ref(false)

const availableMembers = ref([])
const materialsList = ref([])

const submitting = ref(false)
const completeLoading = ref(false)

const reqMatFormRef = ref()
const usedMatFormRef = ref()
const addReqMatModal = ref(false)
const addUsedMatModal = ref(false)

// const submittingRe = ref(false)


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

const reqMatForm = reactive({
    materialId: null,
    requiredQuantity: 1,
    note: "",
})

const usedMatForm = reactive({
    materialId: null,
    quantity: 1,
    price: 0,
    source: "",
})

const editMemberForm = reactive({
    id: null,
    isLeader: false,
    workDescription: "",
    workStart: null,
    workEnd: null,
    technicalNote: ""
})

/* MODALS */

const addMemberModal = ref(false)

const editMemberModal = ref(false)
const completeModal = ref(false)
const completeFormRef = ref()

/* TABLE COLUMNS */

const teamColumns = [
    { title: "Tên", dataIndex: "name" },
    // { title: "Cấp bậc", dataIndex: "rank" },
    // { title: "Chức vụ", dataIndex: "position" },
    { title: "Trưởng nhóm", dataIndex: "isLeader" },
    { title: "Mô tả công việc", dataIndex: "workDescription" },
    { title: "Thời gian bắt đầu", dataIndex: "workStart" },
    { title: "Thời gian kết thúc", dataIndex: "workEnd" },
    { title: "Hành động", key: "action" },
]

const requiredMaterialColumns = [
    { title: "Vật tư", dataIndex: "name" },
    { title: "Số lượng yêu cầu", dataIndex: "requiredQuantity" },
    { title: "Trạng thái", dataIndex: "status" },
    { title: "Ghi chú", dataIndex: "note" },
    { title: "Hành động", key: "action" },
]

const usedMaterialColumns = [
    { title: "Vật tư", dataIndex: "name" },
    { title: "Số lượng", dataIndex: "quantity" },
    { title: "Giá", dataIndex: "price" },
    { title: "Nguồn", dataIndex: "source" },
    { title: "Hành động", key: "action" },
]


const formatPrice = (p) => {
    if (!p) return ""
    return new Intl.NumberFormat("vi-VN").format(p) + " đ"
}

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

/* FETCH DETAIL */

async function fetchDetail() {
    loading.value = true

    try {

        const res = await window.api.repair.getDetail(route.params.id)

        if (!res.ok) throw new Error(res.error)

        repair.value = res.data

        completeForm.finalCondition = repair.value.finalCondition || ""
        completeForm.handoverPerson = repair.value.handoverPerson || ""
        completeForm.receiverPerson = repair.value.receiverPerson || ""

        /* HISTORY */
        const h = await window.api.repair.getHistory(Number(route.params.id))
        if (h?.ok) history.value = h.data

        /* MEMBERS */

        const members = await window.api.repair.listTeamMembers()

        if (members?.ok) availableMembers.value = members.data

        /* MATERIALS */

        const mats = await window.api.repair.listMaterials()

        if (mats?.ok) materialsList.value = mats.data

    }

    catch (err) {

        message.error(err.message || "Không tải được chi tiết sửa")

    }

    loading.value = false

}

/* ADD MEMBER */

function openAddMember() {

    memberForm.memberId = null
    memberForm.isLeader = false
    memberForm.workDescription = ""

    addMemberModal.value = true
}

async function submitAddMember() {

    if (!memberForm.memberId) {

        message.warning("Chọn thành viên")

        return
    }

    submitting.value = true

    try {

        const res = await window.api.repair.assignMember({
            repairOrderId: repair.value.id,
            memberId: memberForm.memberId,
            isLeader: memberForm.isLeader,
            workDescription: memberForm.workDescription,
        })

        if (!res.ok) throw new Error(res.error)

        message.success("Đã thêm thành viên")

        addMemberModal.value = false

        await fetchDetail()

    }

    catch (err) {

        message.error(err.message)

    }

    submitting.value = false
}

/* REQUIRED MATERIAL */

async function changeRequiredStatus(id, status) {

    try {

        const res = await window.api.repair.updateRequiredMaterialStatus({
            id,
            status
        })

        if (!res.ok) throw new Error(res.error)

        message.success("Cập nhật trạng thái")

        await fetchDetail()

    }

    catch (err) {

        message.error(err.message)

    }
}

async function removeRequiredMaterial(id) {

    try {

        const res = await window.api.repair.removeRequiredMaterial(id)

        if (!res.ok) throw new Error(res.error)

        message.success("Đã xóa")

        await fetchDetail()

    }

    catch (err) {

        message.error(err.message)

    }
}

/* USED MATERIAL */


function openAddMaterialUsed() {

    usedMatForm.materialId = null
    usedMatForm.quantity = 1
    usedMatForm.price = 0
    usedMatForm.source = ""

    addUsedMatModal.value = true
}

async function submitAddMaterialUsed() {

    try {

        await usedMatFormRef.value.validate()

    } catch {

        return
    }

    submitting.value = true

    try {

        const res = await window.api.repair.addMaterialUsed({
            repairOrderId: repair.value.id,
            materialId: usedMatForm.materialId,
            quantity: usedMatForm.quantity,
            price: usedMatForm.price,
            source: usedMatForm.source
        })

        if (!res.ok) throw new Error(res.error)

        message.success("Đã xuất vật tư")

        addUsedMatModal.value = false

        await fetchDetail()

    }

    catch (err) {

        message.error(err.message)

    }

    submitting.value = false
}

async function removeUsedMaterial(id) {

    try {

        const res = await window.api.repair.removeUsedMaterial(id)

        if (!res.ok) throw new Error(res.error)

        message.success("Đã xóa vật tư")

        await fetchDetail()

    }

    catch (err) {

        message.error(err.message)

    }
}

async function updateStatus(status) {

    try {

        const res = await window.api.repair.updateStatus(
            repair.value.id,
            status,
            "",
            null
        )

        if (!res.ok) throw new Error(res.error)

        message.success("Đã cập nhật trạng thái")

        await fetchDetail()

    }

    catch (err) {

        message.error(err.message)

    }

}
function openAddRequiredMaterial() {

    reqMatForm.materialId = null
    reqMatForm.requiredQuantity = 1
    reqMatForm.note = ""

    addReqMatModal.value = true
}

async function submitAddRequiredMaterial() {

    try {

        await reqMatFormRef.value.validate()

    } catch {

        return
    }

    submitting.value = true

    try {

        const res = await window.api.repair.addRequiredMaterial({
            repairOrderId: repair.value.id,
            materialId: reqMatForm.materialId,
            requiredQuantity: reqMatForm.requiredQuantity,
            note: reqMatForm.note
        })

        if (!res.ok) throw new Error(res.error)

        message.success("Đã thêm yêu cầu vật tư")

        addReqMatModal.value = false

        await fetchDetail()

    }

    catch (err) {

        message.error(err.message)

    }

    submitting.value = false
}



async function removeTeamMember(id) {

    try {

        const res = await window.api.repair.removeMember(id)

        if (!res.ok) throw new Error(res.error)

        message.success("Đã xoá thành viên")

        await fetchDetail()

    }

    catch (err) {

        message.error(err.message)

    }

}

function openEditMember(record) {

    console.log(record, 'recc')
    editMemberForm.id = record.id
    editMemberForm.isLeader = record.isLeader
    editMemberForm.workDescription = record.workDescription || ""
    editMemberForm.workStart = record.workStart
        ? dayjs(record.workStart)
        : null
    editMemberForm.workEnd = record.workEnd
        ? dayjs(record.workEnd)
        : null
    editMemberForm.technicalNote = record.technicalNote || ""
    editMemberModal.value = true
}

async function submitEditMember() {

    submitting.value = true

    try {

        const res = await window.api.repair.updateMember({
            id: editMemberForm.id,
            isLeader: editMemberForm.isLeader,
            workDescription: editMemberForm.workDescription,

            workStart: editMemberForm.workStart
                ? editMemberForm.workStart.valueOf()
                : null,

            workEnd: editMemberForm.workEnd
                ? editMemberForm.workEnd.valueOf()
                : null,

            technicalNote: editMemberForm.technicalNote
        })

        if (!res.ok) throw new Error(res.error)

        message.success("Đã cập nhật thành viên")

        editMemberModal.value = false

        await fetchDetail()

    } catch (err) {

        message.error(err.message)

    }

    submitting.value = false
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
            { ...completeForm }
        )

        if (!res.ok) throw new Error(res.error)

        message.success("Hoàn thành sửa chữa")

        completeModal.value = false

        await fetchDetail()

    } catch (err) {

        message.error(err.message)

    }

    completeLoading.value = false
}

/* INIT */

onMounted(fetchDetail)

</script>

<style scoped>
.container {
    padding: 20px;
}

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