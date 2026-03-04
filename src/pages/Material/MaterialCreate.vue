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
    quantity: 0,
    price: 0,
    source: "",
});

const submit = async () => {
    loading.value = true;

    const payload = { ...formState };
    const res = await window.api.material.create(payload);
    if (!res.ok) throw new Error(res.error);

    message.success("Thêm vật tư thành công");

    router.push("/materials");

    loading.value = false;
};
</script>

<template>
    <AdminLayout>
        <h2 class="page-title">
            THÊM VẬT TƯ VÀO XƯỞNG
        </h2>
        <a-form :model="formState" layout="vertical" class="form" @finish="submit">
            <a-card title="Thêm vật tư" class="section-card">

                <a-form-item label="Tên vật tư" name="name"
                    :rules="[{ required: true, message: 'Vui lòng nhập tên vật tư' }]">
                    <a-input v-model:value="formState.name" />
                </a-form-item>

                <a-form-item label="Đơn vị" name="unit" :rules="[{ required: true, message: 'Vui lòng nhập đơn vị' }]">
                    <a-input v-model:value="formState.unit" />
                </a-form-item>

                <a-form-item label="Số lượng" name="quantity" :rules="[
                    { required: true, message: 'Vui lòng nhập số lượng' },
                    { type: 'number', min: 0, message: 'Số lượng phải >= 0' }
                ]">
                    <a-input-number v-model:value="formState.quantity" style="width: 100%" :min="0" />
                </a-form-item>

                <a-form-item label="Giá" name="price" :rules="[
                    { required: true, message: 'Vui lòng nhập giá' },
                    { type: 'number', min: 0, message: 'Giá phải >= 0' }
                ]">
                    <a-input-number v-model:value="formState.price" style="width: 100%" :min="0" :step="1000"
                        :formatter="value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')"
                        :parser="value => value.replace(/,/g, '')" />
                </a-form-item>

                <a-form-item label="Nguồn cung" name="source"
                    :rules="[{ required: true, message: 'Vui lòng nhập nguồn cung' }]">
                    <a-input v-model:value="formState.source" />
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

<style scoped></style>