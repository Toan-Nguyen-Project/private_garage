<template>
    <AdminLayout>
        <PageHeader title="Sao lưu dữ liệu" subtitle="Sao lưu và khôi phục toàn bộ dữ liệu của phần mềm" />

        <a-row :gutter="[16, 16]" class="mb-16">
            <a-col :xs="24" :lg="12">
                <div class="action-tile">
                    <div class="action-tile__icon action-tile__icon--save">
                        <SaveOutlined />
                    </div>
                    <div class="action-tile__body">
                        <h3 class="action-tile__title">Sao lưu ra file</h3>
                        <p class="action-tile__text">
                            Lưu toàn bộ dữ liệu hiện tại thành một file. Nên cất file này ở USB
                            hoặc một máy khác để phòng khi máy tính hỏng.
                        </p>
                        <a-button type="primary" :loading="exporting" @click="handleExport">
                            Sao lưu ngay
                        </a-button>
                    </div>
                </div>
            </a-col>

            <a-col :xs="24" :lg="12">
                <div class="action-tile">
                    <div class="action-tile__icon action-tile__icon--restore">
                        <UploadOutlined />
                    </div>
                    <div class="action-tile__body">
                        <h3 class="action-tile__title">Khôi phục từ file</h3>
                        <p class="action-tile__text">
                            Thay toàn bộ dữ liệu hiện tại bằng dữ liệu trong một file sao lưu.
                            Phần mềm sẽ khởi động lại sau khi khôi phục.
                        </p>
                        <a-button danger :loading="restoring" @click="confirmRestoreFromFile">
                            Chọn file để khôi phục
                        </a-button>
                    </div>
                </div>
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

            <a-alert class="mb-16" type="info" show-icon
                message="Phần mềm tự sao lưu mỗi ngày một lần khi khởi động và giữ lại 14 bản gần nhất. Trước mỗi lần khôi phục, dữ liệu đang dùng cũng được giữ lại ở đây." />

            <a-table :columns="columns" :data-source="items" :loading="loading" rowKey="name"
                :pagination="{ pageSize: 10, hideOnSinglePage: true }"
                :locale="{ emptyText: 'Chưa có bản sao lưu nào' }">

                <template #bodyCell="{ column, record }">
                    <template v-if="column.key === 'createdAt'">
                        {{ formatDate(record.createdAt) }}
                    </template>

                    <template v-else-if="column.key === 'type'">
                        <a-tag :color="typeMap[(record as BackupItem).type].color" :bordered="false">
                            {{ typeMap[(record as BackupItem).type].text }}
                        </a-tag>
                    </template>

                    <template v-else-if="column.key === 'name'">
                        <span class="file-name">{{ record.name }}</span>
                    </template>

                    <template v-else-if="column.key === 'size'">
                        {{ formatSize(record.size) }}
                    </template>

                    <template v-else-if="column.key === 'action'">
                        <div class="table-actions">
                            <a-button type="link" size="small" :disabled="restoring"
                                @click="confirmRestoreStored(record as BackupItem)">
                                <template #icon>
                                    <HistoryOutlined />
                                </template>
                                Khôi phục
                            </a-button>

                            <a-popconfirm title="Xóa bản sao lưu này?" ok-text="Xóa" cancel-text="Hủy"
                                @confirm="deleteBackup(record.name)">
                                <a-button type="link" size="small" danger>
                                    <template #icon>
                                        <DeleteOutlined />
                                    </template>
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

<script setup lang="ts">
import AdminLayout from "../../layouts/AdminLayout.vue"
import PageHeader from "../../components/PageHeader.vue"
import { ref, onMounted, type HTMLAttributes } from "vue"
import { Modal, message, type ButtonProps, type TableColumnsType } from "ant-design-vue"
import {
    SaveOutlined,
    UploadOutlined,
    FolderOpenOutlined,
    HistoryOutlined,
    DeleteOutlined,
} from "@ant-design/icons-vue"
import { formatDate } from "../../helpers/format.js"
import { errorMessage } from "../../helpers/error.ts"
import type { ChannelResult, IpcResponse } from "../../shared/ipcContract.ts"

