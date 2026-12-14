<template>
    <AdminLayout>
        <PageHeader title="Sửa thông tin xe" back="/vehicles" />

        <a-form class="form-page" :model="formState" layout="vertical" @finish="submit">
            <a-card title="Thông tin xe" :loading="fetching">
                <a-row :gutter="20">
                    <a-col :span="12">
                        <a-form-item label="Biển số xe" name="licensePlate"
                            :rules="[{ required: true, whitespace: true, message: 'Vui lòng nhập biển số xe' }]">
                            <a-input v-model:value="formState.licensePlate" class="plate-input"
                                @input="formState.licensePlate = formState.licensePlate.toUpperCase()" />
                        </a-form-item>
                    </a-col>

                    <a-col :span="12">
                        <a-form-item label="Loại xe" name="vehicleType">
                            <a-input v-model:value="formState.vehicleType" placeholder="VD: Xe tải, xe con..." />
                        </a-form-item>
                    </a-col>

                    <a-col :span="12">
                        <a-form-item label="Đơn vị quản lý" name="unitId"
                            :rules="[{ required: true, message: 'Vui lòng chọn đơn vị' }]">
                            <a-select v-model:value="formState.unitId" placeholder="Chọn đơn vị" show-search
                                option-filter-prop="label">
                                <a-select-option v-for="unit in units" :key="unit.id" :value="unit.id"
                                    :label="unit.name">
                                    {{ unit.name }}
                                </a-select-option>
                            </a-select>
                        </a-form-item>
                    </a-col>
                </a-row>

                <div class="form-actions">
                    <a-button @click="router.push('/vehicles')">Hủy</a-button>
                    <a-button type="primary" html-type="submit" :loading="loading">Lưu thay đổi</a-button>
                </div>
            </a-card>
        </a-form>
    </AdminLayout>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from "vue";
import { message } from "ant-design-vue";
import { useRouter, useRoute } from "vue-router";
import AdminLayout from "../../layouts/AdminLayout.vue";
import PageHeader from "../../components/PageHeader.vue";
import { errorMessage } from "../../helpers/error.ts";
import type { ChannelResult } from "../../shared/ipcContract.ts";

const router = useRouter();
const route = useRoute();

const vehicleId = Number(route.params.id);
const loading = ref(false);
const fetching = ref(true);
const units = ref<ChannelResult<"unit:getAll">>([]);

const formState = reactive<{ licensePlate: string; vehicleType: string; unitId?: number }>({
    licensePlate: "",
    vehicleType: "",
    unitId: undefined,
});

const fetchUnits = async () => {
    const res = await window.api.unit.getAll();

    if (!res.ok) {
        message.error("Không tải được danh sách đơn vị");
        return;
    }

    units.value = res.data;
};

const fetchVehicle = async () => {
    try {
        const res = await window.api.vehicle.getById(vehicleId);

        if (!res.ok) throw new Error(res.error);

        formState.licensePlate = res.data.licensePlate;
        formState.vehicleType = res.data.vehicleType ?? "";
        formState.unitId = res.data.unitId ?? undefined;
    } catch {
        message.error("Không tìm thấy xe");
        router.push("/vehicles");
    } finally {
        fetching.value = false;
    }
};

const submit = async () => {
    loading.value = true;

    try {
        const res = await window.api.vehicle.update(vehicleId, { ...formState });

        if (!res.ok) throw new Error(res.error);

        message.success("Đã cập nhật xe");
        router.push("/vehicles");
    } catch (err) {
        message.error(errorMessage(err, "Có lỗi xảy ra"));
    } finally {
        loading.value = false;
    }
};

onMounted(() => {
    fetchUnits();
    fetchVehicle();
});
</script>

<style scoped>
.plate-input {
    font-family: Consolas, "Cascadia Mono", monospace;
    font-weight: 600;
    letter-spacing: 0.4px;
}
</style>
