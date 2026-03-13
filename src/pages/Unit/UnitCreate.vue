<template>
    <AdminLayout>

        <div class="container">

            <h2 class="page-title">
                Thêm đơn vị
            </h2>

            <a-card title="Thông tin đơn vị">

                <a-form ref="formRef" :model="formState" layout="vertical" @finish="submit">

                    <a-form-item label="Tên đơn vị" name="name" :rules="[
                        { required: true, message: 'Vui lòng nhập tên đơn vị' }
                    ]">
                        <a-input v-model:value="formState.name" placeholder="VD: Tiểu đoàn 1" />
                    </a-form-item>

                    <div class="action-bar">

                        <a-button @click="router.back()">
                            Hủy
                        </a-button>

                        <a-button type="primary" html-type="submit" :loading="loading">
                            Lưu đơn vị
                        </a-button>

                    </div>

                </a-form>

            </a-card>

        </div>

    </AdminLayout>
</template>

<script setup>
import { reactive, ref } from "vue"
import { message } from "ant-design-vue"
import { useRouter } from "vue-router"
import AdminLayout from "../../layouts/AdminLayout.vue"

const router = useRouter()

const loading = ref(false)

const formRef = ref()

const formState = reactive({
    name: ""
})

const submit = async () => {

    try {

        await formRef.value.validate()

        loading.value = true

        const res = await window.api.unit.create({
            ...formState
        })

        if (!res.ok) throw new Error(res.error)

        message.success("Thêm đơn vị thành công")

        router.push("/units")

    } catch (err) {

        if (err.errorFields) return

        message.error(err.message || "Tạo đơn vị thất bại")
    }

    loading.value = false
}
</script>

<style scoped>
.container {
    max-width: 700px;
}

.page-title {
    font-size: 20px;
    font-weight: 600;
    margin-bottom: 16px;
}

.action-bar {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 16px;
}
</style>