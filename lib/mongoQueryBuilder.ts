export interface CommonFilterParams {
  search?: string;
  dateRange?: string;
  page?: number;
  limit?: number;
  [key: string]: any;
}

export interface MongoQueryResult {
  query: Record<string, any>;
  page: number;
  limit: number;
  skip: number;
}

export function buildMongoQuery
(
  filters?: CommonFilterParams,
  searchableFields: string[] = [],
): MongoQueryResult {
  const query: Record<string, any> = {};

  if (!filters) {
    return { query, page: 1, limit: 10, skip: 0 };
  }

  // 1. Search Query across specified searchable fields
  if (filters.search && filters.search.trim()) {
    const searchRegex = new RegExp(filters.search.trim(), 'i');
    if (searchableFields.length > 0) {
      query.$or = searchableFields.map((field) => ({
        [field]: searchRegex,
      }));
    }
  }

  // 2. Date Range Filter
  if (filters.dateRange && filters.dateRange !== 'all') {
    const now = new Date();
    const startDate = new Date();

    if (filters.dateRange === 'today') {
      startDate.setHours(0, 0, 0, 0);
    } else if (filters.dateRange === '7days') {
      startDate.setDate(now.getDate() - 7);
    } else if (filters.dateRange === '30days') {
      startDate.setDate(now.getDate() - 30);
    }

    query.createdAt = { $gte: startDate };
  }

  // 3. Custom Field Filters (e.g. role, category, status)
  const reservedKeys = new Set(['search', 'dateRange', 'page', 'limit']);
  Object.keys(filters).forEach((key) => {
    if (
      !reservedKeys.has(key) &&
      filters[key] !== undefined &&
      filters[key] !== 'all'
    ) {
      query[key] = filters[key];
    }
  });

  // 4. Pagination & Limit Calculations
  const page = Math.max(Number(filters.page) || 1, 1);
  const limit = Math.max(Number(filters.limit) || 10, 1);
  const skip = (page - 1) * limit;

  return { query, page, limit, skip };
}
