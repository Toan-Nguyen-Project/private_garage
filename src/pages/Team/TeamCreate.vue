<template>
    <AdminLayout>
        <PageHeader title="Thêm thợ sửa chữa" subtitle="Thợ được thêm sẽ có thể phân công vào phiếu sửa chữa"
            back="/teams" />

        <a-form class="form-page" :model="formState" layout="vertical" @finish="submit">
            <a-card title="Thông tin thợ">
                <a-row :gutter="20">
                    <a-col :span="24">
                        <a-form-item label="Họ và tên" name="name"
                            :rules="[{ required: true, whitespace: true, message: 'Vui lòng nhập họ tên' }]">
                            <a-input v-model:value="formState.name" placeholder="VD: Nguyễn Văn A" autofocus />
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
                    <a-button type="primary" html-type="submit" :loading="loading">Lưu thợ</a-button>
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
    rank: "",
    position: "",
});

const submit = async () => {
    loading.value = true;

    try {
        const res = await window.api.teamMember.create({ ...formState });

        if (!res.ok) throw new Error(res.error);

        message.success("Đã thêm thợ sửa chữa");
        router.push("/teams");
    } catch (err) {
        message.error(errorMessage(err, "Không thêm được thợ"));
    } finally {
        loading.value = false;
    }
};
</script>
