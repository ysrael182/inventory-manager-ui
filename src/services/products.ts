import api from './api';

// Type definitions matching the backend response
export interface Unit {
  id: number;
  name: string;
  abbreviation: string;
}

export interface ProductAttribute {
  id: number;
  productId: number;
  attributeId: number;
}

export interface SoldItem {
  id: number;
  sellId: number;
  productId: number;
  qty: number;
  price: number;
}

export interface Provider {
  id: number;
  name: string;
}

export interface Product {
  id: number;
  name: string;
  identifier: string;
  description: string;
  price: number;
  qty: number;
  unitId: number;
  createdAt: string;
  updatedAt: string;
  unit: Unit;
  attributes: ProductAttribute[];
  soldItems: SoldItem[];
  // Providers array
  providers: Provider[];
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
}

export type ProductsResponse = PaginatedResponse<Product>;

export async function getProducts(query?: string): Promise<ProductsResponse> {
  const params = query ? { query } : {};
  const response = await api.get<ProductsResponse>('/products', { params });
  return response.data;
}

export async function deleteProduct(id: string | number) {
  return api.delete(`/products/${id}`);
}

export async function updateProduct(id: string | number, data: Partial<Product>) {
  return api.put(`/products/${id}`, data);
}

export async function createProduct(
  data: Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'unit' | 'attributes' | 'soldItems'>
) {
  return api.post<Product>('/products', data);
}

// ===== EXPORT: GET /products/export/csv =====
// Params: Accept-Language header (en|es|fr) - optional, defaults to 'en'
// Response: CSV file download (blob)
// Headers returned (localized): ID, Name, Identifier/SKU, Description, Price, Quantity, Stock Status, Unit, Unit Abbreviation, Attributes, Providers, Created At, Updated At
export async function exportProducts(lang = 'en'): Promise<void> {
  const response = await api.get('/products/export/csv', {
    headers: { 'Accept-Language': lang },
    responseType: 'blob',
  });

  const blob = response.data;
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `products-${lang}-${Date.now()}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

// ===== IMPORT: POST /products/bulk/csv =====
// Params: multipart/form-data with 'file' field (CSV file)
// Required CSV columns: name, identifier, price, qty, unit, unitAbbreviation
// Optional CSV columns: description, attributes (JSON string), providers (comma-separated names)
// Response: { imported: number, errors: string[], skipped: number }
export interface ImportResult {
  imported: number;
  errors: string[];
  skipped: number;
}

export async function importProducts(file: File): Promise<ImportResult> {
  const formData = new FormData();
  formData.append('file', file);
  const response = await api.post<ImportResult>('/products/bulk/csv', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}
