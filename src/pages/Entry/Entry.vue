<template>
    <AdminLayout>
        <div class="container">

            <!-- HEADER -->
            <div class="top">
                <div>
                    <h1 class="title">Vật Tư và Phụ Tùng</h1>
                    <p class="subtitle">
                        Quản lý vật tư trong kho garage
                    </p>
                </div>

                <router-link to="/entry/create">
                    <a-button type="primary">
                        + Tiếp nhận xe
                    </a-button>
                </router-link>
            </div>
        </div>
    </AdminLayout>
</template>

<script setup>
import AdminLayout from "../../layouts/AdminLayout.vue";
</script>