<script setup>
import { reactive, ref, onMounted } from "vue"
import { message } from "ant-design-vue"
import { useRouter, useRoute } from "vue-router"
import AdminLayout from "../../layouts/AdminLayout.vue"

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const formRef = ref()

const id = route.params.id

const formState = reactive({
    name: ""
})

/*
|--------------------------------------------------------------------------
| LOAD DATA
|--------------------------------------------------------------------------
*/
const loadData = async () => {

    loading.value = true

    try {

        const res = await window.api.unit.getById(Number(id))

        if (!res.ok) throw new Error(res.error)

        Object.assign(formState, res.data)

    } catch (err) {

        message.error(err.message || "Không tải được dữ liệu")

        router.push("/units")
    }

    loading.value = false
}

/*
|--------------------------------------------------------------------------
| SUBMIT UPDATE
|--------------------------------------------------------------------------
*/
const submit = async () => {

    try {

        await formRef.value.validate()

        loading.value = true

        const res = await window.api.unit.update(Number(id), {
            ...formState
        })

        if (!res.ok) throw new Error(res.error)

        message.success("Cập nhật thành công")

        router.push("/units")

    } catch (err) {

        if (err.errorFields) return

        message.error(err.message || "Cập nhật thất bại")
    }

    loading.value = false
}

onMounted(loadData)
</script>

<template>
    <AdminLayout>
        <h2 class="page-title">
            SỬA ĐƠN VỊ
        </h2>

        <a-form ref="formRef" :model="formState" layout="vertical">
            <a-card title="Chỉnh sửa đơn vị" :loading="loading" class="section-card">

                <a-form-item label="Tên đơn vị" name="name" :rules="[
                    { required: true, message: 'Vui lòng nhập tên đơn vị' }
                ]">
                    <a-input v-model:value="formState.name" />
                </a-form-item>

            </a-card>
            <div class="action-bar">
                <a-button @click="router.back()">
                    Hủy
                </a-button>
                <a-button type="primary" :loading="loading" @click="submit">
                    Cập nhật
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