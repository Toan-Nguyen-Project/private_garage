<script setup>
import { ref, reactive, onMounted } from "vue";
import { useRoute } from "vue-router";
import { message } from "ant-design-vue";
import AdminLayout from "../../layouts/AdminLayout.vue";
import { REPAIR_REASON_LABELS, REPAIR_STATUS_LABELS } from "../../constant/enum";
import { formatDate } from "../../helpers/format";

const route = useRoute();

const loading = ref(false);
const repair = ref(null);

const tasks = ref([]);
const materials = ref([]);

const formFinish = reactive({
    finalCondition: "",
    exitCommander: "",
    exitReceiver: "",
    exitTime: null
});

const taskColumns = [
    {
        title: "Công việc",
        dataIndex: "title"
    },
    {
        title: "Tổ sửa",
        dataIndex: "teamName"
    },
    {
        title: "Trạng thái",
        dataIndex: "status"
    }
];

const materialColumns = [
    {
        title: "Phụ tùng",
        dataIndex: "name"
    },
    {
        title: "Số lượng",
        dataIndex: "quantity"
    },
    {
        title: "Giá",
        dataIndex: "price"
    }
];

const loadRepair = async () => {
    try {
        loading.value = true;

        const res = await window.api.repair.getRepairDetail(route.params.id);

        if (!res.ok) throw new Error(res.error);

        repair.value = res.data;
        tasks.value = res.data.tasks || [];
        materials.value = res.data.materials || [];

    } catch (err) {
        message.error(err.message);
    } finally {
        loading.value = false;
    }
};

onMounted(loadRepair);

const completeRepair = async () => {
    try {

        const payload = {
            ...formFinish,
            exitTime: formFinish.exitTime?.format("YYYY-MM-DD HH:mm:ss")
        };

        const res = await window.api.repair.completeRepair(route.params.id, payload);

        if (!res.ok) throw new Error(res.error);

        message.success("Hoàn tất sửa chữa");

        loadRepair();

    } catch (err) {
        message.error(err.message);
    }
};
</script>

<template>
    <AdminLayout>

        <h2 class="page-title">
            CHI TIẾT PHIẾU SỬA CHỮA
        </h2>

        <a-spin :spinning="loading">

            <!-- I. THÔNG TIN XE -->
            <a-card title="I. THÔNG TIN XE & ĐƠN VỊ" class="section-card">

                <a-row :gutter="16">

                    <a-col :span="8">
                        <strong>Biển số:</strong>
                        <div>{{ repair?.vehicle?.licensePlate }}</div>
                    </a-col>

                    <a-col :span="8">
                        <strong>Loại xe:</strong>
                        <div>{{ repair?.vehicle?.vehicleType }}</div>
                    </a-col>

                    <a-col :span="8">
                        <strong>Đơn vị:</strong>
                        <div>{{ repair?.vehicle?.unitName }}</div>
                    </a-col>

                </a-row>

                <a-row :gutter="16" style="margin-top:16px">

                    <a-col :span="8">
                        <strong>Thời gian vào xưởng:</strong>
                        <div>{{ formatDate(repair?.entryTime) }}</div>
                    </a-col>

                    <a-col :span="8">
                        <strong>Lý do:</strong>
                        <a-tag>{{ REPAIR_REASON_LABELS[repair?.reason] }}</a-tag>
                    </a-col>

                    <a-col :span="8">
                        <strong>Trạng thái:</strong>
                        <a-tag>
                            {{ REPAIR_STATUS_LABELS[repair?.status] }}
                        </a-tag>
                    </a-col>

                </a-row>

            </a-card>

            <!-- II. NHÂN SỰ -->
            <a-card title="II. NHÂN SỰ TIẾP NHẬN" class="section-card">

                <a-row :gutter="16">

                    <a-col :span="12">

                        <strong>Người giao xe</strong>

                        <div>{{ repair?.entryDeliverer }}</div>

                    </a-col>

                    <a-col :span="12">

                        <strong>Chỉ huy nhận xe</strong>

                        <div>{{ repair?.entryCommander }}</div>

                    </a-col>

                </a-row>

            </a-card>

            <!-- III. TÌNH TRẠNG BAN ĐẦU -->
            <a-card title="III. TÌNH TRẠNG BAN ĐẦU" class="section-card">

                <div style="white-space: pre-line">
                    {{ repair?.initialCondition }}
                </div>

            </a-card>

            <!-- IV. CÔNG VIỆC SỬA CHỮA -->
            <a-card title="IV. CÔNG VIỆC SỬA CHỮA" class="section-card">

                <a-table :dataSource="tasks" :columns="taskColumns" rowKey="id" :pagination="false" />

                <div style="margin-top:16px">

                    <a-button type="dashed">
                        + Thêm công việc sửa
                    </a-button>

                </div>

            </a-card>

            <!-- V. PHỤ TÙNG SỬ DỤNG -->
            <a-card title="V. PHỤ TÙNG SỬ DỤNG" class="section-card">

                <a-table :dataSource="materials" :columns="materialColumns" rowKey="id" :pagination="false" />

            </a-card>

            <!-- VI. HOÀN TẤT SỬA CHỮA -->

            <a-card title="VI. HOÀN TẤT SỬA CHỮA" class="section-card">

                <a-form :model="formFinish" layout="vertical" @finish="completeRepair">

                    <a-row :gutter="16">

                        <a-col :span="24">

                            <a-form-item label="Tình trạng sau sửa">

                                <a-textarea v-model:value="formFinish.finalCondition" :rows="3" />

                            </a-form-item>

                        </a-col>

                    </a-row>

                    <a-row :gutter="16">

                        <a-col :span="8">

                            <a-form-item label="Chỉ huy giao xe">

                                <a-input v-model:value="formFinish.exitCommander" />

                            </a-form-item>

                        </a-col>

                        <a-col :span="8">

                            <a-form-item label="Người nhận xe">

                                <a-input v-model:value="formFinish.exitReceiver" />

                            </a-form-item>

                        </a-col>

                        <a-col :span="8">

                            <a-form-item label="Thời gian ra xưởng">

                                <a-date-picker v-model:value="formFinish.exitTime" show-time style="width:100%" />

                            </a-form-item>

                        </a-col>

                    </a-row>

                    <div class="action-bar">

                        <a-button type="primary" html-type="submit">

                            HOÀN TẤT SỬA CHỮA

                        </a-button>

                    </div>

                </a-form>

            </a-card>

        </a-spin>

    </AdminLayout>
</template>

<style scoped>
.page-title {
    font-size: 22px;
    font-weight: 600;
    margin-bottom: 20px;
}

.section-card {
    margin-bottom: 20px;
}

.action-bar {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
}
</style>