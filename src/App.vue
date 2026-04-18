<template>
  <TopNav
    v-if="showTopNav"
    :title="pageTitle"
    :showBack="showBack"
  />
  <router-view />
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import TopNav from '@/components/layout/TopNav.vue'

const route = useRoute()

const showTopNav = computed(() => route.path !== '/login')
const pageTitle = computed(() => route.meta?.title || route.name || '乡村颐养家居系统')
const showBack = computed(() => route.path !== '/dashboard' && route.path !== '/')
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  width: 100%;
  height: 100%;
  font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB',
    'Microsoft YaHei', '微软雅黑', Arial, sans-serif;
}
</style>