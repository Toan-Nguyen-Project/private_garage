<template>
    <AdminLayout>
        <PageHeader title="Thêm đơn vị" subtitle="Đơn vị quản lý xe gửi vào xưởng" back="/units" />

        <a-form class="form-page" :model="formState" layout="vertical" @finish="submit">
            <a-card title="Thông tin đơn vị">
                <a-form-item label="Tên đơn vị" name="name"
                    :rules="[{ required: true, whitespace: true, message: 'Vui lòng nhập tên đơn vị' }]">
                    <a-input v-model:value="formState.name" placeholder="VD: Tiểu đoàn 1" autofocus />
                </a-form-item>

                <div class="form-actions">
                    <a-button @click="router.push('/units')">Hủy</a-button>
                    <a-button type="primary" html-type="submit" :loading="loading">Lưu đơn vị</a-button>
                </div>
            </a-card>
        </a-form>
    </AdminLayout>
</template>

<script setup lang="ts">
import { reactive, ref } from "vue";
import { message } from "ant-design-vue";
import { useRouter } from "vue-router";
import AdminLayout from "../../layouts/AdminLayout.vue";
import PageHeader from "../../components/PageHeader.vue";
import { errorMessage } from "../../helpers/error.ts";

const router = useRouter();
const loading = ref(false);

const formState = reactive({
    name: "",
});

const submit = async () => {
    loading.value = true;

    try {
        const res = await window.api.unit.create({ ...formState });

        if (!res.ok) throw new Error(res.error);

        message.success("Đã thêm đơn vị");
        router.push("/units");
    } catch (err) {
        message.error(errorMessage(err, "Không thêm được đơn vị"));
    } finally {
        loading.value = false;
    }
};
</script>
