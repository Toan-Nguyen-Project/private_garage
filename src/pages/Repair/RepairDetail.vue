<template>
    <AdminLayout>
        <div class="container" v-if="repair">

            <!-- HEADER -->
            <div class="header">
                <div>
                    <h1>Chi tiết sửa chữa</h1>
                    <p class="subtitle">
                        {{ repair.licensePlate }} - {{ repair.vehicleType }}
                    </p>
                </div>

                <a-tag :color="statusColor(repair.status)">
                    {{ repair.status }}
                </a-tag>
            </div>

            <!-- VEHICLE INFO -->
            <a-card title="Thông tin xe" class="mb">
                <a-descriptions :column="2" bordered>

                    <a-descriptions-item label="Biển số">
                        {{ repair.licensePlate }}
                    </a-descriptions-item>

                    <a-descriptions-item label="Loại xe">
                        {{ repair.vehicleType }}
                    </a-descriptions-item>

                    <a-descriptions-item label="Đơn vị">
                        {{ repair.unitName }}
                    </a-descriptions-item>

                    <a-descriptions-item label="Thời gian vào">
                        {{ formatDate(repair.startTime) }}
                    </a-descriptions-item>

                    <a-descriptions-item label="Người giao">
                        {{ repair.deliveredBy }}
                    </a-descriptions-item>

                    <a-descriptions-item label="Người nhận">
                        {{ repair.receivedBy }}
                    </a-descriptions-item>

                    <a-descriptions-item label="Tình trạng ban đầu" :span="2">
                        {{ repair.initialCondition }}
                    </a-descriptions-item>

                </a-descriptions>
            </a-card>

            <!-- TEAM -->
            <a-card title="Tổ sửa chữa" class="mb">

                <a-table :columns="teamColumns" :data-source="repair.teamMembers" rowKey="id" bordered
                    :pagination="false" />

            </a-card>

            <!-- REQUIRED MATERIAL -->
            <a-card title="Vật tư yêu cầu" class="mb">

                <a-table :columns="requiredMaterialColumns" :data-source="repair.requiredMaterials" rowKey="id" bordered
                    :pagination="false" />

            </a-card>

            <!-- USED MATERIAL -->
            <a-card title="Vật tư đã sử dụng" class="mb">

                <a-table :columns="usedMaterialColumns" :data-source="repair.usedMaterials" rowKey="id" bordered
                    :pagination="false" />

            </a-card>

            <!-- COMPLETE -->
            <a-card title="Hoàn thành sửa chữa">

                <a-form layout="vertical">

                    <a-form-item label="Tình trạng sau sửa">
                        <a-textarea v-model:value="finalCondition" />
                    </a-form-item>

                    <a-form-item label="Người bàn giao">
                        <a-input v-model:value="handoverPerson" />
                    </a-form-item>

                    <a-form-item label="Người nhận">
                        <a-input v-model:value="receiverPerson" />
                    </a-form-item>

                    <a-button type="primary" @click="completeRepair">
                        Hoàn thành sửa chữa
                    </a-button>

                </a-form>

            </a-card>

        </div>
    </AdminLayout>
</template>

<script setup>
import { ref, onMounted } from "vue"
import { useRoute } from "vue-router"
import { message } from "ant-design-vue"

import AdminLayout from "../../layouts/AdminLayout.vue"

const route = useRoute()

const repair = ref(null)

const finalCondition = ref("")
const handoverPerson = ref("")
const receiverPerson = ref("")

/*
|--------------------------------------------------------------------------
| TABLE COLUMNS
|--------------------------------------------------------------------------
*/

const teamColumns = [
    {
        title: "Tên",
        dataIndex: "name",
    },
    {
        title: "Cấp bậc",
        dataIndex: "rank",
    },
    {
        title: "Chức vụ",
        dataIndex: "position",
    },
    {
        title: "Trưởng nhóm",
        dataIndex: "isLeader",
        customRender: ({ text }) => (text ? "✔" : ""),
    },
]

const requiredMaterialColumns = [
    {
        title: "Vật tư",
        dataIndex: "name",
    },
    {
        title: "Số lượng yêu cầu",
        dataIndex: "requiredQuantity",
    },
    {
        title: "Trạng thái",
        dataIndex: "status",
    },
]

const usedMaterialColumns = [
    {
        title: "Vật tư",
        dataIndex: "name",
    },
    {
        title: "Số lượng",
        dataIndex: "quantity",
    },
    {
        title: "Giá",
        dataIndex: "price",
    },
    {
        title: "Nguồn",
        dataIndex: "source",
    },
]

/*
|--------------------------------------------------------------------------
| FETCH DATA
|--------------------------------------------------------------------------
*/

const fetchData = async () => {

    try {

        const res = await window.api.repair.getDetail(route.params.id)

        if (!res.ok) throw new Error(res.error)

        repair.value = res.data

    } catch (err) {

        message.error(err.message)

    }

}

/*
|--------------------------------------------------------------------------
| COMPLETE REPAIR
|--------------------------------------------------------------------------
*/

const completeRepair = async () => {

    try {

        const res = await window.api.repair.complete(
            repair.value.id,
            {
                finalCondition: finalCondition.value,
                handoverPerson: handoverPerson.value,
                receiverPerson: receiverPerson.value
            }
        )

        if (!res.ok) throw new Error(res.error)

        message.success("Hoàn thành sửa chữa")

        fetchData()

    } catch (err) {

        message.error(err.message)

    }

}

/*
|--------------------------------------------------------------------------
| STATUS COLOR
|--------------------------------------------------------------------------
*/

const statusColor = (status) => {

    const map = {
        waiting: "orange",
        repairing: "blue",
        completed: "green",
    }

    return map[status] || "default"

}

/*
|--------------------------------------------------------------------------
| FORMAT DATE
|--------------------------------------------------------------------------
*/

const formatDate = (d) => {

    if (!d) return ""

    return new Date(d).toLocaleString()

}

onMounted(fetchData)

</script>

<style scoped>
.container {
    padding: 20px;
}

.header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 20px;
}

.subtitle {
    color: #888;
}

.mb {
    margin-bottom: 20px;
}
</style>