type BackupItem = ChannelResult<"backup:list">["items"][number]
type RestoreResponse = IpcResponse<ChannelResult<"backup:restoreFromFile">>

const loading = ref(false)
const exporting = ref(false)
const restoring = ref(false)
const items = ref<BackupItem[]>([])

const typeMap: Record<BackupItem["type"], { text: string; color: string }> = {
    auto: { text: "Tự động", color: "blue" },
    "pre-restore": { text: "Trước khi khôi phục", color: "orange" },
    manual: { text: "Khác", color: "default" },
}

const columns: TableColumnsType = [
    { title: "Thời gian", dataIndex: "createdAt", key: "createdAt", width: 200 },
    { title: "Loại", dataIndex: "type", key: "type", width: 180 },
    { title: "Tên file", dataIndex: "name", key: "name" },
    { title: "Dung lượng", dataIndex: "size", key: "size", width: 130 },
    { title: "", key: "action", width: 200 },
]

const formatSize = (bytes: number) => {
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
        message.error(errorMessage(err))
    } finally {
        loading.value = false
    }
}

const handleExport = async () => {
    exporting.value = true

    try {
        const res = await window.api.backup.export()

        if (!res.ok) throw new Error(res.error)
        if ("canceled" in res.data) return

        message.success(`Đã sao lưu vào ${res.data.path}`)
    } catch (err) {
        message.error(errorMessage(err))
    } finally {
        exporting.value = false
    }
}

const handleRestoreResult = (res: RestoreResponse) => {
    if (!res.ok) throw new Error(res.error)
    if ("canceled" in res.data) {
        restoring.value = false
        return
    }

    Modal.success({
        title: "Khôi phục thành công",
        content: res.data.restarting
            ? "Phần mềm sẽ tự khởi động lại."
            : "Phần mềm sẽ đóng. Hãy mở lại để dùng dữ liệu đã khôi phục.",
        // ButtonProps của antd không khai báo style nhưng Vue vẫn truyền thuộc tính này xuống nút.
        okButtonProps: { style: { display: "none" } } as ButtonProps & HTMLAttributes,
        closable: false,
        keyboard: false,
    })
}

const runRestore = async (action: () => Promise<RestoreResponse>) => {
    restoring.value = true

    try {
        handleRestoreResult(await action())
    } catch (err) {
        restoring.value = false
        message.error(errorMessage(err))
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

const confirmRestoreStored = (record: BackupItem) => {
    Modal.confirm({
        title: `Khôi phục bản sao lưu lúc ${formatDate(record.createdAt)}?`,
        content: restoreWarning,
        okText: "Khôi phục",
        okType: "danger",
        cancelText: "Hủy",
        onOk: () => runRestore(() => window.api.backup.restoreStored(record.name)),
    })
}

const deleteBackup = async (name: string) => {
    try {
        const res = await window.api.backup.delete(name)

        if (!res.ok) throw new Error(res.error)

        message.success("Đã xóa bản sao lưu")
        fetchData()
    } catch (err) {
        message.error(errorMessage(err))
    }
}

const openFolder = async () => {
    const res = await window.api.backup.openFolder()

    if (!res.ok) message.error(res.error)
}

onMounted(fetchData)
</script>

<style scoped>
.mb-16 {
    margin-bottom: 16px;
}

.action-tile {
    display: flex;
    gap: 16px;
    height: 100%;
    padding: 20px;
    border: 1px solid var(--border);
    border-radius: 10px;
    background: var(--surface);
}

.action-tile__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 48px;
    height: 48px;
    border-radius: 12px;
    font-size: 22px;
}

.action-tile__icon--save {
    color: var(--brand);
    background: var(--brand-soft);
}

.action-tile__icon--restore {
    color: #c0392b;
    background: #fdecea;
}

.action-tile__title {
    margin: 0 0 6px;
    font-size: 16px;
    font-weight: 600;
}

.action-tile__text {
    margin: 0 0 16px;
    color: var(--text-secondary);
}

.file-name {
    font-family: Consolas, "Cascadia Mono", monospace;
    font-size: 13px;
    color: var(--text-secondary);
}
</style>
