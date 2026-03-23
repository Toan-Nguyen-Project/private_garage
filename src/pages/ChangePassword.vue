<script setup>
import { reactive, ref } from "vue";
import { message } from "ant-design-vue";
import { useRouter } from "vue-router";
import AdminLayout from "../layouts/AdminLayout.vue";

const router = useRouter();
const loading = ref(false);

const formState = reactive({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
});

const submit = async () => {
    if (formState.newPassword !== formState.confirmPassword) {
        message.error("Mật khẩu xác nhận không khớp");
        return;
    }

    loading.value = true;

    try {
        const user = JSON.parse(localStorage.getItem("user") || "{}");

        const res = await window.api.changePassword({
            userId: user.id,
            currentPassword: formState.currentPassword,
            newPassword: formState.newPassword,
        });

        if (!res.ok) throw new Error(res.error);

        message.success("Đổi mật khẩu thành công");

        formState.oldPassword = "";
        formState.newPassword = "";
        formState.confirmPassword = "";

        localStorage.clear();
        router.push("/login");

    } catch (err) {
        message.error(err.message || "Đổi mật khẩu thất bại");
    }

    loading.value = false;
};
</script>

<template>
    <AdminLayout>

        <h2 class="page-title">
            ĐỔI MẬT KHẨU
        </h2>

        <a-form :model="formState" layout="vertical" class="form" @finish="submit">

            <a-card title="Thông tin bảo mật" class="section-card">

                <!-- Mật khẩu cũ -->
                <a-form-item label="Mật khẩu hiện tại" name="currentPassword" :rules="[
                    { required: true, message: 'Vui lòng nhập mật khẩu hiện tại' }
                ]">
                    <a-input-password v-model:value="formState.currentPassword" />
                </a-form-item>

                <!-- Mật khẩu mới -->
                <a-form-item label="Mật khẩu mới" name="newPassword" :rules="[
                    { required: true, message: 'Vui lòng nhập mật khẩu mới' },
                    { min: 6, message: 'Tối thiểu 6 ký tự' }
                ]">
                    <a-input-password v-model:value="formState.newPassword" />
                </a-form-item>

                <!-- Xác nhận -->
                <a-form-item label="Xác nhận mật khẩu" name="confirmPassword" :rules="[
                    { required: true, message: 'Vui lòng xác nhận mật khẩu' }
                ]">
                    <a-input-password v-model:value="formState.confirmPassword" />
                </a-form-item>

            </a-card>

            <div class="action-bar">

                <a-button @click="$router.back()">
                    HUỶ
                </a-button>

                <a-button type="primary" html-type="submit" :loading="loading">
                    ĐỔI MẬT KHẨU
                </a-button>

            </div>

        </a-form>

    </AdminLayout>
</template>

<style scoped>
.page-title {
    font-size: 20px;
    font-weight: 600;
}

.form {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.section-card {
    border-radius: 12px;
}

.action-bar {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
}
</style>