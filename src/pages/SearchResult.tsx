import React from 'react'
import { CategoryType } from '../types'
import { categories } from '../data/items'
import { searchItemsByQuery, highlightText, parseQueries, SearchResult as SearchResultItem } from '../utils/search'

interface Props {
  searchText: string
  onDetailClick: (id: string) => void
  onBack: () => void
}

const SearchResult: React.FC<Props> = ({ searchText, onDetailClick, onBack }) => {
  const queries = React.useMemo(() => parseQueries(searchText), [searchText])
  const resultsByQuery = React.useMemo(() => searchItemsByQuery(searchText), [searchText])

  const getCategoryInfo = (type: CategoryType) => categories.find(c => c.type === type)

  const totalCount = React.useMemo(() => {
    return Object.values(resultsByQuery).reduce((sum, arr) => sum + arr.length, 0)
  }, [resultsByQuery])

  const groupByCategory = (items: SearchResultItem[]) => {
    const groups: Record<CategoryType, SearchResultItem[]> = {
      recycle: [],
      harmful: [],
      kitchen: [],
      other: [],
    }
    items.forEach(r => {
      groups[r.item.category].push(r)
    })
    return groups
  }

  const renderCategoryGroups = (items: SearchResultItem[]) => {
    const grouped = groupByCategory(items)
    return categories.map(cat => {
      const catItems = grouped[cat.type]
      if (catItems.length === 0) return null
      return (
        <div key={cat.type} style={{ marginBottom: 12 }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            marginBottom: 8,
            paddingBottom: 6,
            borderBottom: `1px solid ${cat.color}15`
          }}>
            <span style={{ fontSize: 14 }}>{cat.emoji}</span>
            <h4 style={{
              fontSize: 13,
              fontWeight: 500,
              color: cat.color,
              margin: 0
            }}>
              {cat.name}
              <span style={{
                fontSize: 11,
                fontWeight: 400,
                color: 'var(--text-secondary)',
                marginLeft: 4
              }}>
                ({catItems.length})
              </span>
            </h4>
          </div>
          <div className="result-list">
            {catItems.map(r => {
              const catInfo = getCategoryInfo(r.item.category)
              return (
                <div
                  key={r.item.id}
                  className={`result-item ${catInfo?.borderClass}`}
                  onClick={() => onDetailClick(r.item.id)}
                >
                  <div className="info">
                    <div
                      className="name"
                      dangerouslySetInnerHTML={{ __html: highlightText(r.item.name, searchText) }}
                    />
                    <div className="tip">{r.item.description.slice(0, 50)}...</div>
                  </div>
                  <span className={`tag ${catInfo?.tagClass}`}>{catInfo?.name}</span>
                </div>
              )
            })}
          </div>
        </div>
      )
    })
  }

  return (
    <div className="container fade-in">
      <button className="btn-back" onClick={onBack}>← 返回</button>
      <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 8 }}>
        搜索结果
      </h2>
      {queries.length > 0 && (
        <div style={{ marginBottom: 12, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {queries.map((q, i) => (
            <span key={i} className="tag tag-other" style={{ fontSize: 12 }}>
              「{q}」
            </span>
          ))}
        </div>
      )}
      <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
        共找到 {totalCount} 个匹配项
      </p>

      {totalCount === 0 ? (
        <div className="empty-state">
          <div className="icon">😕</div>
          <p>没有找到相关物品，换个关键词试试吧</p>
        </div>
      ) : queries.length === 1 ? (
        <div>
          {renderCategoryGroups(resultsByQuery[queries[0]])}
        </div>
      ) : (
        <div>
          {queries.map((q, i) => {
            const items = resultsByQuery[q] || []
            return (
              <div key={i} style={{
                marginBottom: 20,
                padding: 12,
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: 8,
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 10,
                }}>
                  <h3 style={{
                    fontSize: 15,
                    fontWeight: 600,
                    margin: 0,
                  }}>
                    🔍 「{q}」
                  </h3>
                  <span style={{
                    fontSize: 12,
                    color: 'var(--text-secondary)',
                  }}>
                    {items.length} 个结果
                  </span>
                </div>
                {items.length === 0 ? (
                  <p style={{
                    fontSize: 13,
                    color: 'var(--text-secondary)',
                    textAlign: 'center',
                    padding: '16px 0',
                    margin: 0,
                  }}>
                    没有找到相关物品
                  </p>
                ) : (
                  renderCategoryGroups(items)
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default SearchResult
