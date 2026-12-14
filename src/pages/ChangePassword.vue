<template>
    <AdminLayout>
        <PageHeader title="Đổi mật khẩu" subtitle="Sau khi đổi mật khẩu, bạn cần đăng nhập lại" back="/dashboard" />

        <a-form class="form-page form-page--narrow" :model="formState" layout="vertical" @finish="submit">
            <a-card title="Mật khẩu đăng nhập">
                <a-form-item label="Mật khẩu hiện tại" name="currentPassword"
                    :rules="[{ required: true, message: 'Vui lòng nhập mật khẩu hiện tại' }]">
                    <a-input-password v-model:value="formState.currentPassword" autofocus />
                </a-form-item>

                <a-form-item label="Mật khẩu mới" name="newPassword" :rules="[
                    { required: true, message: 'Vui lòng nhập mật khẩu mới' },
                    { min: 6, message: 'Mật khẩu cần tối thiểu 6 ký tự' },
                ]">
                    <a-input-password v-model:value="formState.newPassword" />
                </a-form-item>

                <a-form-item label="Nhập lại mật khẩu mới" name="confirmPassword" :rules="[
                    { required: true, message: 'Vui lòng nhập lại mật khẩu mới' },
                    { validator: matchNewPassword },
                ]">
                    <a-input-password v-model:value="formState.confirmPassword" />
                </a-form-item>

                <div class="form-actions">
                    <a-button @click="router.push('/dashboard')">Hủy</a-button>
                    <a-button type="primary" html-type="submit" :loading="loading">Đổi mật khẩu</a-button>
                </div>
            </a-card>
        </a-form>
    </AdminLayout>
</template>

<script setup lang="ts">
import { reactive, ref } from "vue";
import { message } from "ant-design-vue";
import { useRouter } from "vue-router";
import AdminLayout from "../layouts/AdminLayout.vue";
import PageHeader from "../components/PageHeader.vue";
import { errorMessage } from "../helpers/error.ts";

const router = useRouter();
const loading = ref(false);

const formState = reactive({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
});

const matchNewPassword = (_rule: unknown, value: string) => {
    if (value && value !== formState.newPassword) {
        return Promise.reject("Mật khẩu nhập lại không khớp");
    }
    return Promise.resolve();
};

const submit = async () => {
    loading.value = true;

    try {
        const res = await window.api.changePassword({
            currentPassword: formState.currentPassword,
            newPassword: formState.newPassword,
        });

        if (!res.ok) throw new Error(res.error);

        message.success("Đã đổi mật khẩu. Vui lòng đăng nhập lại.");
        localStorage.removeItem("user");
        router.push("/login");
    } catch (err) {
        message.error(errorMessage(err, "Đổi mật khẩu thất bại"));
    } finally {
        loading.value = false;
    }
};
</script>

<style scoped>
.form-page--narrow {
    max-width: 520px;
}
</style>
