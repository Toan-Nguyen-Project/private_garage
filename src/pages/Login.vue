<template>
    <div class="login-wrapper">
        <a-card title="Garage Login" style="width: 350px">
            <a-form :model="form" :rules="rules" layout="vertical" @finish="onLogin">
                <a-form-item label="Username" name="username">
                    <a-input v-model:value="form.username" placeholder="Username" />
                </a-form-item>

                <a-form-item label="Password" name="password">
                    <a-input-password v-model:value="form.password" placeholder="Password" />
                </a-form-item>

                <a-button type="primary" html-type="submit" block>
                    Login
                </a-button>
            </a-form>
        </a-card>
    </div>
</template>

<script setup>
import { reactive } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";

const router = useRouter();
const auth = useAuthStore();

const form = reactive({
    username: "",
    password: "",
});

const rules = {
    username: [
        { required: true, message: "Vui lòng nhập username" },
        { min: 3, message: "Username ít nhất 3 ký tự" },
    ],
    password: [
        { required: true, message: "Vui lòng nhập mật khẩu" },
        { min: 3, message: "Mật khẩu ít nhất 3 ký tự" },
    ],
};

const onLogin = async () => {
    console.log("Login form submitted", form);

    const res = await window.api.login({ ...form });

    if (res?.success) {
        auth.login(res.user);
        router.push("/dashboard");
    } else {
        alert("Sai tài khoản");
    }
};
</script>