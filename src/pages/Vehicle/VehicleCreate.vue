<script setup>
import { reactive, ref, onMounted } from "vue";
import { message } from "ant-design-vue";
import { useRouter } from "vue-router";
import AdminLayout from "../../layouts/AdminLayout.vue";

const router = useRouter();

const loading = ref(false);
const units = ref([]);

const formState = reactive({
    licensePlate: "",
    vehicleType: "",
    unitId: null,
});

/*
|--------------------------------------------------------------------------
| FETCH UNITS
|--------------------------------------------------------------------------
*/
const fetchUnits = async () => {
    try {
        const res = await window.api.unit.getAll();

        if (!res.ok) throw new Error(res.error);

        units.value = res.data;

    } catch (err) {
        message.error("Không tải được danh sách đơn vị");
    }
};

/*
|--------------------------------------------------------------------------
| SUBMIT
|--------------------------------------------------------------------------
*/
const submit = async () => {
    try {
        loading.value = true;

        const res = await window.api.vehicle.create({
            ...formState,
        });

        if (!res.ok) throw new Error(res.error);

        message.success("Thêm xe thành công");

        router.push("/vehicles");

    } catch (err) {
        message.error(err.message || "Có lỗi xảy ra");
    } finally {
        loading.value = false;
    }
};

onMounted(fetchUnits);
</script>

<template>
    <AdminLayout>
        <h2 class="page-title">
            THÊM XE MỚI
        </h2>

        <a-form :model="formState" layout="vertical" class="form" @finish="submit">

            <a-card title="Thông tin xe" class="section-card">

                <!-- BIỂN SỐ -->
                <a-form-item label="Biển số xe" name="licensePlate" :rules="[
                    { required: true, message: 'Vui lòng nhập biển số xe' }
                ]">
                    <a-input v-model:value="formState.licensePlate" placeholder="VD: 43A-12345" />
                </a-form-item>

                <!-- LOẠI XE -->
                <a-form-item label="Loại xe" name="vehicleType">
                    <a-input v-model:value="formState.vehicleType" placeholder="VD: Xe tải, Xe con..." />
                </a-form-item>

                <!-- ĐƠN VỊ -->
                <a-form-item label="Đơn vị quản lý" name="unitId" :rules="[
                    { required: true, message: 'Vui lòng chọn đơn vị' }
                ]">
                    <a-select v-model:value="formState.unitId" placeholder="Chọn đơn vị">
                        <a-select-option v-for="unit in units" :key="unit.id" :value="unit.id">
                            {{ unit.name }}
                        </a-select-option>
                    </a-select>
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

<style scoped>
.section-card {
    margin-bottom: 1rem;
}

.action-bar {
    display: flex;
    flex-direction: row;
    justify-content: flex-end;
    gap: 1rem;
}
</style>