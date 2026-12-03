import type {
  AppData,
  Employee,
  InventoryRecord,
  Product,
  StockTransaction,
  Store,
  TransactionType,
} from '../domain/types'

const stores: Store[] = [
  { id: 'ST-1001', name: 'Northstar Market', address: '1201 2nd Avenue', city: 'Seattle', state: 'WA', manager: 'Olivia Bennett', phone: '(206) 555-0141', status: 'Active' },
  { id: 'ST-1002', name: 'Pine & Union', address: '418 Pine Street', city: 'Portland', state: 'OR', manager: 'Ethan Brooks', phone: '(503) 555-0182', status: 'Active' },
  { id: 'ST-1003', name: 'Harbor Point', address: '88 Waterfront Plaza', city: 'San Francisco', state: 'CA', manager: 'Mia Chen', phone: '(415) 555-0133', status: 'Active' },
  { id: 'ST-1004', name: 'Cedar Grove Foods', address: '2500 Cedar Avenue', city: 'Sacramento', state: 'CA', manager: 'Noah Patel', phone: '(916) 555-0164', status: 'Active' },
  { id: 'ST-1005', name: 'Market Street Co-op', address: '905 Market Street', city: 'San Jose', state: 'CA', manager: 'Ava Martinez', phone: '(408) 555-0125', status: 'Active' },
  { id: 'ST-1006', name: 'Bluebird Grocery', address: '761 E Pike Street', city: 'Seattle', state: 'WA', manager: 'Liam Foster', phone: '(206) 555-0196', status: 'Active' },
  { id: 'ST-1007', name: 'Westlake Provisions', address: '310 Westlake Avenue N', city: 'Seattle', state: 'WA', manager: 'Sophia Reed', phone: '(206) 555-0177', status: 'Active' },
  { id: 'ST-1008', name: 'Riverbend Market', address: '1420 SE Morrison Street', city: 'Portland', state: 'OR', manager: 'Lucas Kim', phone: '(503) 555-0118', status: 'Active' },
  { id: 'ST-1009', name: 'Sunset Pantry', address: '1742 Irving Street', city: 'San Francisco', state: 'CA', manager: 'Isabella Ward', phone: '(415) 555-0199', status: 'Inactive' },
  { id: 'ST-1010', name: 'Capitol Hill Foods', address: '601 Broadway E', city: 'Seattle', state: 'WA', manager: 'Mason Clarke', phone: '(206) 555-0150', status: 'Active' },
]

