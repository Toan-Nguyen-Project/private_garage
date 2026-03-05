<script setup>
import { reactive, ref, onMounted } from "vue";
import { message } from "ant-design-vue";
import AdminLayout from "../../layouts/AdminLayout.vue";
import { useRouter } from "vue-router";

const router = useRouter();
const loading = ref(false);

const vehicles = ref([]);

const formState = reactive({
    vehicleId: null,

    entryTime: null,
    entryDeliverer: "",
    entryCommander: "",

    reason: "",
    initialCondition: "",
});

onMounted(async () => {
    const res = await window.api.vehicle.getVehicles();
    console.log(res)
    vehicles.value = res.data || [];
});

const onVehicleChange = (vehicleId) => {
    const vehicle = vehicles.value.find(v => v.id === vehicleId);

    if (!vehicle) return;

    formState.licensePlate = vehicle.licensePlate;
    formState.vehicleType = vehicle.vehicleType;
    formState.unitName = vehicle.unitName;
};

const onSubmit = async () => {
    try {
        loading.value = true;

        console.log(formState.entryTime)
        console.log(typeof formState.entryTime)

        const payload = {
            ...formState,
            entryTime: formState.entryTime?.format("YYYY-MM-DD HH:mm:ss")
        };

        const res = await window.api.repair.createVehicleIntake(payload);

        if (!res.ok) throw new Error(res.error);

        message.success("Tiếp nhận xe thành công");

        router.push("/entry");
    } catch (err) {
        message.error(err.message || "Có lỗi xảy ra");
    } finally {
        loading.value = false;
    }
};
</script>

<template>
    <AdminLayout>

        <h2 class="page-title">
            PHIẾU TIẾP NHẬN XE VÀO XƯỞNG
        </h2>

        <a-form :model="formState" layout="vertical" class="form" @finish="onSubmit">

            <!-- I. THÔNG TIN XE -->
            <a-card title="I. THÔNG TIN XE & ĐƠN VỊ" class="section-card">

                <a-row :gutter="16">

                    <a-col :span="12">
                        <a-form-item label="Biển số xe" name="vehicleId"
                            :rules="[{ required: true, message: 'Chọn xe' }]">

                            <a-select v-model:value="formState.vehicleId" placeholder="Chọn xe"
                                @change="onVehicleChange">

                                <a-select-option v-for="v in vehicles" :key="v.id" :value="v.id">
                                    {{ v.licensePlate }}
                                </a-select-option>

                            </a-select>

                        </a-form-item>
                    </a-col>

                    <a-col :span="12">
                        <a-form-item label="Loại xe">
                            <a-input v-model:value="formState.vehicleType" disabled />
                        </a-form-item>
                    </a-col>

                </a-row>

                <a-row :gutter="16">

                    <a-col :span="12">
                        <a-form-item label="Đơn vị">
                            <a-input v-model:value="formState.unitName" disabled />
                        </a-form-item>
                    </a-col>

                    <a-col :span="12">
                        <a-form-item label="Thời gian vào xưởng" name="entryTime"
                            :rules="[{ required: true, message: 'Chọn thời gian' }]">

                            <a-date-picker v-model:value="formState.entryTime" show-time style="width:100%" />

                        </a-form-item>
                    </a-col>

                </a-row>

            </a-card>

            <!-- II. NHÂN SỰ -->
            <a-card title="II. NHÂN SỰ" class="section-card">

                <a-row :gutter="16">

                    <a-col :span="12">
                        <a-form-item label="Người giao xe" name="entryDeliverer"
                            :rules="[{ required: true, message: 'Nhập người giao' }]">
                            <a-input v-model:value="formState.entryDeliverer" />
                        </a-form-item>
                    </a-col>

                    <a-col :span="12">
                        <a-form-item label="Người chỉ huy nhận xe" name="entryCommander"
                            :rules="[{ required: true, message: 'Nhập người nhận' }]">
                            <a-input v-model:value="formState.entryCommander" />
                        </a-form-item>
                    </a-col>

                </a-row>

            </a-card>

            <!-- III. TÌNH TRẠNG -->
            <a-card title="III. TÌNH TRẠNG & LÝ DO" class="section-card">

                <a-form-item label="Lý do vào xưởng" name="reason" :rules="[{ required: true, message: 'Chọn lý do' }]">

                    <a-radio-group v-model:value="formState.reason">

                        <a-radio value="repair">
                            Sửa chữa
                        </a-radio>

                        <a-radio value="maintenance">
                            Bảo dưỡng định kỳ
                        </a-radio>

                        <a-radio value="other">
                            Đột xuất
                        </a-radio>

                    </a-radio-group>

                </a-form-item>

                <a-form-item label="Tình trạng kỹ thuật ban đầu">

                    <a-textarea v-model:value="formState.initialCondition" :rows="4" />

                </a-form-item>

            </a-card>

            <div class="action-bar">

                <a-button @click="$router.back()">
                    HỦY PHIẾU
                </a-button>

                <a-button type="primary" html-type="submit" :loading="loading">

                    LƯU & TIẾP NHẬN

                </a-button>

            </div>

        </a-form>

    </AdminLayout>
</template>