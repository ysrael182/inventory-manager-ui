<template>
  <v-app>
    <!-- Top bar -->
    <v-app-bar v-if="!isLoginPage" app class="app-topbar" height="72" density="compact">
      <template #prepend>
        <v-btn
          icon
          variant="text"
          class="d-lg-none"
          :aria-label="drawer ? 'Cerrar menú' : 'Abrir menú'"
          @click="drawer = !drawer"
        >
          <v-icon>{{ drawer ? 'mdi-close' : 'mdi-menu' }}</v-icon>
        </v-btn>
      </template>

      <v-app-bar-title class="app-brand">
        <img class="app-brand-logo" src="@/assets/library-icon.png" alt="Michi-Tech library logo" />
      </v-app-bar-title>

      <template #append>
        <div class="app-topbar-status d-none d-md-flex align-center gap-2">
          <v-icon icon="mdi-store-outline" size="20" />
          <span>usuario logueado: {{ currentUserName }}</span>
        </div>
        <div class="d-md-none" style="width: 40px" />
      </template>
    </v-app-bar>

    <!-- Sidebar -->
    <Sidebar v-if="!isLoginPage" v-model="drawer" />

    <!-- Main content -->
    <v-main>
      <Toast />
      <router-view />
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { useRoute } from 'vue-router';
  import { useDisplay } from 'vuetify';
  import { getCurrentUserName } from '@/utills/getCurrentUserName';
  import Toast from '@/components/Toast.vue';
  import Sidebar from '@/components/Sidebar.vue';

  const route = useRoute();
  const display = useDisplay();
  const drawer = ref(false);

  const isLoginPage = computed(() => route.name === 'Login');
  const isMobile = computed(() => display.xs.value || display.sm.value);
  const currentUserName = computed(() => getCurrentUserName() || 'Invitado');
</script>

<style scoped>
  .app-topbar {
    background: rgb(var(--v-theme-surface));
    border-bottom: 1px solid rgb(var(--v-theme-outline-variant));
    z-index: 10;
  }

  .app-brand {
    display: flex;
    align-items: center;
    gap: 8px;
    text-decoration: none;
    color: inherit;
  }

  .app-brand-logo {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: rgba(var(--v-theme-primary), 0.1);
  }

  .app-topbar-status {
    font-size: 0.8125rem;
    color: rgb(var(--v-theme-on-surface-variant));
    white-space: nowrap;
  }
</style>
