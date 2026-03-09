<script setup>
import { ref, reactive, onMounted, computed, toRaw } from "vue"
import { useRoute, useRouter } from "vue-router"
import { message } from "ant-design-vue"
import AdminLayout from "../../layouts/AdminLayout.vue"
import { REPAIR_REASON_LABELS, REPAIR_STATUS_LABELS } from "../../constant/enum"
import { formatDate } from "../../helpers/format"

const route = useRoute()
const router = useRouter()
const repairId = Number(route.params.id)

/* ---------------- STATE ---------------- */

const loading = ref(false)

const repair = ref(null)
const tasks = ref([])

const teams = ref([])
const materials = ref([])

const taskMaterials = ref([])

const taskModal = ref(false)
const materialModal = ref(false)

const editingTask = ref(null)
const selectedTask = ref(null)

/* ---------------- FORMS ---------------- */

const taskForm = reactive({
    title: "",
    description: "",
    teamId: null,
    status: "pending"
})

const materialForm = reactive({
    materialId: null,
    quantity: 1
})

const finishForm = reactive({
    finalCondition: "",
    exitCommander: "",
    exitReceiver: "",
    exitTime: null
})

/* ---------------- LOAD DATA ---------------- */

const loadRepair = async () => {

    loading.value = true

    try {
            console.log(repairId,'id')
        const res = await window.api.repair.getRepairDetail(repairId)
        console.log(res.data)
        if (!res.ok) throw new Error(res.error)

        repair.value = res.data

    } catch (err) {

        message.error(err.message)

    } finally {

        loading.value = false

    }

}

const loadTasks = async () => {

    const res = await window.api.repairTask.list({
        repairOrderId: repairId
    })

    if (res.ok) tasks.value = res.data

}

const loadTeams = async () => {

    const res = await window.api.team.list({
        page: 1,
        pageSize: 100
    })

    if (res.ok) teams.value = res.data.data

}

const loadMaterials = async () => {

    const res = await window.api.material.list({
        page: 1,
        pageSize: 100
    })

    if (res.ok) materials.value = res.data.data

}

/* ---------------- TASK MATERIAL ---------------- */

const loadTaskMaterials = async () => {

    if (!selectedTask.value) return

    const res = await window.api.repairTaskMaterial.list({
        repairTaskId: selectedTask.value.id
    })

    if (res.ok) taskMaterials.value = res.data

}

/* ---------------- STEPS ---------------- */

const currentStep = computed(() => {

    const map = {
        pending: 0,
        assigned: 1,
        repairing: 2,
        waiting_parts: 3,
        completed: 4,
        returned: 5
    }

    return map[repair.value?.status] ?? 0

})

/* ---------------- TASK CRUD ---------------- */

const openCreateTask = () => {

    editingTask.value = null

    Object.assign(taskForm, {
        title: "",
        description: "",
        teamId: null,
        status: "pending"
    })

    taskModal.value = true

}

const editTask = (task) => {

    editingTask.value = task

    Object.assign(taskForm, {
        title: task.title,
        description: task.description,
        teamId: task.team?.id || null,
        status: task.status
    })

    taskModal.value = true

}

const saveTask = async () => {

    try {

        let res

        const payload = {
            ...toRaw(taskForm),
            repairOrderId: repairId
        }

        if (editingTask.value) {

            res = await window.api.repairTask.update(
                editingTask.value.id,
                payload
            )

        } else {

            res = await window.api.repairTask.create(payload)

        }

        if (!res.ok) throw new Error(res.error)

        message.success("Lưu công việc thành công")

        taskModal.value = false

        loadTasks()

    } catch (err) {

        message.error(err.message)

    }

}

const deleteTask = async (id) => {

    try {

        const res = await window.api.repairTask.delete(id)

        if (!res.ok) throw new Error(res.error)

        message.success("Đã xoá")

        loadTasks()

    } catch (err) {

        message.error(err.message)

    }

}

/* ---------------- MATERIAL ---------------- */

const openMaterials = async (task) => {

    selectedTask.value = task

    materialForm.materialId = null
    materialForm.quantity = 1

    await loadTaskMaterials()

    materialModal.value = true

}

const addMaterial = async () => {

    try {

        const res = await window.api.repairTaskMaterial.add({
            repairTaskId: selectedTask.value.id,
            ...materialForm
        })

        if (!res.ok) throw new Error(res.error)

        message.success("Đã thêm phụ tùng")

        materialForm.materialId = null
        materialForm.quantity = 1

        await loadTaskMaterials()

        loadTasks()

    } catch (err) {

        message.error(err.message)

    }

}

const removeMaterial = async (id) => {

    const res = await window.api.repairTaskMaterial.remove(id)

    if (res.ok) {

        await loadTaskMaterials()

        loadTasks()

    }

}

