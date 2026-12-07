<template>
  <v-container fluid class="pa-4 table-container">
    <div class="d-flex justify-space-between align-center mb-4 flex-wrap gap-2 page-header-responsive">
      <h1 class="text-h4 text-md-h5 mb-0">Gestión de Usuarios</h1>
      <v-btn color="primary" prepend-icon="mdi-plus" @click="openAddDialog" class="d-none d-sm-block">
        Agregar Usuario
      </v-btn>
      <v-btn color="primary" icon="mdi-plus" @click="openAddDialog" class="d-sm-none" aria-label="Agregar Usuario" />
    </div>

    <v-card>
      <v-data-table
        :items="users"
        :headers="headers"
        :loading="loading"
        :server-items-length="totalItems"
        :options="tableOptions"
        @update:options="onOptionsChange"
        item-key="username"
        class="elevation-1"
        :mobile-breakpoint="600"
      >
        <template #[`item.actions`]="{ item }">
          <v-btn
            icon
            size="small"
            color="primary"
            @click="openEditDialog(item)"
            aria-label="Editar usuario"
          >
            <v-icon>mdi-pencil</v-icon>
          </v-btn>
          <v-btn
            icon
            size="small"
            color="error"
            @click="confirmDelete(item)"
            aria-label="Eliminar usuario"
          >
            <v-icon>mdi-delete</v-icon>
          </v-btn>
        </template>

        <template #[`no-data`]>
          <div class="text-center pa-8">
            <v-icon size="48" class="mb-2">mdi-account-off</v-icon>
            <p class="text-body-1">No se encontraron usuarios</p>
            <v-btn color="primary" prepend-icon="mdi-plus" @click="openAddDialog" class="mt-2">
              Agregar primer usuario
            </v-btn>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <!-- Add/Edit User Dialog -->
    <v-dialog v-model="dialog" max-width="500" fullscreen="sm">
      <v-card>
        <v-card-title class="pb-0">
          {{ editingUser ? 'Editar Usuario' : 'Nuevo Usuario' }}
        </v-card-title>
        <v-card-text class="pt-0">
          <v-form ref="form" v-model="valid">
            <v-text-field
              v-model="formData.username"
              label="Usuario"
              :rules="[rules.required]"
              prepend-icon="mdi-account"
              variant="outlined"
              density="comfortable"
              class="w-100 mb-3 form-field-mobile"
              :disabled="editingUser"
            />
            <v-text-field
              v-model="formData.password"
              :label="editingUser ? 'Nueva contraseña (opcional)' : 'Contraseña'"
              :type="showPassword ? 'text' : 'password'"
              :rules="editingUser ? [] : [rules.required, rules.password]"
              prepend-icon="mdi-lock"
              :append-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
              @click:append="showPassword = !showPassword"
              variant="outlined"
              density="comfortable"
              class="w-100 mb-3"
            />
            <v-select
              v-model="formData.role"
              :items="roles"
              label="Rol"
              :rules="[rules.required]"
              prepend-icon="mdi-shield-account"
              variant="outlined"
              density="comfortable"
              class="w-100"
            />
          </v-form>
        </v-card-text>
        <v-card-actions class="justify-end">
          <v-btn variant="text" @click="closeDialog">Cancelar</v-btn>
          <v-btn
            color="primary"
            :loading="saving"
            @click="saveUser"
            :disabled="!valid"
          >
            {{ editingUser ? 'Actualizar' : 'Crear' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Delete Confirmation Dialog -->
    <v-dialog v-model="deleteDialog" max-width="400">
      <v-card>
        <v-card-title class="text-h6">Confirmar eliminación</v-card-title>
        <v-card-text>
          ¿Estás seguro de que deseas eliminar al usuario <strong>{{ userToDelete?.username }}</strong>?
          Esta acción no se puede deshacer.
        </v-card-text>
        <v-card-actions class="justify-end">
          <v-btn variant="text" @click="deleteDialog = false">Cancelar</v-btn>
          <v-btn color="error" :loading="deleting" @click="deleteUser">
            Eliminar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup lang="ts">
  import { ref, onMounted, computed } from 'vue';
  import type { VForm, DataTableOptions } from 'vuetify/components';
  import { useToastStore } from '@/store/toast';
  import { useAuthStore } from '@/store/auth';
  import {
    getUsers,
    createUser,
    updateUser,
    deleteUser,
    type User,
    type UsersResponse,
      type GetUsersParams,
  } from '@/services/admin-users';

  const form = ref<VForm | null>(null);
  const useToast = useToastStore();
  const authStore = useAuthStore();

  // Table state
  const users = ref<User[]>([]);
  const loading = ref(false);
  const totalItems = ref(0);
  const tableOptions = ref<DataTableOptions>({
    page: 1,
    itemsPerPage: 10,
    sortBy: [{ key: 'username', order: 'asc' }],
  });

  // Dialog state
  const dialog = ref(false);
  const deleteDialog = ref(false);
  const editingUser = ref<User | null>(null);
  const userToDelete = ref<User | null>(null);
  const saving = ref(false);
  const deleting = ref(false);
  const showPassword = ref(false);
  const valid = ref(false);

  const roles = ['admin', 'manager'];

  const formData = ref<Partial<User> & { password?: string }>({
    username: '',
    password: '',
    role: 'manager',
  });

  const rules = {
    required: (v: string) => !!v || 'Este campo es obligatorio',
    password: (v: string) =>
      v.length >= 6 || 'La contraseña debe tener al menos 6 caracteres',
  };

  const headers = [
    { title: 'Usuario', key: 'username', sortable: true },
    { title: 'Rol', key: 'role', sortable: true },
    { title: 'Acciones', key: 'actions', width: '120px', sortable: false, align: 'center' },
  ];

  async function loadUsers() {
    loading.value = true;
    try {
      const { page, itemsPerPage, sortBy } = tableOptions.value;
      const sortKey = sortBy?.[0]?.key || 'username';
      const sortOrder = sortBy?.[0]?.order || 'asc';
        const params: GetUsersParams = {
          page,
          pageSize: itemsPerPage,
          sort: sortKey,
          order: sortOrder,
        };

        const response: UsersResponse = await getUsers(params);
      users.value = response.data;
      totalItems.value = response.totalItems;
    } catch (err) {
      console.error('Error loading users:', err);
      useToast.show('Error al cargar usuarios', 'error');
    } finally {
      loading.value = false;
    }
  }

  function onOptionsChange(options: DataTableOptions) {
    tableOptions.value = options;
    loadUsers();
  }

  function openAddDialog() {
    editingUser.value = null;
      formData.value = { username: '', password: '', role: 'manager' };
    showPassword.value = false;
    valid.value = false;
    dialog.value = true;
  }

  function openEditDialog(user: User) {
    editingUser.value = user;
    formData.value = { username: user.username, password: '', role: user.role };
    showPassword.value = false;
    valid.value = false;
    dialog.value = true;
  }

  function closeDialog() {
    dialog.value = false;
    editingUser.value = null;
      formData.value = { username: '', password: '', role: 'manager' };
    showPassword.value = false;
    form.value?.resetValidation();
  }

  async function saveUser() {
    const isValid = form.value?.validate();
    if (!isValid) return;

    saving.value = true;
    try {
      if (editingUser.value) {
          await updateUser(editingUser.value.username, formData.value);
        useToast.show('Usuario actualizado correctamente', 'success');
      } else {
        await createUser(formData.value as { username: string; password: string; role: string });
        useToast.show('Usuario creado correctamente', 'success');
      }
      closeDialog();
      loadUsers();
    } catch (err) {
      console.error('Error saving user:', err);
      useToast.show('Error al guardar usuario', 'error');
    } finally {
      saving.value = false;
    }
  }

  function confirmDelete(user: User) {
    userToDelete.value = user;
    deleteDialog.value = true;
  }

  async function deleteUser() {
    if (!userToDelete.value) return;

    deleting.value = true;
    try {
        await deleteUser(userToDelete.value.username);
      useToast.show('Usuario eliminado correctamente', 'success');
      deleteDialog.value = false;
      userToDelete.value = null;
      loadUsers();
    } catch (err) {
      console.error('Error deleting user:', err);
      useToast.show('Error al eliminar usuario', 'error');
    } finally {
      deleting.value = false;
    }
  }

  onMounted(() => {
    loadUsers();
  });
</script>

<style scoped>
  .table-container {
    padding-top: 16px;
  }
</style>