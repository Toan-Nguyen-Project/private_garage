<script setup>
import { reactive, ref, onMounted } from "vue"
import { message } from "ant-design-vue"
import { useRouter, useRoute } from "vue-router"
import AdminLayout from "../../layouts/AdminLayout.vue"

const router = useRouter()
const route = useRoute()

const memberId = Number(route.params.id)

const loading = ref(false)

const formState = reactive({
    name: "",
    rank: "",
    position: ""
})


/* ================================
FETCH MEMBER
================================ */

const fetchMember = async () => {
    try {

        const res = await window.api.teamMember.get(memberId)

        if (!res.ok) throw new Error(res.error)

        Object.assign(formState, res.data)

    } catch (err) {

        message.error(err.message || "Không tải được dữ liệu")

    }
}


/* ================================
UPDATE MEMBER
================================ */

const submit = async () => {

    loading.value = true

    try {

        const payload = { ...formState }

        const res = await window.api.teamMember.update(memberId, payload)

        if (!res.ok) throw new Error(res.error)

        message.success("Cập nhật thành công")

        router.push("/teams")

    } catch (err) {

        message.error(err.message || "Cập nhật thất bại")

    }

    loading.value = false

}


/* ================================
INIT
================================ */

onMounted(fetchMember)

</script>

<template>

    <AdminLayout>

        <h2 class="page-title">
            CHỈNH SỬA THỢ SỬA CHỮA
        </h2>

        <a-form :model="formState" layout="vertical" class="form" @finish="submit">

            <a-card title="Thông tin thợ sửa chữa" class="section-card">

                <a-form-item label="Tên thợ" name="name" :rules="[{ required: true, message: 'Nhập tên thợ' }]">
                    <a-input v-model:value="formState.name" />
                </a-form-item>


                <a-form-item label="Cấp bậc">
                    <a-input v-model:value="formState.rank" placeholder="Ví dụ: Thượng sĩ" />
                </a-form-item>


                <a-form-item label="Chức vụ / chuyên môn">
                    <a-input v-model:value="formState.position" placeholder="Ví dụ: Kỹ thuật động cơ" />
                </a-form-item>

            </a-card>


            <div class="action-bar">

                <a-button @click="router.push('/teams')">
                    HUỶ
                </a-button>

                <a-button type="primary" html-type="submit" :loading="loading">
                    CẬP NHẬT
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