<template>
  <v-navigation-drawer
    app
    :permanent="!isMobile"
    :temporary="isMobile"
    :model-value="modelValue"
    @update:model-value="emit('update:modelValue', $event)"
    class="app-sidebar"
    :width="isMobile ? 280 : 248"
    location="start"
    open-on-hover
  >
    <div class="sidebar-header">
      <div class="sidebar-profile">
        <v-avatar color="primary" size="44">
          <v-icon icon="mdi-account-outline" size="24" />
        </v-avatar>
        <div>
          <strong>Administración</strong>
          <span>Sesión activa</span>
        </div>
      </div>
      <v-btn
        v-if="isMobile && modelValue"
        icon
        variant="text"
        class="sidebar-close-btn"
        aria-label="Cerrar menú"
        @click="emit('update:modelValue', false)"
      >
        <v-icon>mdi-close</v-icon>
      </v-btn>
    </div>

    <v-list nav class="sidebar-navigation">
      <template v-if="isAuthenticated">
        <div class="sidebar-section-label">Gestión</div>
        <v-list-item prepend-icon="mdi-view-dashboard" title="Dashboard" to="/" @click="closeDrawer" />
        <v-list-item prepend-icon="mdi-cash" title="Ventas" to="/sales" @click="closeDrawer" />
        <v-list-item prepend-icon="mdi-cart-arrow-down" title="Compras" to="/purchases" @click="closeDrawer" />
        <v-list-item prepend-icon="mdi-package-variant" title="Productos" to="/products" @click="closeDrawer" />
        <v-list-item prepend-icon="mdi-truck" title="Proveedores" to="/providers" @click="closeDrawer" />
        <v-list-item prepend-icon="mdi-ruler" title="Unidades" to="/units" @click="closeDrawer" />
        <div class="sidebar-section-label">Análisis</div>
        <v-list-item prepend-icon="mdi-chart-bar" title="Reportes" to="/reports" @click="closeDrawer" />
      </template>

      <v-list-item v-if="!isAuthenticated" prepend-icon="mdi-login" title="Login" to="/login" @click="closeDrawer" />
    </v-list>

    <div v-if="isAuthenticated" class="sidebar-footer">
      <v-list-item prepend-icon="mdi-logout" title="Cerrar sesión" @click="logout" />
    </div>
  </v-navigation-drawer>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { useDisplay } from 'vuetify';

  const props = defineProps<{
    modelValue: boolean
  }>();

  const emit = defineEmits<{
    (e: 'update:modelValue', value: boolean): void
  }>();

  const display = useDisplay();
  const isMobile = computed(() => display.xs.value || display.sm.value);

  const isAuthenticated = computed(() => !!localStorage.getItem('token'));

  function logout() {
    localStorage.removeItem('token');
    window.location.href = '/login';
  }

  function closeDrawer() {
    if (isMobile.value) {
      emit('update:modelValue', false);
    }
  }
</script>

<style scoped>
  .sidebar-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding: 16px;
  }

  .sidebar-close-btn {
    margin-top: 8px;
  }
</style>
