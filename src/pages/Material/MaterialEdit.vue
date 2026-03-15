<script setup>
import { reactive, ref, onMounted } from "vue";
import { message } from "ant-design-vue";
import { useRouter, useRoute } from "vue-router";
import AdminLayout from "../../layouts/AdminLayout.vue";

const router = useRouter();
const route = useRoute();

const loading = ref(false);
const formRef = ref();

const materialStock = ref(0);

const formState = reactive({
    name: "",
    unit: "",
    minStock: 0,
});

const id = Number(route.params.id);

/**
 * Load data
 */
const loadData = async () => {
    loading.value = true;

    try {
        const res = await window.api.material.getById(id);

        if (!res.ok) throw new Error(res.error);

        Object.assign(formState, {
            name: res.data.name,
            unit: res.data.unit,
            minStock: res.data.minStock ?? 0,
        });

        materialStock.value = res.data.stock ?? 0;

    } catch (err) {
        message.error(err.message || "Không tải được vật tư");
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

        const res = await window.api.material.update(id, {
            name: formState.name,
            unit: formState.unit,
            minStock: formState.minStock,
        });

        if (!res.ok) throw new Error(res.error);

        message.success("Cập nhật thành công");

        router.push("/materials");

    } catch (err) {

        if (err.errorFields) return;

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

                <a-form ref="formRef" :model="formState" layout="vertical" @finish="submit">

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


                    <a-form-item label="Tồn kho tối thiểu" name="minStock" :rules="[
                        { type: 'number', min: 0, message: 'Không được nhỏ hơn 0' }
                    ]">
                        <a-input-number v-model:value="formState.minStock" :min="0" style="width:100%" />
                    </a-form-item>


                    <a-form-item label="Tồn kho hiện tại">
                        <a-tag :color="materialStock <= formState.minStock ? 'red' : 'blue'">
                            {{ materialStock }}
                        </a-tag>
                    </a-form-item>

                    <a-form-item>

                        <div class="actions">

                            <a-button type="primary" html-type="submit" :loading="loading">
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