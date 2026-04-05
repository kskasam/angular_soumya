import type { Column, SelectOption, ValidationResult } from '../../core/models/migration-validation.model';

export const MOCK_SQL_SERVERS: SelectOption[] = [
  { value: 'sql-prod-01', label: 'sql-prod-01 (Primary)' },
  { value: 'sql-prod-02', label: 'sql-prod-02 (DR)' },
  { value: 'sql-staging', label: 'sql-staging' },
];

export const MOCK_HIVE_SERVERS: SelectOption[] = [
  { value: 'hive-prod', label: 'hive-prod (YARN)' },
  { value: 'hive-staging', label: 'hive-staging' },
];

export const MOCK_SQL_DATABASES: SelectOption[] = [
  { value: 'SalesDB', label: 'SalesDB' },
  { value: 'InventoryDB', label: 'InventoryDB' },
  { value: 'Reporting', label: 'Reporting' },
];

export const MOCK_HIVE_DATABASES: SelectOption[] = [
  { value: 'curated_sales', label: 'curated_sales' },
  { value: 'landing_raw', label: 'landing_raw' },
];

export const MOCK_SQL_TABLES: SelectOption[] = [
  { value: 'dbo.Orders', label: 'dbo.Orders' },
  { value: 'dbo.OrderLines', label: 'dbo.OrderLines' },
  { value: 'dbo.Customers', label: 'dbo.Customers' },
];

export const MOCK_HIVE_TABLES: SelectOption[] = [
  { value: 'orders_fact', label: 'orders_fact' },
  { value: 'order_lines_fact', label: 'order_lines_fact' },
];

export const MOCK_SOURCE_COLUMNS: Column[] = [
  { name: 'OrderID', selected: true },
  { name: 'CustomerID', selected: true },
  { name: 'OrderDate', selected: true },
  { name: 'TotalAmount', selected: true },
  { name: 'ShippingAddress', selected: true },
];

export const MOCK_TARGET_COLUMNS: Column[] = [
  { name: 'order_id', selected: true },
  { name: 'customer_id', selected: true },
  { name: 'order_date', selected: true },
  { name: 'total_amount_usd', selected: true },
  { name: 'shipping_address', selected: true },
];

export const MOCK_SOURCE_EXCLUDED_SYSTEM_COLUMNS = ['created_date', 'updated_date', 'system_id'] as const;

export const MOCK_TARGET_EXCLUDED_SYSTEM_COLUMNS = ['created_date', 'updated_date', 'system_id'] as const;

/** Initial included names for the Source panel (drag-drop zones) */
export const INITIAL_SOURCE_INCLUDED_COLUMN_NAMES = MOCK_SOURCE_COLUMNS.filter((c) => c.selected).map(
  (c) => c.name,
);

/** Initial included names for the Target panel */
export const INITIAL_TARGET_INCLUDED_COLUMN_NAMES = MOCK_TARGET_COLUMNS.filter((c) => c.selected).map(
  (c) => c.name,
);

/** Initial excluded zone (system / audit style columns) */
export const INITIAL_SOURCE_EXCLUDED_COLUMN_NAMES = [...MOCK_SOURCE_EXCLUDED_SYSTEM_COLUMNS];

export const INITIAL_TARGET_EXCLUDED_COLUMN_NAMES = [...MOCK_TARGET_EXCLUDED_SYSTEM_COLUMNS];

/** Default date-filter columns (must stay in the included list for drag-drop UX) */
export const INITIAL_SOURCE_DATE_FILTER_COLUMN_NAMES = ['OrderDate'] as const;

export const INITIAL_TARGET_DATE_FILTER_COLUMN_NAMES = ['order_date'] as const;

export const MOCK_COLUMN_RESULTS: ValidationResult[] = [
  {
    columnName: 'TotalAmount',
    sourceType: 'DECIMAL(18,2)',
    targetType: 'DOUBLE',
    status: 'MISMATCH',
    mismatchDetail: 'Source decimal precision does not match target floating type.',
  },
  {
    columnName: 'OrderStatus',
    sourceType: 'VARCHAR(50)',
    targetType: 'STRING',
    status: 'MATCH',
  },
  {
    columnName: 'ShippingAddress',
    sourceType: 'NVARCHAR(MAX)',
    targetType: 'STRING',
    status: 'MISMATCH',
    mismatchDetail: 'Unbounded NVARCHAR mapped to STRING; verify length semantics.',
  },
];
