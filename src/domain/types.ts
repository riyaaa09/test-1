export type StoreStatus = 'Active' | 'Inactive'
export type ProductStatus = 'Active' | 'Discontinued'
export type EmployeeStatus = 'Active' | 'On leave' | 'Inactive'
export type TransactionType = 'Stock In' | 'Stock Out' | 'Stock Adjustment'
export type InventoryStatus = 'In Stock' | 'Low Stock' | 'Out of Stock'

export interface Store {
  id: string
  name: string
  address: string
  city: string
  state: string
  manager: string
  phone: string
  status: StoreStatus
}

export interface Product {
  id: string
  name: string
  sku: string
  category: string
  description: string
  price: number
  status: ProductStatus
}

export interface InventoryRecord {
  id: string
  storeId: string
  productId: string
  quantity: number
  minStock: number
  lastUpdated: string
}

export interface Employee {
  id: string
  name: string
  email: string
  phone: string
  department: string
  role: string
  storeId: string | null
  status: EmployeeStatus
}

export interface StockTransaction {
  id: string
  productId: string | null
  productName: string
  storeId: string | null
  storeName: string
  type: TransactionType
  quantity: number
  date: string
  description: string
}

export interface AppData {
  stores: Store[]
  products: Product[]
  inventory: InventoryRecord[]
  employees: Employee[]
  transactions: StockTransaction[]
}

export type ManagedSection =
  | 'stores'
  | 'products'
  | 'inventory'
  | 'employees'
  | 'transactions'

export type AppSection = 'dashboard' | ManagedSection | 'reports' | 'settings'
