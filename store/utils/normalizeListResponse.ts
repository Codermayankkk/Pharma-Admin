export function normalizeListResponse<T>(responseData: unknown): T[] {
  if (Array.isArray(responseData)) {
    return responseData as T[]
  }

  if (responseData && typeof responseData === 'object') {
    const data = (responseData as { data?: unknown }).data
    if (Array.isArray(data)) {
      return data as T[]
    }

    const items = (responseData as { items?: unknown }).items
    if (Array.isArray(items)) {
      return items as T[]
    }

    const results = (responseData as { results?: unknown }).results
    if (Array.isArray(results)) {
      return results as T[]
    }
  }

  return []
}
