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
});

const id = route.params.id;

/**
 * Load data
 */
const loadData = async () => {
    loading.value = true;

    try {

        const res = await window.api.material.getById(Number(id));

        if (!res.ok) throw new Error(res.error);

        Object.assign(formState, {
            name: res.data.name
        });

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

        const res = await window.api.material.update(Number(id), {
            name: formState.name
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

                <a-form ref="formRef" :model="formState" layout="vertical">

                    <a-form-item label="Tên vật tư" name="name" :rules="[
                        { required: true, message: 'Vui lòng nhập tên vật tư' }
                    ]">
                        <a-input v-model:value="formState.name" placeholder="Ví dụ: Dầu máy Castrol" />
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