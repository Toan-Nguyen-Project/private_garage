<template>
    <AdminLayout>
        <PageHeader title="Sửa thông tin thợ" back="/teams" />

        <a-form class="form-page" :model="formState" layout="vertical" @finish="submit">
            <a-card title="Thông tin thợ" :loading="fetching">
                <a-row :gutter="20">
                    <a-col :span="24">
                        <a-form-item label="Họ và tên" name="name"
                            :rules="[{ required: true, whitespace: true, message: 'Vui lòng nhập họ tên' }]">
                            <a-input v-model:value="formState.name" />
                        </a-form-item>
                    </a-col>

                    <a-col :span="12">
                        <a-form-item label="Cấp bậc" name="rank">
                            <a-input v-model:value="formState.rank" placeholder="VD: Thượng sĩ" />
                        </a-form-item>
                    </a-col>

                    <a-col :span="12">
                        <a-form-item label="Chức vụ / chuyên môn" name="position">
                            <a-input v-model:value="formState.position" placeholder="VD: Kỹ thuật động cơ" />
                        </a-form-item>
                    </a-col>
                </a-row>

                <div class="form-actions">
                    <a-button @click="router.push('/teams')">Hủy</a-button>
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

const memberId = Number(route.params.id);
const loading = ref(false);
const fetching = ref(true);

const formState = reactive({
    name: "",
    rank: "",
    position: "",
});

const fetchMember = async () => {
    try {
        const res = await window.api.teamMember.get(memberId);

        if (!res.ok) throw new Error(res.error);

        formState.name = res.data.name ?? "";
        formState.rank = res.data.rank ?? "";
        formState.position = res.data.position ?? "";
    } catch (err) {
        message.error(errorMessage(err, "Không tải được dữ liệu"));
        router.push("/teams");
    } finally {
        fetching.value = false;
    }
};

const submit = async () => {
    loading.value = true;

    try {
        const res = await window.api.teamMember.update(memberId, { ...formState });

        if (!res.ok) throw new Error(res.error);

        message.success("Đã cập nhật thông tin thợ");
        router.push("/teams");
    } catch (err) {
        message.error(errorMessage(err, "Cập nhật thất bại"));
    } finally {
        loading.value = false;
    }
};

onMounted(fetchMember);
</script>
