import { WasteItem } from '../types'
import { wasteItems } from '../data/items'

export interface SearchResult {
  item: WasteItem
  matchType: 'name' | 'keyword'
  matchedWord: string
  matchedQuery: string
}

const searchSingleQuery = (q: string, seen: Set<string>): SearchResult[] => {
  const results: SearchResult[] = []
  const query = q.trim().toLowerCase()
  if (!query) return results

  wasteItems.forEach(item => {
    if (seen.has(item.id)) return

    if (item.name.toLowerCase().includes(query)) {
      seen.add(item.id)
      results.push({ item, matchType: 'name', matchedWord: item.name, matchedQuery: q })
      return
    }

    for (const kw of item.keywords) {
      if (kw.toLowerCase().includes(query) || query.includes(kw.toLowerCase())) {
        seen.add(item.id)
        results.push({ item, matchType: 'keyword', matchedWord: kw, matchedQuery: q })
        break
      }
    }
  })

  return results
}

export const searchItems = (query: string): SearchResult[] => {
  const queries = parseQueries(query)
  if (queries.length === 0) return []

  const results: SearchResult[] = []
  const seen = new Set<string>()

  for (const q of queries) {
    const singleResults = searchSingleQuery(q, seen)
    results.push(...singleResults)
  }

  return results
}

export const searchItemsByQuery = (query: string): Record<string, SearchResult[]> => {
  const queries = parseQueries(query)
  const groups: Record<string, SearchResult[]> = {}

  for (const q of queries) {
    const seen = new Set<string>()
    groups[q] = searchSingleQuery(q, seen)
  }

  return groups
}

export const parseQueries = (query: string): string[] => {
  return query.split(/[,，]/).map(q => q.trim()).filter(q => q)
}

export const highlightText = (text: string, query: string): string => {
  const queries = parseQueries(query)
  if (queries.length === 0) return text

  const escaped = queries.map(q => q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')
  const regex = new RegExp(`(${escaped})`, 'gi')
  return text.replace(regex, '<span class="highlight">$1</span>')
}
