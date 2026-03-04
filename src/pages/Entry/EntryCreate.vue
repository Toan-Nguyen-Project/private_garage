<script setup>
import { reactive, ref } from "vue";
import { message } from "ant-design-vue";
import AdminLayout from "../../layouts/AdminLayout.vue";
import { useRouter } from "vue-router";

const router = useRouter();
const loading = ref(false);

const formState = reactive({
    licensePlate: "",
    vehicleType: "",
    unitName: "",
    intakeTime: null,

    senderName: "",
    senderRank: "",
    receiver: "",

    reason: "",
    initialCondition: "",
});

const onSubmit = async () => {
    loading.value = true;

    const payload = { ...formState };

    const res = await window.api.createVehicleIntake(payload);
    if (!res.ok) throw new Error(res.error);

    message.success("Tiếp nhận xe thành công");

    router.push("/entry");
    loading.value = false;
};

const onCancel = () => {
    formRef.value.resetFields();
};
</script>

<template>
    <AdminLayout>
        <h2 class="page-title">
            PHIẾU TIẾP NHẬN XE VÀO XƯỞNG
        </h2>

        <a-form :model="formState" layout="vertical" class="form" @finish="onSubmit">
            <!-- I. THÔNG TIN XE -->
            <a-card class="section-card" title="I. THÔNG TIN XE & ĐƠN VỊ">
                <a-row :gutter="16">
                    <a-col :span="12">
                        <a-form-item label="Biển số xe" name="licensePlate"
                            :rules="[{ required: true, message: 'Nhập biển số xe' }]">
                            <a-input v-model:value="formState.licensePlate" />
                        </a-form-item>
                    </a-col>

                    <a-col :span="12">
                        <a-form-item label="Loại xe" name="vehicleType"
                            :rules="[{ required: true, message: 'Nhập loại xe' }]">
                            <a-input v-model:value="formState.vehicleType" />
                        </a-form-item>
                    </a-col>
                </a-row>

                <a-row :gutter="16">
                    <a-col :span="12">
                        <a-form-item label="Đơn vị" name="unitName"
                            :rules="[{ required: true, message: 'Nhập đơn vị' }]">
                            <a-input v-model:value="formState.unitName" />
                        </a-form-item>
                    </a-col>

                    <a-col :span="12">
                        <a-form-item label="Thời gian vào xưởng" name="intakeTime"
                            :rules="[{ required: true, message: 'Chọn thời gian' }]">
                            <a-date-picker v-model:value="formState.intakeTime" show-time style="width: 100%" />
                        </a-form-item>
                    </a-col>
                </a-row>
            </a-card>

            <!-- II. NHÂN SỰ -->
            <a-card class="section-card" title="II. NHÂN SỰ">
                <a-row :gutter="16">
                    <a-col :span="12">
                        <a-form-item label="Họ tên người giao" name="senderName"
                            :rules="[{ required: true, message: 'Nhập người giao xe' }]">
                            <a-input v-model:value="formState.senderName" />
                        </a-form-item>
                    </a-col>

                    <a-col :span="12">
                        <a-form-item label="Người chỉ huy nhận xe" name="receiver"
                            :rules="[{ required: true, message: 'Chọn người nhận' }]">
                            <a-select v-model:value="formState.receiver" placeholder="Chọn cán bộ trực ban">
                                <a-select-option value="1">Cán bộ A</a-select-option>
                                <a-select-option value="2">Cán bộ B</a-select-option>
                            </a-select>
                        </a-form-item>
                    </a-col>
                </a-row>
            </a-card>

            <!-- III. TÌNH TRẠNG -->
            <a-card class="section-card" title="III. TÌNH TRẠNG & LÝ DO">
                <a-form-item label="Lý do vào xưởng" name="reason" :rules="[{ required: true, message: 'Chọn lý do' }]">
                    <a-radio-group v-model:value="formState.reason">
                        <a-radio value="repair">Sửa chữa</a-radio>
                        <a-radio value="maintenance">Bảo dưỡng định kỳ</a-radio>
                        <a-radio value="other">Đột xuất</a-radio>
                    </a-radio-group>
                </a-form-item>

                <a-form-item label="Tình trạng kỹ thuật ban đầu" name="initialCondition">
                    <a-textarea v-model:value="formState.initialCondition" :rows="4" />
                </a-form-item>
            </a-card>

            <!-- ACTION -->
            <div class="action-bar">
                <a-button @click="$router.back()">
                    HỦY PHIẾU
                </a-button>

                <a-button type="primary" :loading="loading" html-type="submit">
                    LƯU & TIẾP NHẬN
                </a-button>
            </div>
        </a-form>
    </AdminLayout>
</template>

<style scoped></style>