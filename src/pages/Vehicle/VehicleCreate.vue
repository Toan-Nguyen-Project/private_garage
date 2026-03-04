<script setup>
import { reactive, ref } from "vue";
import { message } from "ant-design-vue";
import { useRouter } from "vue-router";
import AdminLayout from "../../layouts/AdminLayout.vue";

const router = useRouter();
const loading = ref(false);

const formState = reactive({
    licensePlate: "",
    vehicleType: "",
    unitName: "",
});

const submit = async () => {
    try {
        loading.value = true;

        const res = await window.api.vehicle.create({ ...formState });

        if (!res.ok) throw new Error(res.error);

        message.success("Thêm xe thành công");
        router.push("/vehicles");

    } catch (err) {
        console.error(err);
        message.error(err.message || "Có lỗi xảy ra");
    } finally {
        loading.value = false;
    }
};
</script>

<template>
    <AdminLayout>
        <h2 class="page-title">
            THÊM XE MỚI
        </h2>

        <a-form :model="formState" layout="vertical" class="form" @finish="submit">
            <a-card title="Thông tin xe" class="section-card">

                <a-form-item label="Biển số xe" name="licensePlate" :rules="[
                    { required: true, message: 'Vui lòng nhập biển số xe' }
                ]">
                    <a-input v-model:value="formState.licensePlate" />
                </a-form-item>

                <a-form-item label="Loại xe" name="vehicleType" :rules="[
                    { required: true, message: 'Vui lòng nhập loại xe' }
                ]">
                    <a-input v-model:value="formState.vehicleType" />
                </a-form-item>

                <a-form-item label="Đơn vị quản lý" name="unitName" :rules="[
                    { required: true, message: 'Vui lòng nhập đơn vị quản lý' }
                ]">
                    <a-input v-model:value="formState.unitName" />
                </a-form-item>

            </a-card>

            <div class="action-bar">
                <a-button @click="$router.back()">
                    HUỶ
                </a-button>

                <a-button type="primary" html-type="submit" :loading="loading">
                    LƯU XE
                </a-button>
            </div>
        </a-form>
    </AdminLayout>
</template>