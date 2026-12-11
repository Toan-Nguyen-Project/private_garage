<template>
    <AdminLayout>
        <div class="top">
            <div>
                <h1 class="title">Sao lưu dữ liệu</h1>
                <p class="subtitle">
                    Sao lưu và khôi phục toàn bộ dữ liệu của phần mềm
                </p>
            </div>
        </div>

        <a-row :gutter="16" class="mb-16">
            <a-col :span="12">
                <a-card title="Sao lưu ra file">
                    <p class="hint">
                        Lưu toàn bộ dữ liệu hiện tại thành một file. Nên cất file này ở USB
                        hoặc một máy khác để phòng khi máy tính hỏng.
                    </p>
                    <a-button type="primary" :loading="exporting" @click="handleExport">
                        <template #icon>
                            <SaveOutlined />
                        </template>
                        Sao lưu ngay
                    </a-button>
                </a-card>
            </a-col>

            <a-col :span="12">
                <a-card title="Khôi phục từ file">
                    <p class="hint">
                        Thay toàn bộ dữ liệu hiện tại bằng dữ liệu trong một file sao lưu.
                        Phần mềm sẽ khởi động lại sau khi khôi phục.
                    </p>
                    <a-button danger :loading="restoring" @click="confirmRestoreFromFile">
                        <template #icon>
                            <UploadOutlined />
                        </template>
                        Chọn file để khôi phục
                    </a-button>
                </a-card>
            </a-col>
        </a-row>

        <a-card title="Các bản sao lưu trên máy này">
            <template #extra>
                <a-button size="small" @click="openFolder">
                    <template #icon>
                        <FolderOpenOutlined />
                    </template>
                    Mở thư mục
                </a-button>
            </template>

            <p class="hint">
                Phần mềm tự sao lưu mỗi ngày một lần khi khởi động và giữ lại
                14 bản gần nhất. Trước mỗi lần khôi phục, dữ liệu đang dùng cũng được giữ lại ở đây.
            </p>

            <a-table :columns="columns" :data-source="items" :loading="loading" rowKey="name" bordered
                :pagination="{ pageSize: 10, hideOnSinglePage: true }"
                :locale="{ emptyText: 'Chưa có bản sao lưu nào' }">

                <template #bodyCell="{ column, record }">

                    <template v-if="column.key === 'createdAt'">
                        {{ formatDate(record.createdAt) }}
                    </template>

                    <template v-if="column.key === 'type'">
                        <a-tag :color="typeMap[record.type].color">
                            {{ typeMap[record.type].text }}
                        </a-tag>
                    </template>

                    <template v-if="column.key === 'size'">
                        {{ formatSize(record.size) }}
                    </template>

                    <template v-if="column.key === 'action'">
                        <div class="action-wrapper">
                            <a-button type="primary" size="small" :disabled="restoring"
                                @click="confirmRestoreStored(record)">
                                Khôi phục
                            </a-button>

                            <a-popconfirm title="Xóa bản sao lưu này?" ok-text="Xóa" cancel-text="Hủy"
                                @confirm="deleteBackup(record.name)">
                                <a-button danger size="small">
                                    Xóa
                                </a-button>
                            </a-popconfirm>
                        </div>
                    </template>

                </template>

            </a-table>
        </a-card>
    </AdminLayout>
</template>

<script setup>
import AdminLayout from "../../layouts/AdminLayout.vue"
import { ref, onMounted } from "vue"
import { Modal, message } from "ant-design-vue"
import { SaveOutlined, UploadOutlined, FolderOpenOutlined } from "@ant-design/icons-vue"
import { formatDate } from "../../helpers/format"

const loading = ref(false)
const exporting = ref(false)
const restoring = ref(false)
const items = ref([])

const typeMap = {
    auto: { text: "Tự động", color: "blue" },
    "pre-restore": { text: "Trước khi khôi phục", color: "orange" },
    manual: { text: "Khác", color: "default" },
}

const columns = [
    { title: "Thời gian", dataIndex: "createdAt", key: "createdAt", width: 200 },
    { title: "Loại", dataIndex: "type", key: "type", width: 180 },
    { title: "Tên file", dataIndex: "name" },
    { title: "Dung lượng", dataIndex: "size", key: "size", width: 130 },
    { title: "Hành động", key: "action", width: 180 },
]

const formatSize = (bytes) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

const fetchData = async () => {
    loading.value = true

    try {
        const res = await window.api.backup.list()

        if (!res.ok) throw new Error(res.error)

        items.value = res.data.items
    } catch (err) {
        message.error(err.message)
    } finally {
        loading.value = false
    }
}

const handleExport = async () => {
    exporting.value = true

    try {
        const res = await window.api.backup.export()

        if (!res.ok) throw new Error(res.error)
        if (res.data.canceled) return

        message.success(`Đã sao lưu vào ${res.data.path}`)
    } catch (err) {
        message.error(err.message)
    } finally {
        exporting.value = false
    }
}

const handleRestoreResult = (res) => {
    if (!res.ok) throw new Error(res.error)
    if (res.data.canceled) {
        restoring.value = false
        return
    }

    Modal.success({
        title: "Khôi phục thành công",
        content: res.data.restarting
            ? "Phần mềm sẽ tự khởi động lại."
            : "Phần mềm sẽ đóng. Hãy mở lại để dùng dữ liệu đã khôi phục.",
        okButtonProps: { style: { display: "none" } },
        closable: false,
        keyboard: false,
    })
}

const runRestore = async (action) => {
    restoring.value = true

    try {
        handleRestoreResult(await action())
    } catch (err) {
        restoring.value = false
        message.error(err.message)
    }
}

const restoreWarning =
    "Toàn bộ dữ liệu hiện tại sẽ được thay bằng dữ liệu trong bản sao lưu. " +
    "Dữ liệu đang dùng sẽ được giữ lại trong danh sách bản sao lưu trên máy này."

const confirmRestoreFromFile = () => {
    Modal.confirm({
        title: "Khôi phục dữ liệu từ file?",
        content: restoreWarning,
        okText: "Chọn file",
        okType: "danger",
        cancelText: "Hủy",
        onOk: () => runRestore(() => window.api.backup.restoreFromFile()),
    })
}

const confirmRestoreStored = (record) => {
    Modal.confirm({
        title: `Khôi phục bản sao lưu lúc ${formatDate(record.createdAt)}?`,
        content: restoreWarning,
        okText: "Khôi phục",
        okType: "danger",
        cancelText: "Hủy",
        onOk: () => runRestore(() => window.api.backup.restoreStored(record.name)),
    })
}

const deleteBackup = async (name) => {
    try {
        const res = await window.api.backup.delete(name)

        if (!res.ok) throw new Error(res.error)

        message.success("Đã xóa bản sao lưu")
        fetchData()
    } catch (err) {
        message.error(err.message)
    }
}

const openFolder = async () => {
    const res = await window.api.backup.openFolder()

    if (!res.ok) message.error(res.error)
}

onMounted(fetchData)
</script>

<style scoped>
.hint {
    color: #888;
    margin-bottom: 16px;
}
</style>
