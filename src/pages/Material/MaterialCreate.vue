<script setup>
import { reactive, ref } from "vue";
import { message } from "ant-design-vue";
import { useRouter } from "vue-router";
import AdminLayout from "../../layouts/AdminLayout.vue";

const router = useRouter();
const loading = ref(false);

const formState = reactive({
    name: "",
    unit: "",
    minStock: 0,
});

const submit = async () => {
    loading.value = true;

    try {

        const payload = {
            name: formState.name,
            unit: formState.unit,
            minStock: formState.minStock,
        };

        const res = await window.api.material.create(payload);

        if (!res.ok) throw new Error(res.error);

        message.success("Thêm vật tư thành công");

        router.push("/materials");

    } catch (err) {
        message.error(err.message || "Tạo vật tư thất bại");
    }

    loading.value = false;
};

</script>

<template>
    <AdminLayout>

        <h2 class="page-title">
            THÊM VẬT TƯ
        </h2>

        <a-form :model="formState" layout="vertical" class="form" @finish="submit">

            <a-card title="Thông tin vật tư" class="section-card">

                <a-form-item label="Tên vật tư" name="name" :rules="[
                    { required: true, message: 'Vui lòng nhập tên vật tư' }
                ]">
                    <a-input v-model:value="formState.name" placeholder="Ví dụ: Dầu máy Castrol" />
                </a-form-item>

                <a-form-item label="Đơn vị" name="unit" :rules="[
                    { required: true, message: 'Vui lòng nhập đơn vị' }
                ]">
                    <a-input v-model:value="formState.unit" placeholder="Ví dụ: chai, cái, bộ..." />
                </a-form-item>

                <a-form-item label="Tồn kho tối thiểu" name="minStock">
                    <a-input-number v-model:value="formState.minStock" :min="0" style="width:100%" />
                </a-form-item>

            </a-card>

            <div class="action-bar">

                <a-button @click="$router.back()">
                    HUỶ
                </a-button>

                <a-button type="primary" html-type="submit" :loading="loading">
                    LƯU VẬT TƯ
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