const products: Product[] = [
  { id: 'PR-2001', name: 'Organic Bananas', sku: 'PRD-BAN-001', category: 'Produce', description: 'Fair-trade organic bananas, sold by bunch.', price: 2.49, status: 'Active' },
  { id: 'PR-2002', name: 'Honeycrisp Apples', sku: 'PRD-APP-014', category: 'Produce', description: 'Crisp Washington-grown Honeycrisp apples.', price: 3.99, status: 'Active' },
  { id: 'PR-2003', name: 'Whole Milk, 1 gal', sku: 'DAI-MLK-101', category: 'Dairy', description: 'Fresh whole milk from regional dairies.', price: 4.29, status: 'Active' },
  { id: 'PR-2004', name: 'Oat Milk Original', sku: 'DAI-OAT-208', category: 'Dairy', description: 'Barista-style oat beverage, 64 fl oz.', price: 5.49, status: 'Active' },
  { id: 'PR-2005', name: 'Free-Range Eggs, 12 ct', sku: 'DAI-EGG-112', category: 'Dairy', description: 'Large free-range brown eggs.', price: 5.99, status: 'Active' },
  { id: 'PR-2006', name: 'Sourdough Boule', sku: 'BAK-SOU-301', category: 'Bakery', description: 'Naturally leavened artisan sourdough loaf.', price: 6.5, status: 'Active' },
  { id: 'PR-2007', name: 'Everything Bagels, 6 ct', sku: 'BAK-BAG-306', category: 'Bakery', description: 'Fresh-baked everything bagels.', price: 4.79, status: 'Active' },
  { id: 'PR-2008', name: 'Atlantic Salmon Fillet', sku: 'SEA-SAL-410', category: 'Seafood', description: 'Responsibly sourced fresh salmon fillet.', price: 14.99, status: 'Active' },
  { id: 'PR-2009', name: 'Chicken Breast, 1 lb', sku: 'MEA-CHK-511', category: 'Meat', description: 'Boneless skinless chicken breast.', price: 8.99, status: 'Active' },
  { id: 'PR-2010', name: 'Ground Beef 90/10', sku: 'MEA-BEF-512', category: 'Meat', description: 'Lean ground beef, 1 lb package.', price: 7.49, status: 'Active' },
  { id: 'PR-2011', name: 'House Blend Coffee', sku: 'BEV-COF-610', category: 'Beverages', description: 'Medium-roast whole bean coffee, 12 oz.', price: 12.99, status: 'Active' },
  { id: 'PR-2012', name: 'Sparkling Water, Lime', sku: 'BEV-SPK-621', category: 'Beverages', description: 'Lime sparkling water, 8-pack.', price: 5.99, status: 'Active' },
  { id: 'PR-2013', name: 'Dark Chocolate Bar', sku: 'SNK-CHO-710', category: 'Snacks', description: '70% cacao dark chocolate, 3.5 oz.', price: 3.49, status: 'Active' },
  { id: 'PR-2014', name: 'Sea Salt Kettle Chips', sku: 'SNK-CHP-715', category: 'Snacks', description: 'Small-batch kettle-cooked potato chips.', price: 4.29, status: 'Active' },
  { id: 'PR-2015', name: 'Extra Virgin Olive Oil', sku: 'PAN-OIL-810', category: 'Pantry', description: 'Cold-pressed olive oil, 500 ml.', price: 11.99, status: 'Active' },
  { id: 'PR-2016', name: 'Organic Rolled Oats', sku: 'PAN-OAT-820', category: 'Pantry', description: 'Whole-grain rolled oats, 32 oz.', price: 5.29, status: 'Active' },
  { id: 'PR-2017', name: 'Unscented Dish Soap', sku: 'HOM-DSH-910', category: 'Household', description: 'Plant-based dish soap, 24 fl oz.', price: 4.99, status: 'Active' },
  { id: 'PR-2018', name: 'Reusable Produce Bags', sku: 'HOM-BAG-914', category: 'Household', description: 'Set of five washable mesh produce bags.', price: 8.99, status: 'Active' },
  { id: 'PR-2019', name: 'Greek Yogurt, Plain', sku: 'DAI-YOG-118', category: 'Dairy', description: 'Creamy whole-milk Greek yogurt, 32 oz.', price: 6.49, status: 'Active' },
  { id: 'PR-2020', name: 'Frozen Blueberries', sku: 'FRZ-BLU-920', category: 'Frozen', description: 'Individually frozen wild blueberries, 16 oz.', price: 7.99, status: 'Discontinued' },
]

