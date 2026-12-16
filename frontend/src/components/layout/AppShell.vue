<script setup lang="ts">
  import AppIcon from '../ui/AppIcon.vue'
  import { useRoute } from 'vue-router'

  const route = useRoute()

  const logoUrl = `${import.meta.env.BASE_URL}branding/mas4jnp-logo-transparent.png`

  const nav = [
    { to: '/overview', label: 'Overview', icon: 'grid' },
    { to: '/leaderboard', label: 'Leaderboard', icon: 'trophy' },
    { to: '/attempts', label: 'Attempts', icon: 'file' },
    { to: '/data', label: 'Data', icon: 'database' },
    { to: '/submit', label: 'Submit', icon: 'upload' },
    // { to: '/upload', label: '결과 업로드', icon: 'upload' },
  ] as const
</script>

<template>
  <div class="app-shell min-h-screen bg-slate-50 text-slate-900">
    <header class="topbar sticky top-0 z-20 flex items-center border-b border-slate-200 bg-white">
      <RouterLink
        class="brand"
        to="/overview">
        <img
          class="brand-logo"
          :src="logoUrl"
          alt="MAS4JnP 프로젝트 로고"
          width="60"
          height="60" />
        <span>
          <strong class="font-extrabold">Agent Challenge</strong>
          <small>2026</small>
        </span>
      </RouterLink>
      <nav
        class="main-nav flex items-stretch"
        aria-label="주 메뉴">
        <RouterLink
          v-for="item in nav"
          :key="item.to"
          :class="{ 'router-link-active': item.to === '/leaderboard' && route.name === 'leaderboard-allocation' }"
          :to="item.to">
          <AppIcon :name="item.icon" />{{ item.label }}
        </RouterLink>
      </nav>
    </header>
    <main class="page-container mx-auto w-full h-full">
      <slot />
    </main>
  </div>
</template>
