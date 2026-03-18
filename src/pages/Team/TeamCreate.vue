<script setup>
import { reactive, ref, onMounted } from "vue";
import { message } from "ant-design-vue";
import { useRouter } from "vue-router";
import AdminLayout from "../../layouts/AdminLayout.vue";

const router = useRouter();
const loading = ref(false);


const formState = reactive({
    name: "",
    rank: "",
    position: "",
});

const submit = async () => {
    loading.value = true;

    try {
        const payload = { ...formState };

        const res = await window.api.teamMember.create(payload);

        if (!res.ok) throw new Error(res.error);

        message.success("Tạo thợ sửa chữa thành công");

        router.push("/teams");
    } catch (err) {
        message.error(err.message || "Tạo thất bại");
    }

    loading.value = false;
};
</script>

<template>
    <AdminLayout>

        <h2 class="page-title">
            THÊM THỢ SỬA CHỮA
        </h2>

        <a-form :model="formState" layout="vertical" class="form" @finish="submit">

            <a-card title="Thông tin thợ sửa chữa" class="section-card">

                <a-form-item label="Tên thợ" name="name" :rules="[
                    { required: true, message: 'Vui lòng nhập tên' }
                ]">
                    <a-input v-model:value="formState.name" />
                </a-form-item>

                <a-form-item label="Cấp bậc" name="rank">
                    <a-input v-model:value="formState.rank" placeholder="Ví dụ: Thượng sĩ" />
                </a-form-item>

                <a-form-item label="Chức vụ / chuyên môn" name="position">
                    <a-input v-model:value="formState.position" placeholder="Ví dụ: Kỹ thuật động cơ" />
                </a-form-item>

            </a-card>

            <div class="action-bar">

                <a-button @click="$router.back()">
                    HUỶ
                </a-button>

                <a-button type="primary" html-type="submit" :loading="loading">
                    LƯU
                </a-button>

            </div>

        </a-form>

    </AdminLayout>
</template>

<style scoped>
.section-card {
    margin-bottom: 1rem;
}

.action-bar {
    display: flex;
    flex-direction: row;
    justify-content: flex-end;
    gap: 1rem;
}
</style>