const employees: Employee[] = [
  { id: 'EM-4001', name: 'Olivia Bennett', email: 'olivia.bennett@example.com', phone: '(206) 555-0141', department: 'Store Operations', role: 'Store Manager', storeId: 'ST-1001', status: 'Active' },
  { id: 'EM-4002', name: 'Ethan Brooks', email: 'ethan.brooks@example.com', phone: '(503) 555-0182', department: 'Store Operations', role: 'Store Manager', storeId: 'ST-1002', status: 'Active' },
  { id: 'EM-4003', name: 'Mia Chen', email: 'mia.chen@example.com', phone: '(415) 555-0133', department: 'Store Operations', role: 'Store Manager', storeId: 'ST-1003', status: 'Active' },
  { id: 'EM-4004', name: 'Noah Patel', email: 'noah.patel@example.com', phone: '(916) 555-0164', department: 'Store Operations', role: 'Store Manager', storeId: 'ST-1004', status: 'Active' },
  { id: 'EM-4005', name: 'Ava Martinez', email: 'ava.martinez@example.com', phone: '(408) 555-0125', department: 'Store Operations', role: 'Store Manager', storeId: 'ST-1005', status: 'Active' },
  { id: 'EM-4006', name: 'Liam Foster', email: 'liam.foster@example.com', phone: '(206) 555-0196', department: 'Store Operations', role: 'Store Manager', storeId: 'ST-1006', status: 'Active' },
  { id: 'EM-4007', name: 'Sophia Reed', email: 'sophia.reed@example.com', phone: '(206) 555-0177', department: 'Store Operations', role: 'Store Manager', storeId: 'ST-1007', status: 'Active' },
  { id: 'EM-4008', name: 'Lucas Kim', email: 'lucas.kim@example.com', phone: '(503) 555-0118', department: 'Store Operations', role: 'Store Manager', storeId: 'ST-1008', status: 'Active' },
  { id: 'EM-4009', name: 'Isabella Ward', email: 'isabella.ward@example.com', phone: '(415) 555-0199', department: 'Store Operations', role: 'Store Manager', storeId: 'ST-1009', status: 'On leave' },
  { id: 'EM-4010', name: 'Mason Clarke', email: 'mason.clarke@example.com', phone: '(206) 555-0150', department: 'Store Operations', role: 'Store Manager', storeId: 'ST-1010', status: 'Active' },
  { id: 'EM-4011', name: 'Grace Turner', email: 'grace.turner@example.com', phone: '(206) 555-0101', department: 'Inventory', role: 'Inventory Lead', storeId: 'ST-1001', status: 'Active' },
  { id: 'EM-4012', name: 'Leo Ramirez', email: 'leo.ramirez@example.com', phone: '(503) 555-0102', department: 'Logistics', role: 'Receiving Associate', storeId: 'ST-1002', status: 'Active' },
  { id: 'EM-4013', name: 'Amara Johnson', email: 'amara.johnson@example.com', phone: '(415) 555-0103', department: 'Customer Experience', role: 'Service Lead', storeId: 'ST-1003', status: 'Active' },
  { id: 'EM-4014', name: 'Henry Walker', email: 'henry.walker@example.com', phone: '(916) 555-0104', department: 'Merchandising', role: 'Category Specialist', storeId: 'ST-1004', status: 'On leave' },
  { id: 'EM-4015', name: 'Zoe Park', email: 'zoe.park@example.com', phone: '(408) 555-0105', department: 'Finance', role: 'Operations Analyst', storeId: null, status: 'Active' },
]

function createInventory(): InventoryRecord[] {
  return stores.flatMap((store, storeIndex) =>
    [0, 1, 2].map((slot) => {
      const product = products[(storeIndex * 3 + slot * 5) % products.length]
      const minStock = [18, 12, 10][slot]
      const isOutOfStock = slot === 1 && storeIndex % 5 === 0
      const isLowStock = slot === 2 && storeIndex % 3 === 0

      return {
        id: `IN-${String(3001 + storeIndex * 3 + slot)}`,
        storeId: store.id,
        productId: product.id,
        quantity: isOutOfStock ? 0 : isLowStock ? minStock - 2 : 32 + ((storeIndex * 11 + slot * 7) % 90),
        minStock,
        lastUpdated: new Date(Date.now() - (storeIndex * 3 + slot) * 3_600_000).toISOString(),
      }
    })
  )
}

function createTransactions(): StockTransaction[] {
  const transactionTypes: TransactionType[] = ['Stock In', 'Stock Out', 'Stock Adjustment']

  return Array.from({ length: 20 }, (_, index) => {
    const store = stores[(index * 3) % stores.length]
    const product = products[(index * 7) % products.length]
    const type = transactionTypes[index % transactionTypes.length]

    return {
      id: `TX-${String(5001 + index)}`,
      productId: product.id,
      productName: product.name,
      storeId: store.id,
      storeName: store.name,
      type,
      quantity: 4 + ((index * 9) % 38),
      date: new Date(Date.now() - index * 9 * 24 * 3_600_000).toISOString(),
      description:
        type === 'Stock In'
          ? 'Scheduled supplier delivery received'
          : type === 'Stock Out'
            ? 'Store replenishment and sales movement'
            : 'Cycle count variance correction',
    }
  })
}

export function createSeedData(): AppData {
  return {
    stores: stores.map((store) => ({ ...store })),
    products: products.map((product) => ({ ...product })),
    inventory: createInventory(),
    employees: employees.map((employee) => ({ ...employee })),
    transactions: createTransactions(),
  }
}
