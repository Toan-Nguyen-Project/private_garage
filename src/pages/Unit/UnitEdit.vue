<template>
    <AdminLayout>
        <PageHeader title="Sửa đơn vị" back="/units" />

        <a-form class="form-page" :model="formState" layout="vertical" @finish="submit">
            <a-card title="Thông tin đơn vị" :loading="fetching">
                <a-form-item label="Tên đơn vị" name="name"
                    :rules="[{ required: true, whitespace: true, message: 'Vui lòng nhập tên đơn vị' }]">
                    <a-input v-model:value="formState.name" />
                </a-form-item>

                <div class="form-actions">
                    <a-button @click="router.push('/units')">Hủy</a-button>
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

const router = useRouter();
const route = useRoute();

const id = Number(route.params.id);
const loading = ref(false);
const fetching = ref(true);

const formState = reactive({
    name: "",
});

const loadData = async () => {
    try {
        const res = await window.api.unit.getById(id);

        if (!res.ok) throw new Error(res.error);

        formState.name = res.data.name;
    } catch (err) {
        message.error(errorMessage(err, "Không tải được dữ liệu"));
        router.push("/units");
    } finally {
        fetching.value = false;
    }
};

const submit = async () => {
    loading.value = true;

    try {
        const res = await window.api.unit.update(id, { ...formState });

        if (!res.ok) throw new Error(res.error);

        message.success("Đã cập nhật đơn vị");
        router.push("/units");
    } catch (err) {
        message.error(errorMessage(err, "Cập nhật thất bại"));
    } finally {
        loading.value = false;
    }
};

onMounted(loadData);
</script>
