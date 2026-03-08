<script setup>
import { reactive, ref, onMounted } from "vue";
import { message } from "ant-design-vue";
import { useRouter, useRoute } from "vue-router";
import AdminLayout from "../../layouts/AdminLayout.vue";

const router = useRouter();
const route = useRoute();

const teamId = Number(route.params.id);

const loading = ref(false);
const members = ref([]);
const users = ref([]);

const addModal = ref(false);
const selectedUser = ref(null);

const formState = reactive({
    name: "",
    leaderId: null,
    description: "",
});

const fetchTeam = async () => {
    try {
        const res = await window.api.team.getById(teamId);

        if (!res.ok) throw new Error(res.error);

        Object.assign(formState, res.data);

    } catch (err) {
        message.error(err.message || "Không tải được thông tin tổ");
    }
};

const fetchMembers = async () => {
    try {
        const res = await window.api.teamMember.list(teamId);

        if (!res.ok) throw new Error(res.error);

        members.value = res.data;

    } catch (err) {
        message.error(err.message || "Không tải được thành viên");
    }
};

const fetchUsers = async () => {
    try {
        const res = await window.api.user.list({
            page: 1,
            pageSize: 100,
        });

        if (!res.ok) throw new Error(res.error);

        users.value = res.data.data;

    } catch (err) {
        message.error(err.message || "Không tải được danh sách người dùng");
    }
};

const submit = async () => {
    loading.value = true;

    try {
        const payload = { ...formState };

        const res = await window.api.team.update(teamId, payload);

        if (!res.ok) throw new Error(res.error);

        message.success("Cập nhật tổ thành công");

    } catch (err) {
        message.error(err.message || "Cập nhật thất bại");
    }

    loading.value = false;
};

const addMember = async () => {
    if (!selectedUser.value) return;

    try {
        const payload = {
            teamId,
            userId: selectedUser.value,
        };

        const res = await window.api.teamMember.add(payload);

        if (!res.ok) throw new Error(res.error);

        message.success("Đã thêm thành viên");

        addModal.value = false;
        selectedUser.value = null;

        fetchMembers();

    } catch (err) {
        message.error(err.message || "Thêm thành viên thất bại");
    }
};

const removeMember = async (userId) => {
    try {
        const payload = {
            teamId,
            userId,
        };

        const res = await window.api.teamMember.remove(payload);

        if (!res.ok) throw new Error(res.error);

        message.success("Đã xoá thành viên");

        fetchMembers();

    } catch (err) {
        message.error(err.message || "Xoá thất bại");
    }
};

onMounted(() => {
    fetchTeam();
    fetchMembers();
    fetchUsers();
});
</script>

<template>
    <AdminLayout>

        <h2 class="page-title">
            CHỈNH SỬA TỔ SỬA CHỮA
        </h2>

        <a-form :model="formState" layout="vertical" class="form" @finish="submit">

            <a-card title="Thông tin tổ" class="section-card">

                <a-form-item label="Tên tổ" name="name" :rules="[
                    { required: true, message: 'Nhập tên tổ' }
                ]">
                    <a-input v-model:value="formState.name" />
                </a-form-item>

                <a-form-item label="Tổ trưởng">
                    <a-select v-model:value="formState.leaderId" allow-clear>
                        <a-select-option v-for="u in users" :key="u.id" :value="u.id">
                            {{ u.fullName }}
                        </a-select-option>
                    </a-select>
                </a-form-item>

                <a-form-item label="Mô tả">
                    <a-textarea v-model:value="formState.description" :rows="4" />
                </a-form-item>

            </a-card>

            <div class="action-bar">

                <a-button @click="$router.back()">
                    HUỶ
                </a-button>

                <a-button type="primary" html-type="submit" :loading="loading">
                    LƯU THAY ĐỔI
                </a-button>

            </div>

        </a-form>


        <!-- TEAM MEMBERS -->

        <a-card title="Thành viên tổ" class="section-card" style="margin-top:20px">

            <div style="margin-bottom:12px">
                <a-button type="primary" @click="addModal = true">
                    + Thêm thành viên
                </a-button>
            </div>

            <a-table :data-source="members" rowKey="userId" :pagination="false" bordered>

                <a-table-column title="Họ tên" dataIndex="fullName" />

                <a-table-column title="Cấp bậc" dataIndex="rank" />

                <a-table-column title="Hành động">

                    <template #default="{ record }">

                        <a-button danger size="small" @click="removeMember(record.userId)">
                            Xoá
                        </a-button>

                    </template>

                </a-table-column>

            </a-table>

        </a-card>


        <!-- ADD MEMBER MODAL -->

        <a-modal v-model:open="addModal" title="Thêm thành viên" @cancel="selectedUser = null" @ok="addMember">

            <a-select v-model:value="selectedUser" style="width:100%" placeholder="Chọn kỹ thuật viên">

                <a-select-option v-for="u in users" :key="u.id" :value="u.id">
                    {{ u.fullName }}
                </a-select-option>

            </a-select>

        </a-modal>

    </AdminLayout>
</template>

<style scoped></style>