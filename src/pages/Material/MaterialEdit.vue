<script setup>
import { reactive, ref, onMounted } from "vue";
import { message } from "ant-design-vue";
import { useRouter, useRoute } from "vue-router";
import AdminLayout from "../../layouts/AdminLayout.vue";

const router = useRouter();
const route = useRoute();
const loading = ref(false);

const formRef = ref();

const formState = reactive({
    name: "",
    unit: "",
    quantity: 0,
    price: 0,
    source: "",
});

const id = route.params.id;

/**
 * Load data
 */
const loadData = async () => {
    loading.value = true;
    console.log('id page', id);
    try {
        const res = await window.api.material.getById(Number(id));

        if (!res.ok) throw new Error(res.error);

        Object.assign(formState, res.data);
    } catch (err) {
        message.error(err);
        router.push("/materials");
    }

    loading.value = false;
};

/**
 * Submit update
 */
const submit = async () => {
    try {
        await formRef.value.validate();

        loading.value = true;

        const res = await window.api.material.update(Number(id), {
            ...formState,
        });

        if (!res.ok) throw new Error(res.error);

        message.success("Cập nhật thành công");
        router.push("/materials");

    } catch (err) {
        if (err.errorFields) return; // lỗi validate

        message.error(err.message || "Cập nhật thất bại");
    }

    loading.value = false;
};

onMounted(loadData);
</script>

<template>
    <AdminLayout>
        <div class="container">
            <a-card title="Chỉnh sửa vật tư" :loading="loading">

                <a-form ref="formRef" :model="formState" layout="vertical">

                    <a-form-item label="Tên vật tư" name="name"
                        :rules="[{ required: true, message: 'Vui lòng nhập tên vật tư' }]">
                        <a-input v-model:value="formState.name" />
                    </a-form-item>

                    <a-form-item label="Đơn vị" name="unit"
                        :rules="[{ required: true, message: 'Vui lòng nhập đơn vị' }]">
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

                    <a-form-item>
                        <div class="actions">
                            <a-button type="primary" :loading="loading" @click="submit">
                                Cập nhật
                            </a-button>

                            <a-button @click="router.back()">
                                Hủy
                            </a-button>
                        </div>
                    </a-form-item>

                </a-form>
            </a-card>
        </div>
    </AdminLayout>
</template>

<style scoped></style>