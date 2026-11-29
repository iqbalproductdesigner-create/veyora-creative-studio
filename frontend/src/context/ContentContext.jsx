import React, { createContext, useContext, useState, useEffect } from 'react'
import api from '../lib/api'

const ContentContext = createContext(null)

export function ContentProvider({ children }) {
  const [data, setData] = useState({
    homepage: null,
    settings: null,
    services: [],
    portfolio: [],
    faqs: [],
    categories: [],
    loading: true,
  })

  const refreshContent = async () => {
    const paths = ['homepage', 'settings', 'services', 'portfolio', 'faqs', 'categories']
    const results = await Promise.allSettled(paths.map((path) => api.get(`/${path}`)))
    setData((current) => {
      const next = { ...current, loading: false }
      results.forEach((result, index) => {
        if (result.status === 'fulfilled') next[paths[index]] = result.value.data
      })
      return next
    })
  }

  useEffect(() => {
    refreshContent()
  }, [])

  return <ContentContext.Provider value={{ ...data, content: data.homepage, refreshContent }}>{children}</ContentContext.Provider>
}

export const useContent = () => useContext(ContentContext)
