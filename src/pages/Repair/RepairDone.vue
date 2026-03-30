<template>
    <AdminLayout>
        <a-page-header title="Bàn giao xe xuất xưởng" @back="() => $router.go(-1)" class="mb-16">
            <template #extra>
                <a-tag color="green">Trạng thái: Hoàn thành sửa chữa</a-tag>
            </template>
        </a-page-header>

        <a-row :gutter="16">
            <a-col :span="8">
                <a-card title="Thông tin xe" size="small">
                    <a-descriptions :column="1" size="small" bordered>
                        <a-descriptions-item label="Biển số">
                            <b>{{ repair?.licensePlate }}</b>
                        </a-descriptions-item>
                        <a-descriptions-item label="Loại xe">
                            {{ repair?.vehicleType }}
                        </a-descriptions-item>
                        <a-descriptions-item label="Đơn vị">
                            {{ repair?.unitName }}
                        </a-descriptions-item>
                    </a-descriptions>
                </a-card>
            </a-col>

            <a-col :span="16">
                <a-card title="Nội dung bàn giao">
                    <a-form layout="vertical" :model="form" ref="formRef">
                        <a-row :gutter="16">
                            <a-col :span="12">
                                <a-form-item label="Thời gian ra" name="exitTime"
                                    :rules="[{ required: true, message: 'Vui lòng chọn thời gian' }]">
                                    <a-date-picker v-model:value="form.exitTime" show-time
                                        placeholder="Chọn ngày giờ ra" style="width: 100%" />
                                </a-form-item>
                            </a-col>
                            <a-col :span="12">
                                <a-form-item label="Người chỉ huy giao xe" name="handoverPerson"
                                    :rules="[{ required: true, message: 'Nhập người giao' }]">
                                    <a-input v-model:value="form.handoverPerson" placeholder="Họ tên người giao" />
                                </a-form-item>
                            </a-col>
                        </a-row>

                        <a-form-item label="Người nhận xe (Đơn vị)" name="receiverPerson"
                            :rules="[{ required: true, message: 'Nhập người nhận' }]">
                            <a-input v-model:value="form.receiverPerson" placeholder="Họ tên người nhận xe" />
                        </a-form-item>

                        <a-form-item label="Tình trạng khi bàn giao" name="finalCondition">
                            <a-textarea v-model:value="form.finalCondition" :rows="4"
                                placeholder="Mô tả tình trạng xe, các hạng mục đã hoàn thành..." />
                        </a-form-item>

                        <a-form-item label="Ghi chú thêm" name="notes">
                            <a-textarea v-model:value="form.notes" :rows="2" placeholder="Các lưu ý khác nếu có" />
                        </a-form-item>

                        <div class="actions">
                            <a-space>
                                <a-button @click="$router.go(-1)">Hủy bỏ</a-button>
                                <a-button type="primary" :loading="loading" @click="handleSave">
                                    Xác nhận bàn giao & Xuất xưởng
                                </a-button>
                            </a-space>
                        </div>
                    </a-form>
                </a-card>
            </a-col>
        </a-row>
    </AdminLayout>
</template>

<script setup>
import { ref, onMounted, reactive } from "vue";
import { useRoute, useRouter } from "vue-router";
import { message } from "ant-design-vue";
import dayjs from "dayjs";
import AdminLayout from "../../layouts/AdminLayout.vue"

const route = useRoute();
const router = useRouter();
const formRef = ref();
const loading = ref(false);
const repair = ref(null);

const form = reactive({
    exitTime: dayjs(),
    handoverPerson: "",
    receiverPerson: "",
    finalCondition: "",
    notes: "",
});

async function loadRepairInfo() {
    const res = await window.api.repair.get(route.params.id);
    if (res.ok) {
        repair.value = res.data;
        form.finalCondition = res.data.finalCondition || "";
    }
}

async function handleSave() {
    try {
        await formRef.value.validate();
        loading.value = true;

        const payload = {
            ...form,
            exitTime: form.exitTime.valueOf(),
        };

        const res = await window.api.repair.updateHandover(route.params.id, payload);

        if (res.ok) {
            message.success("Bàn giao xe thành công!");
            router.push("/histories");
        } else {
            throw new Error(res.error);
        }
    } catch (err) {
        if (err.name !== 'ValidationError') {
            message.error(err.message || "Không thể lưu thông tin");
        }
    } finally {
        loading.value = false;
    }
}

onMounted(loadRepairInfo);
</script>

<style scoped>
.mb-16 {
    margin-bottom: 16px;
}

.actions {
    margin-top: 24px;
    padding-top: 16px;
    border-top: 1px solid #f0f0f0;
    display: flex;
    justify-content: flex-end;
}
</style>