import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Hero } from '../components/Hero'
import { FeatureStrip } from '../components/FeatureStrip'
import { CategoryGrid } from '../components/CategoryGrid'
import { ProductSection } from '../components/ProductSection'
import { OriginalsSection } from '../components/OriginalsSection'
import { Newsletter } from '../components/Newsletter'
import { apiFetch } from '../lib/api'

export function Home() {
  const [newArrivals, setNewArrivals] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()

    async function loadLatestDrop() {
      setLoading(true)
      try {
        const res = await apiFetch('/api/products?sort=newest', {
          signal: controller.signal,
        })
        if (res.ok) {
          const data = await res.json()
          const list = Array.isArray(data.products) ? data.products : []
          setNewArrivals(list.slice(0, 4))
        } else {
          setNewArrivals([])
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setNewArrivals([])
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadLatestDrop()
    return () => controller.abort()
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      <Hero />
      <FeatureStrip />
      <CategoryGrid />
      <ProductSection
        title="THE LATEST DROP"
        subtitle="Fresh fits. New energy."
        products={newArrivals}
        loading={loading}
        viewAllTo="/shop?sort=newest"
        viewAllLabel="VIEW ALL"
      />
      <OriginalsSection />
      <Newsletter />
    </motion.div>
  )
}
