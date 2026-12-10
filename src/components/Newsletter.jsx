import React, { useState } from 'react'
import { ArrowRight, CheckCircle2 } from 'lucide-react'

export function Newsletter() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = email.trim()
    if (!trimmed) {
      setError('Please enter your email address.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.')
      return
    }
    setError('')
    setSubmitted(true)
  }

  return (
    <section className="w-full bg-[#101010] border-b border-white/[0.12] py-16 sm:py-20 lg:py-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#A5A5A5]">
          Private Dispatch
        </p>
        <h2 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-white uppercase">
          STAY IN THE LOOP.
        </h2>
        <p className="mt-3 text-sm sm:text-base text-[#A5A5A5] max-w-md mx-auto">
          Get updates on new drops, exclusive collections and everything AERVÈ.
        </p>

        {submitted ? (
          <div className="mt-8 inline-flex items-center gap-3 px-6 py-4 bg-[#171717] border border-white/[0.18] text-sm text-white">
            <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
            <span>
              You&apos;re on the list (<span className="text-[#A5A5A5]">{email}</span>). Demo confirmation saved locally.
            </span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-8 max-w-md mx-auto">
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (error) setError('')
                }}
                placeholder="Enter your email address"
                aria-label="Email address"
                className="flex-1 px-4 py-3.5 bg-[#050505] border border-white/[0.16] text-sm text-white placeholder-[#666] focus:outline-none focus:border-white transition-colors"
              />
              <button
                type="submit"
                className="px-6 py-3.5 bg-white text-[#050505] text-xs font-semibold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 hover:bg-white/90 transition-colors shrink-0"
              >
                <span>Subscribe</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            {error && <p className="mt-2.5 text-xs text-red-400 text-left">{error}</p>}
          </form>
        )}
      </div>
    </section>
  )
}
