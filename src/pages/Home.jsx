import React from 'react'
import { motion } from 'framer-motion'
import { Hero } from '../components/Hero'
import { BrandStrip } from '../components/BrandStrip'
import { FeatureStrip } from '../components/FeatureStrip'
import { CategoryGrid } from '../components/CategoryGrid'
import { ProductSection } from '../components/ProductSection'
import { OriginalsSection } from '../components/OriginalsSection'
import { CuratedBrandsSection } from '../components/CuratedBrandsSection'
import { Newsletter } from '../components/Newsletter'
import { products } from '../data/products'

export function Home() {
  const newArrivals = products.filter((p) => p.isNew).slice(0, 4)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      <Hero />
      <BrandStrip />
      <FeatureStrip />
      <CategoryGrid />
      <ProductSection
        title="THE LATEST DROP"
        subtitle="Fresh fits. New energy."
        products={newArrivals}
        viewAllTo="/shop?sort=newest"
        viewAllLabel="VIEW ALL"
      />
      <OriginalsSection />
      <CuratedBrandsSection />
      <Newsletter />
    </motion.div>
  )
}
