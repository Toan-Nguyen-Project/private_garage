<script setup>
import { message } from 'ant-design-vue';
import { reactive } from "vue";

const formState = reactive({
    email: "",
    password: "",
});

const onFinish = () => {
    console.log('ád')
};
</script>

<template>
    <div class="login-container">
        <a-card style="width: 400px">
            <h2 class="mb-6 text-center text-xl font-bold">Admin Login</h2>

            <a-form :model="formState" layout="vertical" autocomplete="off" @finish="onFinish">
                <a-form-item name="email" :rules="[{ required: true, message: 'Please input email!' }]">
                    <a-input v-model:value="formState.email" placeholder="Email" />
                </a-form-item>

                <a-form-item name="password" :rules="[{ required: true, message: 'Please input password!' }]">
                    <a-input-password v-model:value="formState.password" placeholder="Password" />
                </a-form-item>

                <!-- <a-form-item name="remember">
                    <a-checkbox v-model:checked="form.remember">
                        Remember me
                    </a-checkbox>
                </a-form-item> -->

                <a-button type="primary" html-type="submit" block>
                    Login
                </a-button>
            </a-form>
        </a-card>
    </div>
</template>

<style scoped>
.login-container {
    height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    background: #f0f2f5;
}
</style>