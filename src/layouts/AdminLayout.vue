<template>
    <a-layout style="min-height: 100vh">
        <a-layout-sider collapsible>
            <div class="logo">PRIVATE GARAGE</div>

            <a-menu theme="dark" mode="inline">
                <a-menu-item key="1" @click="$router.push('/')">
                    Dashboard
                </a-menu-item>

                <a-menu-item key="2" @click="$router.push('/vehicles')">
                    Vehicles
                </a-menu-item>
            </a-menu>
        </a-layout-sider>

        <a-layout>
            <a-layout-header style="background: #fff">
                Admin Panel
            </a-layout-header>

            <a-layout-content style="margin: 16px">
                <slot />
            </a-layout-content>
        </a-layout>
    </a-layout>
</template>