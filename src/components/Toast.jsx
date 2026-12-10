import React from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ShoppingBag } from 'lucide-react'
import { useCart } from '../context/CartContext'

export function Toast() {
  const { toast } = useCart()

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.25 }}
          className="fixed bottom-5 right-4 sm:right-6 z-50 max-w-sm bg-[#101010] border border-white/[0.2] px-4 py-3 shadow-2xl flex items-center gap-3.5"
        >
          <ShoppingBag className="w-4 h-4 text-white shrink-0" />
          <span className="text-xs text-white/95">{toast.message}</span>
          <Link
            to="/cart"
            className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white underline underline-offset-4 shrink-0"
          >
            View Bag
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