/* ---------------- PROGRESS ---------------- */

const taskProgress = computed(() => {

    if (!tasks.value.length) return 0

    const done = tasks.value.filter(
        t => t.status === "done"
    ).length

    return Math.round(done / tasks.value.length * 100)

})

/* ---------------- COMPLETE ---------------- */

const completeRepair = async () => {

    if (tasks.value.some(t => t.status !== "done")) {

        message.warning("Còn công việc chưa hoàn thành")

        return

    }

    try {

        const payload = {
            ...finishForm,
            exitTime: finishForm.exitTime?.format(
                "YYYY-MM-DD HH:mm:ss"
            )
        }

        const res = await window.api.repair.completeRepair(
            repairId,
            payload
        )

        if (!res.ok) throw new Error(res.error)

        message.success("Hoàn tất sửa chữa")

        router.push("/repairs")

    } catch (err) {

        message.error(err.message)

    }

}

onMounted(() => {

    loadRepair()
    loadTasks()
    loadTeams()
    loadMaterials()

})
</script>

<template>

    <AdminLayout>

        <h2 class="page-title">
            CHI TIẾT PHIẾU SỬA CHỮA
        </h2>

        <a-spin :spinning="loading">

            <!-- I. THÔNG TIN XE -->

            <a-card title="I. THÔNG TIN XE" class="section-card">

                <a-row :gutter="16">

                    <a-col :span="8">
                        <strong>Biển số</strong>
                        <div>{{ repair?.vehicle?.licensePlate }}</div>
                    </a-col>

                    <a-col :span="8">
                        <strong>Loại xe</strong>
                        <div>{{ repair?.vehicle?.vehicleType }}</div>
                    </a-col>

                    <a-col :span="8">
                        <strong>Đơn vị</strong>
                        <div>{{ repair?.vehicle?.unitName }}</div>
                    </a-col>

                </a-row>

                <a-row :gutter="16" style="margin-top:16px">

                    <a-col :span="8">
                        <strong>Thời gian vào</strong>
                        <div>{{ formatDate(repair?.entryTime) }}</div>
                    </a-col>

                    <a-col :span="8">
                        <strong>Lý do</strong>
                        <a-tag>{{ REPAIR_REASON_LABELS[repair?.reason] }}</a-tag>
                    </a-col>

                    <a-col :span="8">
                        <strong>Trạng thái</strong>
                        <a-tag>{{ REPAIR_STATUS_LABELS[repair?.status] }}</a-tag>
                    </a-col>

                </a-row>

            </a-card>

            <!-- II. TIẾN TRÌNH -->

            <a-card title="II. TIẾN TRÌNH SỬA CHỮA" class="section-card">

                <a-steps :current="currentStep">

                    <a-step title="Tiếp nhận xe" />
                    <a-step title="Phân công" />
                    <a-step title="Đang sửa" />
                    <a-step title="Chờ phụ tùng" />
                    <a-step title="Hoàn tất" />
                    <a-step title="Đã trả xe" />

                </a-steps>

            </a-card>

            <!-- III. TASK -->

            <a-card title="III. CÔNG VIỆC SỬA CHỮA" class="section-card">

                <a-progress :percent="taskProgress" style="margin-bottom:20px" />

                <a-button type="dashed" @click="openCreateTask" style="margin-bottom:20px">
                    + Thêm công việc
                </a-button>

                <a-table :dataSource="tasks" rowKey="id" :pagination="false">

                    <a-table-column title="Công việc" dataIndex="title" />

                    <a-table-column title="Tổ sửa">

                        <template #default="{ record }">
                            {{ record.team?.name }}
                        </template>

                    </a-table-column>

                    <a-table-column title="Trạng thái">

                        <template #default="{ record }">

                            <a-tag v-if="record.status === 'pending'">
                                Chưa làm
                            </a-tag>

                            <a-tag color="blue" v-else-if="record.status === 'doing'">
                                Đang làm
                            </a-tag>

                            <a-tag color="orange" v-else-if="record.status === 'waiting_parts'">
                                Chờ phụ tùng
                            </a-tag>

                            <a-tag color="green" v-else-if="record.status === 'done'">
                                Hoàn thành
                            </a-tag>

                        </template>

                    </a-table-column>

                    <a-table-column title="Phụ tùng">

                        <template #default="{ record }">

                            <a-button type="link" @click="openMaterials(record)">
                                {{ record.materialCount }} loại
                            </a-button>

                        </template>

                    </a-table-column>

                    <a-table-column title="">

                        <template #default="{ record }">

                            <a-space>

                                <a-button size="small" @click="editTask(record)">
                                    Sửa
                                </a-button>

                                <a-popconfirm title="Xoá công việc?" @confirm="deleteTask(record.id)">

                                    <a-button danger size="small">
                                        Xoá
                                    </a-button>

                                </a-popconfirm>

                            </a-space>

                        </template>

                    </a-table-column>

                </a-table>

            </a-card>

            <!-- IV. HOÀN TẤT -->

            <a-card title="IV. HOÀN TẤT SỬA CHỮA" class="section-card">

                <a-form :model="finishForm" layout="vertical" @finish="completeRepair">

                    <a-form-item label="Tình trạng sau sửa">

                        <a-textarea v-model:value="finishForm.finalCondition" />

                    </a-form-item>

                    <a-row :gutter="16">

                        <a-col :span="8">

                            <a-form-item label="Chỉ huy giao xe">

                                <a-input v-model:value="finishForm.exitCommander" />

                            </a-form-item>

                        </a-col>

                        <a-col :span="8">

                            <a-form-item label="Người nhận xe">

                                <a-input v-model:value="finishForm.exitReceiver" />

                            </a-form-item>

                        </a-col>

                        <a-col :span="8">

                            <a-form-item label="Thời gian ra xưởng">

                                <a-date-picker show-time style="width:100%" v-model:value="finishForm.exitTime" />

                            </a-form-item>

                        </a-col>

                    </a-row>

                    <div class="action-bar">

                        <a-button type="primary" html-type="submit">
                            HOÀN TẤT SỬA CHỮA
                        </a-button>

                    </div>

                </a-form>

            </a-card>

        </a-spin>

    </AdminLayout>

    <!-- MODAL TASK -->

    <a-modal v-model:open="taskModal" title="Công việc sửa chữa" @ok="saveTask" ok-text="Lưu" cancel-text="Huỷ">

        <a-form layout="vertical">

            <a-form-item label="Tên công việc">
                <a-input v-model:value="taskForm.title" />
            </a-form-item>

            <a-form-item label="Mô tả">
                <a-textarea v-model:value="taskForm.description" />
            </a-form-item>

            <a-form-item label="Tổ sửa">

                <a-select v-model:value="taskForm.teamId" allow-clear>

                    <a-select-option v-for="t in teams" :key="t.id" :value="t.id">
                        {{ t.name }}
                    </a-select-option>

                </a-select>

            </a-form-item>

            <a-form-item label="Trạng thái">

                <a-select v-model:value="taskForm.status">

                    <a-select-option value="pending">
                        Chưa làm
                    </a-select-option>

                    <a-select-option value="doing">
                        Đang làm
                    </a-select-option>

                    <a-select-option value="waiting_parts">
                        Chờ phụ tùng
                    </a-select-option>

                    <a-select-option value="done">
                        Hoàn thành
                    </a-select-option>

                </a-select>

            </a-form-item>

        </a-form>

    </a-modal>

    <!-- MODAL MATERIAL -->

    <a-modal v-model:open="materialModal" title="Phụ tùng sử dụng" :footer="null">

        <a-space style="margin-bottom:16px">

            <a-select v-model:value="materialForm.materialId" style="width:220px" placeholder="Chọn phụ tùng" :options="materials.map(m => ({
                value: m.id,
                label: `${m.name} (${m.quantity} ${m.unit})${m.quantity === 0 ? ' - hết' : ''}`
            }))" />

            <a-input-number v-model:value="materialForm.quantity" :min="1" />

            <a-button type="primary" @click="addMaterial">
                Thêm
            </a-button>

        </a-space>

        <a-table :dataSource="taskMaterials" rowKey="id" :pagination="false">

            <a-table-column title="Tên">

                <template #default="{ record }">
                    {{ record.name }}
                </template>

            </a-table-column>

            <a-table-column title="Số lượng">

                <template #default="{ record }">
                    {{ record.quantityUsed }} / {{ record.quantityRequired }}
                </template>

            </a-table-column>

            <a-table-column title="Thiếu">

                <template #default="{ record }">

                    <span v-if="record.quantityUsed < record.quantityRequired" style="color:#fa8c16">
                        Thiếu {{ record.quantityRequired - record.quantityUsed }}
                    </span>

                    <span v-else style="color:green">
                        Đủ
                    </span>

                </template>

            </a-table-column>

            <a-table-column>

                <template #default="{ record }">

                    <a-popconfirm title="Xoá?" @confirm="removeMaterial(record.id)">

                        <a-button danger size="small">
                            Xoá
                        </a-button>

                    </a-popconfirm>

                </template>

            </a-table-column>

        </a-table>

    </a-modal>

</template>

<style scoped>
.page-title {
    font-size: 22px;
    font-weight: 600;
    margin-bottom: 20px;
}

.section-card {
    margin-bottom: 20px;
}

.action-bar {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
}
</style>