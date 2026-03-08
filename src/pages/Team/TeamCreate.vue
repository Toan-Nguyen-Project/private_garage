<script setup>
import { reactive, ref, onMounted } from "vue";
import { message } from "ant-design-vue";
import { useRouter } from "vue-router";
import AdminLayout from "../../layouts/AdminLayout.vue";

const router = useRouter();
const loading = ref(false);

const users = ref([]);

const formState = reactive({
    name: "",
    leaderId: null,
    description: "",
});

const fetchUsers = async () => {
    try {
        const res = await window.api.user.list({
            page: 1,
            pageSize: 100,
        });

        if (!res.ok) throw new Error(res.error);

        users.value = res.data.data;
    } catch (err) {
        message.error("Không tải được danh sách người dùng");
    }
};

const submit = async () => {
    loading.value = true;

    try {
        const payload = { ...formState };

        const res = await window.api.team.create(payload);

        if (!res.ok) throw new Error(res.error);

        message.success("Tạo tổ sửa chữa thành công");

        router.push("/teams");
    } catch (err) {
        message.error(err.message || "Tạo tổ thất bại");
    }

    loading.value = false;
};

onMounted(fetchUsers);
</script>

<template>
    <AdminLayout>

        <h2 class="page-title">
            THÊM TỔ SỬA CHỮA
        </h2>

        <a-form :model="formState" layout="vertical" class="form" @finish="submit">

            <a-card title="Thông tin tổ sửa chữa" class="section-card">

                <a-form-item label="Tên tổ" name="name" :rules="[
                    { required: true, message: 'Vui lòng nhập tên tổ' }
                ]">
                    <a-input v-model:value="formState.name" />
                </a-form-item>

                <a-form-item label="Tổ trưởng" name="leaderId">
                    <a-select v-model:value="formState.leaderId" placeholder="Chọn tổ trưởng" allow-clear>
                        <a-select-option v-for="u in users" :key="u.id" :value="u.id">
                            {{ u.fullName }}
                        </a-select-option>
                    </a-select>
                </a-form-item>

                <a-form-item label="Mô tả" name="description">
                    <a-textarea v-model:value="formState.description" :rows="4" />
                </a-form-item>

            </a-card>

            <div class="action-bar">

                <a-button @click="$router.back()">
                    HUỶ
                </a-button>

                <a-button type="primary" html-type="submit" :loading="loading">
                    LƯU TỔ
                </a-button>

            </div>

        </a-form>

    </AdminLayout>
</template>

<style scoped></style>