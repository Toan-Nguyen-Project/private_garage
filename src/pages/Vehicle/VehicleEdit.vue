<script setup>
import { reactive, ref, onMounted } from "vue";
import { message } from "ant-design-vue";
import { useRouter, useRoute } from "vue-router";
import AdminLayout from "../../layouts/AdminLayout.vue";

const router = useRouter();
const route = useRoute();
const loading = ref(false);

const vehicleId = Number(route.params.id);

const formState = reactive({
    licensePlate: "",
    vehicleType: "",
    unitName: "",
});

const fetchVehicle = async () => {
    try {
        loading.value = true;

        const res = await window.api.vehicle.getById(vehicleId);

        if (!res.ok) throw new Error(res.error);

        Object.assign(formState, res.data);

    } catch (err) {
        message.error("Không tìm thấy xe");
        router.push("/vehicles");
    } finally {
        loading.value = false;
    }
};

const submit = async () => {
    try {
        loading.value = true;

        const res = await window.api.vehicle.update(vehicleId, {
            ...formState,
        });

        if (!res.ok) throw new Error(res.error);

        message.success("Cập nhật xe thành công");
        router.push("/vehicles");

    } catch (err) {
        message.error(err.message || "Có lỗi xảy ra");
    } finally {
        loading.value = false;
    }
};

onMounted(fetchVehicle);
</script>

<template>
    <AdminLayout>
        <h2 class="page-title">CHỈNH SỬA XE</h2>

        <a-form :model="formState" layout="vertical" class="form" @finish="submit">
            <a-card title="Thông tin xe" class="section-card">

                <a-form-item label="Biển số xe" name="licensePlate"
                    :rules="[{ required: true, message: 'Vui lòng nhập biển số xe' }]">
                    <a-input v-model:value="formState.licensePlate" />
                </a-form-item>

                <a-form-item label="Loại xe" name="vehicleType"
                    :rules="[{ required: true, message: 'Vui lòng nhập loại xe' }]">
                    <a-input v-model:value="formState.vehicleType" />
                </a-form-item>

                <a-form-item label="Đơn vị quản lý" name="unitName"
                    :rules="[{ required: true, message: 'Vui lòng nhập đơn vị quản lý' }]">
                    <a-input v-model:value="formState.unitName" />
                </a-form-item>

            </a-card>

            <div class="action-bar">
                <a-button @click="$router.back()">
                    HUỶ
                </a-button>

                <a-button type="primary" html-type="submit" :loading="loading">
                    CẬP NHẬT
                </a-button>
            </div>
        </a-form>
    </AdminLayout>
</template>