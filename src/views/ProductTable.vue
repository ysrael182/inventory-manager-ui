<template>
  <v-container>
    <div class="page-header table-page-header">
      <div>
        <h1>Productos</h1>
        <p>Administra el catálogo, el stock y los datos de venta.</p>
      </div>
    </div>
    <v-data-table :headers="headers" :items="products" class="elevation-2" :loading="loading">
      <template v-slot:top>
        <v-toolbar flat>
          <v-toolbar-title>Catálogo de productos</v-toolbar-title>
          <v-spacer />
          <v-text-field
            v-if="searchOpen"
            v-model="searchQuery"
            label="Buscar productos"
            density="compact"
            hide-details
            clearable
            append-inner-icon="mdi-magnify"
            class="mr-2"
            style="max-width: 240px"
            @keyup.enter="searchProducts"
            @click:append-inner="searchProducts"
            @click:clear="clearSearch"
          />
          <v-btn
            v-else
            icon="mdi-magnify"
            variant="text"
            aria-label="Buscar productos"
            @click="searchOpen = true"
          />
          <v-btn color="primary" prepend-icon="mdi-plus" @click="openCreateDialog" class="mr-2">
            Agregar Producto
          </v-btn>

          <!-- Agregar más (Provider, Unit) -->
          <div class="ml-2">
            <v-menu>
              <template v-slot:activator="{ props }">
                <v-btn
                  v-bind="props"
                  color="secondary"
                  prepend-icon="mdi-plus-circle-outline"
                  variant="outlined"
                >
                  Agregar más
                </v-btn>
              </template>
              <v-list>
                <v-list-item @click="openProviderDialog">
                  <v-list-item-title>
                    <v-icon start>mdi-truck</v-icon>
                    Agregar Proveedor
                  </v-list-item-title>
                </v-list-item>
                <v-list-item @click="openUnitDialog">
                  <v-list-item-title>
                    <v-icon start>mdi-ruler</v-icon>
                    Agregar Unidad
                  </v-list-item-title>
                </v-list-item>
              </v-list>
            </v-menu>
          </div>

          <!-- Importar/Exportar -->
          <div class="ml-4">
            <v-menu>
            <template v-slot:activator="{ props }">
              <v-btn
                v-bind="props"
                color="info"
                prepend-icon="mdi-import-export"
                variant="outlined"
              >
                Importar / Exportar
              </v-btn>
            </template>
            <v-list>
              <v-list-item @click="handleExport">
                <v-list-item-title>
                  <v-icon start>mdi-download</v-icon>
                  Descargar CSV
                </v-list-item-title>
              </v-list-item>
              <v-list-item @click="importDialog = true">
                <v-list-item-title>
                  <v-icon start>mdi-upload</v-icon>
                  Subir CSV
                </v-list-item-title>
              </v-list-item>
            </v-list>
          </v-menu>
        </div>
        </v-toolbar>
      </template>
      <template v-slot:no-data>
        <v-alert type="info" class="pa-4"> No hay productos disponibles </v-alert>
      </template>
      <template v-slot:item.unidad="{ item }">
        {{ item.unit?.abbreviation || item.unit?.name || 'N/A' }}
      </template>
      <template v-slot:item.proveedor="{ item }">
        {{ item.providers?.[0]?.name || 'N/A' }}
      </template>
      <template v-slot:item.actions="{ item }">
        <v-btn
          icon
          size="small"
          color="primary"
          @click="editProduct(item)"
          aria-label="Editar producto"
        >
          <v-icon>mdi-pencil</v-icon>
        </v-btn>
        <v-btn
          icon
          size="small"
          color="error"
          @click="deleteProduct(item.id)"
          aria-label="Eliminar producto"
        >
          <v-icon>mdi-delete</v-icon>
        </v-btn>
      </template>
    </v-data-table>

    <!-- Product Dialog -->
    <v-dialog v-model="dialog" max-width="600">
      <v-card>
        <v-card-title>{{ editingProduct ? 'Editar Producto' : 'Nuevo Producto' }}</v-card-title>
        <v-card-text>
          <NewProductForm
            :product="editingProduct"
            @create="addProduct"
            @update="updateProduct"
            @cancel="onCancel"
          />
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Provider Dialog -->
    <v-dialog v-model="providerDialog" max-width="600">
      <v-card>
        <v-card-title>{{ editingProvider ? 'Editar Proveedor' : 'Nuevo Proveedor' }}</v-card-title>
        <v-card-text>
          <NewProviderForm
            :provider="editingProvider"
            @create="addProvider"
            @update="updateProvider"
            @cancel="onProviderCancel"
          />
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Unit Dialog -->
    <v-dialog v-model="unitDialog" max-width="600">
      <v-card>
        <v-card-title>{{ editingUnit ? 'Editar Unidad' : 'Nueva Unidad' }}</v-card-title>
        <v-card-text>
          <NewUnitForm
            :unit="editingUnit"
            @create="addUnit"
            @update="updateUnit"
            @cancel="onUnitCancel"
          />
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Import CSV Dialog -->
    <v-dialog v-model="importDialog" max-width="600">
      <v-card>
        <v-card-title>Subir products en CSV</v-card-title>
        <v-card-text>
          <div class="mb-4">
            <p class="text-body-2 mb-2">Selecciona un archivo CSV con los productos a importar.</p>
            <p class="text-caption text-grey">Columnas requeridas: name, identifier, price, qty, unit, unitAbbreviation</p>
            <p class="text-caption text-grey">Columnas opcionales: description, attributes (JSON), providers (comma-separated)</p>
          </div>
          <v-file-input
            accept=".csv"
            show-size
            counter
            max-size="5000000"
            placeholder="Selecciona un archivo CSV"
            @change="handleImport"
          />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="importDialog = false">Cancelar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue';
  import { priceFormatter } from '@/utills/formatPrice.ts';
  import NewProductForm from '@/components/NewProductForm.vue';
  import NewProviderForm from '@/components/NewProviderForm.vue';
  import NewUnitForm from '@/components/NewUnitForm.vue';
  import {
    getProducts,
    deleteProduct as deleteProductApi,
    updateProduct as updateProductApi,
    createProduct,
    exportProducts,
    importProducts,
    type Product,
    type ImportResult,
  } from '@/services/products.ts';
  import {
    getProviders,
    createProvider,
    updateProvider as updateProviderApi,
    deleteProvider as deleteProviderApi,
    type Provider,
  } from '@/services/providers.ts';
  import {
    getUnits,
    createUnit,
    updateUnit as updateUnitApi,
    deleteUnit as deleteUnitApi,
    type Unit,
  } from '@/services/units.ts';
  import { useToastStore } from '@/store/toast.ts';

  const dialog = ref(false);
  const providerDialog = ref(false);
  const unitDialog = ref(false);
  const importDialog = ref(false);
  const loading = ref(false);
  const products = ref<Product[]>([]);
  const searchOpen = ref(false);
  const searchQuery = ref('');
  const editingProduct = ref<Product | null>(null);
  const editingProvider = ref<Provider | null>(null);
  const editingUnit = ref<Unit | null>(null);
  const toast = useToastStore();

  const headers = ref([
    { title: 'Nombre', key: 'name' },
    { title: 'Identificador', key: 'identifier' },
    { title: 'Cantidad', key: 'qty' },
    { title: 'Unidad', key: 'unidad', sortable: false },
    { title: 'Precio', key: 'displayPrice' },
    { title: 'Proveedor', key: 'proveedor', sortable: false },
    { title: 'Acciones', key: 'actions', sortable: false },
  ]);

  const fetchProducts = async (query = searchQuery.value.trim()) => {
    loading.value = true;
    try {
      const response = await getProducts(query || undefined);

      // Format price for display - keep original price for editing
      products.value = response.data.map(product => ({
        ...product,
        displayPrice: priceFormatter.format(product.price),
      }));
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      loading.value = false;
    }
  };

  const searchProducts = () => fetchProducts();

  const clearSearch = () => {
    searchQuery.value = '';
    fetchProducts('');
  };

  const addProduct = async (
    newProduct: Omit<
      Product,
      'id' | 'createdAt' | 'updatedAt' | 'unit' | 'attributes' | 'soldItems'
    >
  ) => {
    console.log('=== ProductTable addProduct received ===');
    console.log('newProduct:', newProduct);
    try {
      // Call the backend API to create the product
      const response = await createProduct(newProduct);
      const createdProduct = response.data;

      // Add the new product to the list with formatted price
      products.value.push({
        ...createdProduct,
        displayPrice: priceFormatter.format(createdProduct.price),
      });
      toast.show('Producto creado correctamente', 'success');
      dialog.value = false;
    } catch (error) {
      console.error('Error creating product:', error);
      toast.show('Error al crear el producto', 'error');
    }
  };

  const editProduct = (product: Product) => {
    editingProduct.value = product;
    dialog.value = true;
  };

  const updateProduct = async (id: number, productData: Partial<Product>) => {
    try {
      await updateProductApi(id, productData);
      // Update the product in the local list
      const index = products.value.findIndex(p => p.id === id);
      if (index !== -1) {
        products.value[index] = {
          ...products.value[index],
          ...productData,
          displayPrice: priceFormatter.format(productData.price ?? products.value[index].price),
        };
      }
      toast.show('Producto actualizado correctamente', 'success');
      dialog.value = false;
      editingProduct.value = null;
    } catch (error) {
      console.error('Error updating product:', error);
      toast.show('Error al actualizar el producto', 'error');
    }
  };

  const deleteProduct = async (id: string | number) => {
    try {
      await deleteProductApi(id);
      // Remove the product from the local list
      products.value = products.value.filter(product => product.id !== id);
      toast.show('Producto eliminado correctamente', 'success');
    } catch (error) {
      console.error('Error deleting product:', error);
      toast.show('Error al eliminar el producto', 'error');
    }
  };

  const onCancel = () => {
    dialog.value = false;
    editingProduct.value = null;
  };

  const handleExport = async (lang = 'es') => {
    try {
      await exportProducts(lang);
      toast.show('Productos exportados correctamente', 'success');
    } catch (error) {
      console.error('Error exporting products:', error);
      toast.show('Error al exportar los productos', 'error');
    }
  };

  const handleImport = async (file: File) => {
    try {
      const result: ImportResult = await importProducts(file);
      if (result.errors.length > 0) {
        toast.show(`Importados: ${result.imported}, Omitidos: ${result.skipped}, Errores: ${result.errors.length}`, 'warning');
        console.warn('Import errors:', result.errors);
      } else {
        toast.show(`Productos importados correctamente: ${result.imported}`, 'success');
      }
      // Refresh the product list
      await fetchProducts();
      importDialog.value = false;
    } catch (error) {
      console.error('Error importing products:', error);
      toast.show('Error al importar los productos', 'error');
    }
  };

  const openCreateDialog = () => {
    editingProduct.value = null;
    dialog.value = true;
  };

  // Provider dialog handlers
  const openProviderDialog = () => {
    editingProvider.value = null;
    providerDialog.value = true;
  };

  const onProviderCancel = () => {
    providerDialog.value = false;
    editingProvider.value = null;
  };

  const addProvider = async (newProvider: Omit<Provider, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const response = await createProvider(newProvider);
      toast.show('Proveedor creado correctamente', 'success');
      providerDialog.value = false;
    } catch (error) {
      console.error('Error creating provider:', error);
      toast.show('Error al crear el proveedor', 'error');
    }
  };

  const updateProvider = async (id: number, providerData: Partial<Provider>) => {
    try {
      await updateProviderApi(id, providerData);
      toast.show('Proveedor actualizado correctamente', 'success');
      providerDialog.value = false;
      editingProvider.value = null;
    } catch (error) {
      console.error('Error updating provider:', error);
      toast.show('Error al actualizar el proveedor', 'error');
    }
  };

  // Unit dialog handlers
  const openUnitDialog = () => {
    editingUnit.value = null;
    unitDialog.value = true;
  };

  const onUnitCancel = () => {
    unitDialog.value = false;
    editingUnit.value = null;
  };

  const addUnit = async (newUnit: Omit<Unit, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const response = await createUnit(newUnit);
      toast.show('Unidad creada correctamente', 'success');
      unitDialog.value = false;
    } catch (error) {
      console.error('Error creating unit:', error);
      toast.show('Error al crear la unidad', 'error');
    }
  };

  const updateUnit = async (id: number, unitData: Partial<Unit>) => {
    try {
      await updateUnitApi(id, unitData);
      toast.show('Unidad actualizada correctamente', 'success');
      unitDialog.value = false;
      editingUnit.value = null;
    } catch (error) {
      console.error('Error updating unit:', error);
      toast.show('Error al actualizar la unidad', 'error');
    }
  };

  onMounted(() => {
    fetchProducts();
  });
</script>
