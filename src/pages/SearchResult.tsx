import React from 'react'
import { CategoryType } from '../types'
import { categories } from '../data/items'
import { searchItems, highlightText, parseQueries } from '../utils/search'

interface Props {
  searchText: string
  onDetailClick: (id: string) => void
  onBack: () => void
}

const SearchResult: React.FC<Props> = ({ searchText, onDetailClick, onBack }) => {
  const results = React.useMemo(() => searchItems(searchText), [searchText])
  const queries = React.useMemo(() => parseQueries(searchText), [searchText])

  const getCategoryInfo = (type: CategoryType) => categories.find(c => c.type === type)

  const groupedResults = React.useMemo(() => {
    const groups: Record<CategoryType, typeof results> = {
      recycle: [],
      harmful: [],
      kitchen: [],
      other: [],
    }
    results.forEach(r => {
      groups[r.item.category].push(r)
    })
    return groups
  }, [results])

  return (
    <div className="container fade-in">
      <button className="btn-back" onClick={onBack}>← 返回</button>
      <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 8 }}>
        搜索结果
      </h2>
      {queries.length > 1 && (
        <div style={{ marginBottom: 12, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {queries.map((q, i) => (
            <span key={i} className="tag tag-other" style={{ fontSize: 12 }}>
              「{q}」
            </span>
          ))}
        </div>
      )}
      {queries.length === 1 && (
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>
          关键词：「{queries[0]}」
        </p>
      )}
      <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
        共找到 {results.length} 个匹配项
      </p>

      {results.length === 0 ? (
        <div className="empty-state">
          <div className="icon">😕</div>
          <p>没有找到相关物品，换个关键词试试吧</p>
        </div>
      ) : (
        <div>
          {categories.map(cat => {
            const groupResults = groupedResults[cat.type]
            if (groupResults.length === 0) return null
            return (
              <div key={cat.type} style={{ marginBottom: 20 }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 12,
                  paddingBottom: 8,
                  borderBottom: `2px solid ${cat.color}20`
                }}>
                  <span style={{ fontSize: 18 }}>{cat.emoji}</span>
                  <h3 style={{
                    fontSize: 15,
                    fontWeight: 600,
                    color: cat.color,
                    margin: 0
                  }}>
                    {cat.name}
                    <span style={{
                      fontSize: 12,
                      fontWeight: 400,
                      color: 'var(--text-secondary)',
                      marginLeft: 6
                    }}>
                      ({groupResults.length} 项)
                    </span>
                  </h3>
                </div>
                <div className="result-list">
                  {groupResults.map(r => {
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
          })}
        </div>
      )}
    </div>
  )
}

export default SearchResult
