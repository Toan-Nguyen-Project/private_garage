<script setup lang="ts">
import { message } from "ant-design-vue";
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import {
    UserOutlined,
    LockOutlined,
    CarOutlined,
    TeamOutlined,
    BarChartOutlined,
} from "@ant-design/icons-vue";
import BrandMark from "../components/BrandMark.vue";

const router = useRouter();
const loading = ref(false);

const formState = reactive({
    username: "",
    password: "",
});

const features = [
    { icon: CarOutlined, text: "Tiếp nhận, theo dõi và bàn giao xe trong xưởng" },
    { icon: TeamOutlined, text: "Phân công tổ sửa chữa, ghi nhận vật tư sử dụng" },
    { icon: BarChartOutlined, text: "Báo cáo thống kê theo kỳ, xuất file Excel" },
];

const onFinish = async () => {
    loading.value = true;

    try {
        const res = await window.api.login({
            username: formState.username,
            password: formState.password,
        });

        if (!res.ok) {
            message.error(res.error);
            return;
        }

        localStorage.setItem("user", JSON.stringify(res.data));
        message.success("Đăng nhập thành công");
        router.push("/dashboard");
    } finally {
        loading.value = false;
    }
};
</script>

<template>
    <div class="login">
        <section class="login__brand">
            <div class="login__brand-top">
                <BrandMark :size="44" />
                <span class="login__brand-name">Quản lý xưởng</span>
            </div>

            <div class="login__brand-body">
                <h1 class="login__headline">Hệ thống quản lý<br />xe ra vào xưởng</h1>
                <p class="login__lead">
                    Quản lý toàn bộ quá trình xe vào xưởng, sửa chữa, bảo dưỡng và bàn giao.
                </p>

                <ul class="login__features">
                    <li v-for="feature in features" :key="feature.text">
                        <span class="login__feature-icon">
                            <component :is="feature.icon" />
                        </span>
                        {{ feature.text }}
                    </li>
                </ul>
            </div>

            <div class="login__brand-footer">Dữ liệu được lưu trên máy tính này</div>
        </section>

        <section class="login__form-side">
            <div class="login__form-wrap">
                <h2 class="login__title">Đăng nhập</h2>
                <p class="login__subtitle">Nhập tài khoản để tiếp tục làm việc</p>

                <a-form :model="formState" layout="vertical" autocomplete="off" :required-mark="false"
                    @finish="onFinish">
                    <a-form-item label="Tên đăng nhập" name="username"
                        :rules="[{ required: true, message: 'Vui lòng nhập tên đăng nhập' }]">
                        <a-input v-model:value="formState.username" size="large" placeholder="Tên đăng nhập"
                            autofocus>
                            <template #prefix>
                                <UserOutlined class="login__input-icon" />
                            </template>
                        </a-input>
                    </a-form-item>

                    <a-form-item label="Mật khẩu" name="password"
                        :rules="[{ required: true, message: 'Vui lòng nhập mật khẩu' }]">
                        <a-input-password v-model:value="formState.password" size="large" placeholder="Mật khẩu">
                            <template #prefix>
                                <LockOutlined class="login__input-icon" />
                            </template>
                        </a-input-password>
                    </a-form-item>

                    <a-button type="primary" html-type="submit" size="large" block :loading="loading"
                        class="login__submit">
                        Đăng nhập
                    </a-button>
                </a-form>
            </div>
        </section>
    </div>
</template>

<style scoped>
.login {
    display: grid;
    grid-template-columns: minmax(420px, 46%) 1fr;
    height: 100vh;
    background: #ffffff;
}

.login__brand {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 40px 56px;
    overflow: hidden;
    color: #ffffff;
    background:
        radial-gradient(circle at 85% 15%, rgba(140, 165, 80, 0.35) 0, transparent 45%),
        linear-gradient(160deg, #2b3320 0%, #1c2114 60%, #151910 100%);
}

.login__brand::after {
    content: "";
    position: absolute;
    inset: 0;
    background-image:
        linear-gradient(rgba(255, 255, 255, 0.035) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.035) 1px, transparent 1px);
    background-size: 32px 32px;
    pointer-events: none;
}

.login__brand > * {
    position: relative;
    z-index: 1;
}

.login__brand-top {
    display: flex;
    align-items: center;
    gap: 12px;
}

.login__brand-name {
    font-size: 17px;
    font-weight: 650;
}

.login__headline {
    margin: 0 0 16px;
    color: #ffffff;
    font-size: 34px;
    font-weight: 700;
    line-height: 1.25;
}

.login__lead {
    max-width: 420px;
    margin: 0 0 32px;
    color: rgba(255, 255, 255, 0.72);
    font-size: 15px;
    line-height: 1.6;
}

.login__features {
    display: flex;
    flex-direction: column;
    gap: 14px;
    margin: 0;
    padding: 0;
    list-style: none;
    color: rgba(255, 255, 255, 0.88);
}

.login__features li {
    display: flex;
    align-items: center;
    gap: 12px;
}

.login__feature-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 8px;
    color: #d5e0b0;
    background: rgba(255, 255, 255, 0.08);
}

.login__brand-footer {
    color: rgba(255, 255, 255, 0.45);
    font-size: 13px;
}

.login__form-side {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 40px;
}

.login__form-wrap {
    width: 100%;
    max-width: 360px;
}

.login__title {
    margin: 0 0 6px;
    font-size: 26px;
    font-weight: 700;
    color: var(--text);
}

.login__subtitle {
    margin: 0 0 28px;
    color: var(--text-secondary);
}

.login__input-icon {
    color: var(--text-tertiary);
}

.login__submit {
    margin-top: 8px;
}
</style>
