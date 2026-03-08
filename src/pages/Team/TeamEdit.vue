<script setup>
import { reactive, ref, onMounted, computed } from "vue";
import { message, Modal } from "ant-design-vue";
import { useRouter, useRoute } from "vue-router";
import AdminLayout from "../../layouts/AdminLayout.vue";

const router = useRouter();
const route = useRoute();

const teamId = Number(route.params.id);

const loading = ref(false);
const memberLoading = ref(false);

const members = ref([]);
const users = ref([]);

const addModal = ref(false);
const selectedUser = ref(null);

const formState = reactive({
    name: "",
    leaderId: null,
    description: "",
});



/* ================================
FETCH TEAM
================================ */

const fetchTeam = async () => {
    try {

        const res = await window.api.team.getById(teamId);

        if (!res.ok) throw new Error(res.error);

        Object.assign(formState, res.data);

    } catch (err) {

        message.error(err.message || "Không tải được thông tin tổ");

    }
};



/* ================================
FETCH MEMBERS
================================ */

const fetchMembers = async () => {

    memberLoading.value = true;

    try {

        const res = await window.api.teamMember.list(teamId);

        if (!res.ok) throw new Error(res.error);

        members.value = res.data;

    } catch (err) {

        message.error(err.message || "Không tải được thành viên");

    }

    memberLoading.value = false;

};



/* ================================
FETCH USERS
================================ */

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



/* ================================
USERS NOT IN TEAM
================================ */

const availableUsers = computed(() => {

    const memberIds = members.value.map(m => m.userId);

    return users.value.filter(u => !memberIds.includes(u.id));

});



/* ================================
UPDATE TEAM
================================ */

const submit = async () => {

    loading.value = true;

    try {

        const payload = { ...formState };

        const res = await window.api.team.update(teamId, payload);

        if (!res.ok) throw new Error(res.error);

        message.success("Cập nhật tổ thành công");

        router.push("/teams");

    } catch (err) {

        message.error(err.message || "Cập nhật thất bại");

    }

    loading.value = false;

};



/* ================================
ADD MEMBER
================================ */

const addMember = async () => {

    if (!selectedUser.value) {
        message.warning("Chọn thành viên");
        return;
    }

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

        await fetchMembers();

    } catch (err) {

        message.error(err.message || "Thêm thành viên thất bại");

    }

};



/* ================================
REMOVE MEMBER
================================ */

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



/* ================================
INIT
================================ */

onMounted(async () => {

    await fetchTeam();
    await fetchMembers();
    await fetchUsers();

});
</script>

<template>

    <AdminLayout>

        <h2 class="page-title">
            CHỈNH SỬA TỔ SỬA CHỮA
        </h2>



        <a-form :model="formState" layout="vertical" class="form" @finish="submit">

            <a-card title="Thông tin tổ" class="section-card">

                <a-form-item label="Tên tổ" name="name" :rules="[{ required: true, message: 'Nhập tên tổ' }]">
                    <a-input v-model:value="formState.name" />
                </a-form-item>


                <a-form-item label="Tổ trưởng">

                    <a-select v-model:value="formState.leaderId" allow-clear placeholder="Chọn tổ trưởng">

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

                <a-button @click="router.push('/teams')">
                    HUỶ
                </a-button>

                <a-button type="primary" html-type="submit" :loading="loading">
                    LƯU THAY ĐỔI
                </a-button>

            </div>

        </a-form>



        <a-card title="Thành viên tổ" class="section-card" style="margin-top:20px">

            <div style="margin-bottom:12px">

                <a-button type="primary" @click="addModal = true">
                    + Thêm thành viên
                </a-button>

            </div>


            <a-table :data-source="members" rowKey="userId" :loading="memberLoading" :pagination="false" bordered>

                <a-table-column title="Họ tên" dataIndex="fullName" />

                <a-table-column title="Cấp bậc" dataIndex="rank" />

                <a-table-column title="Hành động">

                    <template #default="{ record }">

                        <a-popconfirm title="Xóa thành viên?" description="Thành viên sẽ bị loại khỏi tổ sửa chữa"
                            ok-text="Xóa" cancel-text="Hủy" @confirm="removeMember(record.userId)">
                            <a-button danger size="small">
                                Xoá
                            </a-button>
                        </a-popconfirm>

                    </template>

                </a-table-column>

            </a-table>

        </a-card>



        <a-modal v-model:open="addModal" title="Thêm thành viên" @ok="addMember" @cancel="selectedUser = null">

            <a-select v-model:value="selectedUser" style="width:100%" placeholder="Chọn kỹ thuật viên">

                <a-select-option v-for="u in availableUsers" :key="u.id" :value="u.id">
                    {{ u.fullName }}
                </a-select-option>

            </a-select>

        </a-modal>

    </AdminLayout>

</template>

<style scoped></style>