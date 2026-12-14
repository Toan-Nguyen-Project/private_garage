<template>
    <AdminLayout>
        <PageHeader title="Tiếp nhận xe" subtitle="Lập phiếu sửa chữa khi xe vào xưởng" back="/repairs" />

        <a-form ref="formRef" class="form-page" layout="vertical" :model="form" @finish="submitForm">
            <a-card title="Thông tin tiếp nhận">
                <a-row :gutter="20">
                    <a-col :span="12">
                        <a-form-item label="Xe" name="vehicleId" :rules="[{ required: true, message: 'Vui lòng chọn xe', trigger: 'change' }]">
                            <a-select v-model:value="form.vehicleId" show-search placeholder="Tìm theo biển số"
                                :filter-option="false" :loading="vehicleLoading" @search="debouncedSearch"
                                :not-found-content="vehicleLoading ? 'Đang tìm...' : 'Không tìm thấy xe'">
                                <a-select-option v-for="v in vehicles" :key="v.id" :value="v.id">
                                    <span class="vehicle-option">
                                        <strong>{{ v.licensePlate }}</strong>
                                        <span class="text-secondary">{{ v.vehicleType || "—" }} · {{ v.unitName || "—" }}</span>
                                    </span>
                                </a-select-option>
                            </a-select>
                            <template #extra>
                                Xe chưa có trong danh sách?
                                <router-link to="/vehicles/create">Thêm xe mới</router-link>
                            </template>
                        </a-form-item>
                    </a-col>

                    <a-col :span="12">
                        <a-form-item label="Thời gian vào" name="startTime">
                            <a-date-picker v-model:value="form.startTime" show-time format="DD/MM/YYYY HH:mm"
                                style="width: 100%" />
                        </a-form-item>
                    </a-col>

                    <a-col :span="12">
                        <a-form-item label="Người giao xe" name="senderPerson"
                            :rules="[{ required: true, message: 'Vui lòng nhập tên người giao xe' }]">
                            <a-input v-model:value="form.senderPerson" placeholder="Người trực tiếp đưa xe vào xưởng" />
                        </a-form-item>
                    </a-col>

                    <a-col :span="12">
                        <a-form-item label="Người nhận xe" name="receivedBy"
                            :rules="[{ required: true, message: 'Vui lòng nhập tên người nhận xe' }]">
                            <a-input v-model:value="form.receivedBy" placeholder="Người của xưởng nhận xe" />
                        </a-form-item>
                    </a-col>

                    <a-col :span="24">
                        <a-form-item label="Lý do vào xưởng" name="repairReason"
                            :rules="[{ required: true, message: 'Vui lòng chọn lý do', trigger: 'change' }]">
                            <a-radio-group v-model:value="form.repairReason" button-style="solid">
                                <a-radio-button value="repair">Sửa chữa</a-radio-button>
                                <a-radio-button value="maintenance">Bảo dưỡng</a-radio-button>
                            </a-radio-group>
                        </a-form-item>
                    </a-col>

                    <a-col :span="24">
                        <a-form-item label="Tình trạng ban đầu" name="initialCondition">
                            <a-textarea v-model:value="form.initialCondition" :rows="4"
                                placeholder="Mô tả tình trạng xe khi vào xưởng: hư hỏng, triệu chứng, phụ kiện kèm theo..." />
                        </a-form-item>
                    </a-col>
                </a-row>

                <div class="form-actions">
                    <a-button @click="resetForm">Làm lại</a-button>
                    <a-button type="primary" html-type="submit" :loading="loading">
                        <template #icon>
                            <CheckOutlined />
                        </template>
                        Tạo phiếu sửa chữa
                    </a-button>
                </div>
            </a-card>
        </a-form>
    </AdminLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive } from "vue";
import { useRouter } from "vue-router";
import { message, type FormInstance } from "ant-design-vue";
import { CheckOutlined } from "@ant-design/icons-vue";
import dayjs, { type Dayjs } from "dayjs";
import AdminLayout from "../../layouts/AdminLayout.vue";
import PageHeader from "../../components/PageHeader.vue";
import { errorMessage } from "../../helpers/error.ts";
import type { ChannelResult, RepairReason } from "../../shared/ipcContract.ts";

interface IntakeForm {
    vehicleId?: number;
    repairReason: RepairReason;
    initialCondition: string;
    receivedBy: string;
    senderPerson: string;
    startTime?: Dayjs;
}

const router = useRouter();

const formRef = ref<FormInstance>();
const loading = ref(false);
const vehicleLoading = ref(false);
const vehicles = ref<ChannelResult<"vehicle:list">["data"]>([]);

const form = reactive<IntakeForm>({
    vehicleId: undefined,
    repairReason: "repair",
    initialCondition: "",
    receivedBy: "",
    senderPerson: "",
    startTime: dayjs(),
});

const fetchVehicles = async (keyword = "") => {
    vehicleLoading.value = true;

    try {
        const res = await window.api.vehicle.list({ keyword, pageSize: 20 });

        if (!res.ok) throw new Error(res.error);

        vehicles.value = res.data.data;
    } catch (err) {
        message.error(errorMessage(err));
    } finally {
        vehicleLoading.value = false;
    }
};

let timer: ReturnType<typeof setTimeout> | undefined;

const debouncedSearch = (keyword: string) => {
    clearTimeout(timer);
    timer = setTimeout(() => fetchVehicles(keyword), 300);
};

const submitForm = async () => {
    const { vehicleId } = form;
    if (!vehicleId) return;

    loading.value = true;

    try {
        const payload = {
            ...form,
            vehicleId,
            startTime: form.startTime ? form.startTime.toDate() : undefined,
        };

        const res = await window.api.repair.create(payload);

        if (!res.ok) throw new Error(res.error);

        message.success("Đã tạo phiếu sửa chữa");
        router.push(`/repairs/${res.data.id}`);
    } catch (err) {
        message.error(errorMessage(err));
    } finally {
        loading.value = false;
    }
};

const resetForm = () => {
    formRef.value?.resetFields();
    form.startTime = dayjs();
};

onMounted(() => fetchVehicles());
</script>

<style scoped>
.vehicle-option {
    display: flex;
    justify-content: space-between;
    gap: 12px;
}
</style>
