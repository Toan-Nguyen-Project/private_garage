<script setup>
import { reactive, ref } from "vue";
import { message } from "ant-design-vue";
import { useRouter } from "vue-router";
import AdminLayout from "../../layouts/AdminLayout.vue";

const router = useRouter();
const loading = ref(false);

const formState = reactive({
    username: "",
    password: "",
    fullName: "",
    rank: "",
    role: "technician",
});

const submit = async () => {
    try {
        loading.value = true;

        const payload = { ...formState };

        console.log(payload);


        const res = await window.api.user.create(payload);

        if (!res.ok) throw new Error(res.error);

        message.success("Thêm tài khoản thành công");

        router.push("/users");
    } catch (err) {
        message.error(err.message || "Có lỗi xảy ra");
    } finally {
        loading.value = false;
    }
};
</script>

<template>
    <AdminLayout>
        <h2 class="page-title">
            THÊM TÀI KHOẢN
        </h2>

        <a-form :model="formState" layout="vertical" class="form" @finish="submit">
            <a-card title="Thông tin tài khoản" class="section-card">

                <a-form-item label="Username" name="username" :rules="[
                    { required: true, message: 'Vui lòng nhập username' }
                ]">
                    <a-input v-model:value="formState.username" />
                </a-form-item>

                <a-form-item label="Mật khẩu" name="password" :rules="[
                    { required: true, message: 'Vui lòng nhập mật khẩu' },
                    { min: 6, message: 'Mật khẩu tối thiểu 6 ký tự' }
                ]">
                    <a-input-password v-model:value="formState.password" />
                </a-form-item>

                <a-form-item label="Họ và tên" name="fullName" :rules="[
                    { required: true, message: 'Vui lòng nhập họ tên' }
                ]">
                    <a-input v-model:value="formState.fullName" />
                </a-form-item>

                <a-form-item label="Cấp bậc" name="rank">
                    <a-input v-model:value="formState.rank" />
                </a-form-item>

                <a-form-item label="Vai trò" name="role" :rules="[
                    { required: true, message: 'Vui lòng chọn vai trò' }
                ]">
                    <a-select v-model:value="formState.role">
                        <a-select-option value="admin">Admin</a-select-option>
                        <a-select-option value="leader">Leader</a-select-option>
                        <a-select-option value="technician">Technician</a-select-option>
                    </a-select>
                </a-form-item>

            </a-card>

            <div class="action-bar">
                <a-button @click="$router.back()">
                    HUỶ
                </a-button>

                <a-button type="primary" html-type="submit" :loading="loading">
                    TẠO TÀI KHOẢN
                </a-button>
            </div>
        </a-form>
    </AdminLayout>
</template>

<style scoped></style>