import { createSeedData } from './seed'
import type { AppData, Employee, InventoryRecord, Product, StockTransaction, Store } from '../domain/types'

const STORAGE_KEY = 'store-operations-data-v1'

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isStore(value: unknown): value is Store {
  return isObject(value) &&
    ['id', 'name', 'address', 'city', 'state', 'manager', 'phone'].every((key) => typeof value[key] === 'string') &&
    (value.status === 'Active' || value.status === 'Inactive')
}

function isProduct(value: unknown): value is Product {
  return isObject(value) &&
    ['id', 'name', 'sku', 'category', 'description'].every((key) => typeof value[key] === 'string') &&
    typeof value.price === 'number' &&
    (value.status === 'Active' || value.status === 'Discontinued')
}

function isInventoryRecord(value: unknown): value is InventoryRecord {
  return isObject(value) &&
    ['id', 'storeId', 'productId', 'lastUpdated'].every((key) => typeof value[key] === 'string') &&
    Number.isInteger(value.quantity) &&
    Number.isInteger(value.minStock) &&
    Number(value.quantity) >= 0 &&
    Number(value.minStock) >= 0
}

function isEmployee(value: unknown): value is Employee {
  return isObject(value) &&
    ['id', 'name', 'email', 'phone', 'department', 'role'].every((key) => typeof value[key] === 'string') &&
    (typeof value.storeId === 'string' || value.storeId === null) &&
    (value.status === 'Active' || value.status === 'On leave' || value.status === 'Inactive')
}

function isTransaction(value: unknown): value is StockTransaction {
  return isObject(value) &&
    ['id', 'productName', 'storeName', 'date', 'description'].every((key) => typeof value[key] === 'string') &&
    (typeof value.productId === 'string' || value.productId === null) &&
    (typeof value.storeId === 'string' || value.storeId === null) &&
    ['Stock In', 'Stock Out', 'Stock Adjustment'].includes(String(value.type)) &&
    Number.isInteger(value.quantity) &&
    Number(value.quantity) > 0
}

function isAppData(value: unknown): value is AppData {
  if (!isObject(value)) return false
  const stores = value.stores
  const products = value.products
  const inventory = value.inventory
  const employees = value.employees
  const transactions = value.transactions
  if (
    !Array.isArray(stores) ||
    !Array.isArray(products) ||
    !Array.isArray(inventory) ||
    !Array.isArray(employees) ||
    !Array.isArray(transactions) ||
    !stores.every(isStore) ||
    !products.every(isProduct) ||
    !inventory.every(isInventoryRecord) ||
    !employees.every(isEmployee) ||
    !transactions.every(isTransaction)
  ) return false

  const storeIds = new Set(stores.map((store: Store) => store.id))
  const productIds = new Set(products.map((product: Product) => product.id))
  return (
    inventory.every((record: InventoryRecord) => storeIds.has(record.storeId) && productIds.has(record.productId)) &&
    employees.every((employee: Employee) => employee.storeId === null || storeIds.has(employee.storeId)) &&
    transactions.every((transaction: StockTransaction) =>
      (transaction.storeId === null || storeIds.has(transaction.storeId)) &&
      (transaction.productId === null || productIds.has(transaction.productId))
    )
  )
}

export function loadAppData(): AppData {
  const saved = window.localStorage.getItem(STORAGE_KEY)
  if (saved === null) return createSeedData()

  let parsed: unknown
  try {
    parsed = JSON.parse(saved)
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Invalid saved data'
    throw new Error(`Saved store data could not be read: ${reason}`, { cause: error })
  }

  if (!isAppData(parsed)) {
    throw new Error('Saved store data has an unexpected format.')
  }

  return parsed
}

export function saveAppData(data: AppData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Storage is unavailable'
    throw new Error(`Changes could not be saved to this browser: ${reason}`, { cause: error })
  }
}

export function removeSavedAppData(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Storage is unavailable'
    throw new Error(`Saved data could not be cleared: ${reason}`, { cause: error })
  }
}
