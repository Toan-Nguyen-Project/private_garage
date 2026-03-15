<template>
    <AdminLayout>
        <div class="container">

            <!-- HEADER -->
            <div class="header">
                <div>
                    <h1>Tiếp nhận xe sửa chữa</h1>
                    <p class="subtitle">Tạo phiếu sửa chữa mới</p>
                </div>

                <a-button type="dashed" @click="openCreateVehicle">
                    + Thêm xe mới
                </a-button>
            </div>

            <a-card>

                <a-form layout="vertical" :model="form" @finish="submitForm">
                    <a-row :gutter="16">
                        <!-- VEHICLE -->
                        <a-col :span="12">
                            <a-form-item label="Xe" name="vehicleId" :rules="[
                                { required: true, message: 'Chọn xe', trigger: 'change' }
                            ]">
                                <a-select v-model:value="form.vehicleId" show-search placeholder="Chọn xe"
                                    :filter-option="false" :loading="vehicleLoading" @search="debouncedSearch">
                                    <a-select-option v-for="v in vehicles" :key="v.id" :value="v.id">
                                        {{ v.licensePlate }} - {{ v.vehicleType }}
                                    </a-select-option>
                                </a-select>
                            </a-form-item>
                        </a-col>

                        <!-- RECEIVED BY -->
                        <a-col :span="12">
                            <a-form-item label="Người nhận xe" name="receivedBy"
                                :rules="[{ required: true, message: 'Nhập người nhận xe' }]">
                                <a-input v-model:value="form.receivedBy" placeholder="Nhập tên người nhận" />
                            </a-form-item>

                        </a-col>

                        <a-col :span="12">
                            <a-form-item label="Người giao xe" name="deliveredBy"
                                :rules="[{ required: true, message: 'Nhập người giao xe' }]">
                                <a-input v-model:value="form.deliveredBy" placeholder="Nhập tên người giao" />
                            </a-form-item>
                        </a-col>

                        <!-- START TIME -->
                        <a-col :span="12">
                            <a-form-item label="Thời gian tiếp nhận">
                                <a-date-picker v-model:value="form.startTime" show-time style="width:100%" />
                            </a-form-item>

                        </a-col>

                    </a-row>

                    <!-- REPAIR REASON -->
                    <a-form-item label="Lý do" name="repairReason" :rules="[
                        { required: true, message: 'Chọn lý do', trigger: 'change' }
                    ]">
                        <a-radio-group v-model:value="form.repairReason">
                            <a-radio value="repair">Sửa chữa</a-radio>
                            <a-radio value="maintenance">Bảo dưỡng định kỳ</a-radio>
                            <a-radio value="emergency">Đột xuất</a-radio>
                        </a-radio-group>
                    </a-form-item>

                    <!-- INITIAL CONDITION -->
                    <a-form-item label="Tình trạng ban đầu">

                        <a-textarea v-model:value="form.initialCondition" :rows="3"
                            placeholder="Mô tả tình trạng xe khi vào xưởng" />

                    </a-form-item>

                    <!-- BUTTON -->
                    <div class="actions">

                        <a-button type="primary" html-type="submit" :loading="loading">
                            Tạo phiếu sửa
                        </a-button>

                        <a-button @click="resetForm">
                            Làm lại
                        </a-button>

                    </div>

                </a-form>

            </a-card>

        </div>
    </AdminLayout>
</template>

<script setup>

import { ref, onMounted } from "vue"
import { useRouter } from "vue-router"
import { message } from "ant-design-vue"
import dayjs from "dayjs"

import AdminLayout from "../../layouts/AdminLayout.vue"

const router = useRouter()

const loading = ref(false)
const vehicleLoading = ref(false)

const vehicles = ref([])

/*
|--------------------------------------------------------------------------
| FORM
|--------------------------------------------------------------------------
*/

const form = ref({

    vehicleId: null,

    repairReason: "",

    initialCondition: "",

    receivedBy: "",

    deliveredBy: "",

    startTime: dayjs()

})

/*
|--------------------------------------------------------------------------
| FETCH VEHICLES
|--------------------------------------------------------------------------
*/

const fetchVehicles = async (keyword = "") => {

    vehicleLoading.value = true

    try {

        const res = await window.api.vehicle.list({
            keyword,
            pageSize: 20
        })

        if (!res.ok) throw new Error(res.error)

        vehicles.value = res.data.data

    } catch (err) {

        message.error(err.message)

    }

    vehicleLoading.value = false

}

/*
|--------------------------------------------------------------------------
| DEBOUNCE SEARCH
|--------------------------------------------------------------------------
*/

let timer

const debouncedSearch = (keyword) => {

    clearTimeout(timer)

    timer = setTimeout(() => {

        fetchVehicles(keyword)

    }, 400)

}

/*
|--------------------------------------------------------------------------
| CREATE VEHICLE
|--------------------------------------------------------------------------
*/

const openCreateVehicle = () => {

    router.push("/vehicles/create")

}

/*
|--------------------------------------------------------------------------
| SUBMIT
|--------------------------------------------------------------------------
*/

const submitForm = async () => {

    loading.value = true

    try {

        const payload = {

            ...form.value,

            startTime: form.value.startTime
                ? form.value.startTime.toDate()
                : undefined

        }

        const res = await window.api.repair.createIntake(payload)

        if (!res.ok) throw new Error(res.error)

        message.success("Tạo phiếu sửa thành công")

        router.push(`/repairs/${res.data.id}`)

    } catch (err) {

        message.error(err.message)

    }

    loading.value = false

}

/*
|--------------------------------------------------------------------------
| RESET
|--------------------------------------------------------------------------
*/

const resetForm = () => {

    form.value = {

        vehicleId: null,

        repairReason: "",

        initialCondition: "",

        receivedBy: "",

        deliveredBy: "",

        startTime: dayjs()

    }

}

/*
|--------------------------------------------------------------------------
| INIT
|--------------------------------------------------------------------------
*/

onMounted(() => {

    fetchVehicles()

})

</script>

<style scoped>
.container {
    padding: 24px;
    max-width: 900px;
}

.header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 20px;
}

.subtitle {
    color: #888;
}

.actions {
    margin-top: 10px;
    display: flex;
    gap: 10px;
}
</style>