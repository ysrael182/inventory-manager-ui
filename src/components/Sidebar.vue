<template>
  <v-navigation-drawer
    app
    :permanent="!isMobile"
    :temporary="isMobile"
    v-model="drawer"
    class="app-sidebar"
    :width="isMobile ? 280 : 248"
    location="start"
    open-on-hover
  >
    <div class="sidebar-profile">
      <v-avatar color="primary" size="44">
        <v-icon icon="mdi-account-outline" size="24" />
      </v-avatar>
      <div>
        <strong>Administración</strong>
        <span>Sesión activa</span>
      </div>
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
  import { computed, ref } from 'vue';
  import { useDisplay } from 'vuetify';

  const display = useDisplay();
  const isMobile = computed(() => display.xs.value || display.sm.value);
  const drawer = ref(true);

  const isAuthenticated = computed(() => !!localStorage.getItem('token'));

  function logout() {
    localStorage.removeItem('token');
    window.location.href = '/login';
  }

  function closeDrawer() {
    if (isMobile.value) {
      drawer.value = false;
    }
  }
</script>
