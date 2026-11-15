import type { TableContract, TableFetcher } from './types';

// Which backend a table talks to is a property of the project, not of each table. Set the
// contract (param names, response shape) and the fetcher (the HTTP client) once at startup.
// Any table can still pass its own `contract` or `fetcher` to override them.

export interface TableConfig {
  contract: TableContract;
  fetcher: TableFetcher;
}

let config: Partial<TableConfig> = {};

/** Sets the default contract and/or fetcher for every table. Call it once, before the first table. */
export function configureTable(next: Partial<TableConfig>): void {
  config = { ...config, ...next };
}

export function resetTableConfig(): void {
  config = {};
}

const SETUP_HINT =
  'Call configureTable({ contract, fetcher }) once at startup, or pass it to the composable.';

export function resolveTableContract(contract?: TableContract): TableContract {
  const resolved = contract ?? config.contract;
  if (!resolved) throw new Error(`[table] No table contract. ${SETUP_HINT}`);
  return resolved;
}

export function resolveTableFetcher(fetcher?: TableFetcher): TableFetcher {
  const resolved = fetcher ?? config.fetcher;
  if (!resolved) throw new Error(`[table] No table fetcher. ${SETUP_HINT}`);
  return resolved;
}
