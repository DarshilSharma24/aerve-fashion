import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle2, Mail, MapPin, MessageSquare } from 'lucide-react'

export function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const validate = () => {
    const nextErrors = {}
    if (!form.name.trim()) nextErrors.name = 'Name is required.'
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.'
    }
    if (!form.subject.trim()) nextErrors.subject = 'Please add a subject.'
    if (form.message.trim().length < 10) {
      nextErrors.message = 'Message must be at least 10 characters.'
    }
    return nextErrors
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const nextErrors = validate()
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    setErrors({})
    setSubmitted(true)
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="min-h-screen bg-[#050505] pb-20"
    >
      <div className="border-b border-white/[0.12] bg-[#0a0a0a] py-14 sm:py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#A5A5A5]">
            Client Concierge
          </p>
          <h1 className="mt-3 text-3xl sm:text-5xl font-semibold tracking-tight text-white uppercase">
            Contact AERVÈ
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#A5A5A5] max-w-xl">
            Questions on sizing, upcoming drops, or styling? Reach our studio team below.
          </p>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Info Side */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-[#101010] border border-white/[0.12] p-6">
            <Mail className="w-5 h-5 text-white mb-4 stroke-[1.5]" />
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">
              Studio Email
            </h2>
            <p className="mt-2 text-sm text-[#A5A5A5]">concierge@aerve-studio.example</p>
          </div>

          <div className="bg-[#101010] border border-white/[0.12] p-6">
            <MessageSquare className="w-5 h-5 text-white mb-4 stroke-[1.5]" />
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">
              Support Hours
            </h2>
            <p className="mt-2 text-sm text-[#A5A5A5]">
              Monday – Saturday, 10:00 AM – 7:00 PM IST
            </p>
          </div>

          <div className="bg-[#101010] border border-white/[0.12] p-6">
            <MapPin className="w-5 h-5 text-white mb-4 stroke-[1.5]" />
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">
              Design Studio
            </h2>
            <p className="mt-2 text-sm text-[#A5A5A5]">
              AERVÈ Menswear Studio · Originals &amp; Essentials
            </p>
          </div>
        </div>

        {/* Form Side */}
        <div className="lg:col-span-8">
          <div className="bg-[#101010] border border-white/[0.12] p-6 sm:p-10">
            {submitted ? (
              <div className="py-12 text-center">
                <CheckCircle2 className="w-10 h-10 text-white mx-auto mb-4 stroke-[1.5]" />
                <h2 className="text-2xl font-medium text-white">Message Received (Demo)</h2>
                <p className="mt-2 text-sm text-[#A5A5A5] max-w-md mx-auto">
                  Thank you, {form.name}. This is a frontend-only preview—no network request was sent, and your form validation succeeded cleanly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setForm({ name: '', email: '', subject: '', message: '' })
                    setSubmitted(false)
                  }}
                  className="mt-7 px-6 py-3 bg-white text-[#050505] text-xs font-semibold uppercase tracking-[0.16em]"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-[11px] uppercase tracking-[0.2em] text-[#A5A5A5] mb-2"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => {
                        setForm({ ...form, name: e.target.value })
                        if (errors.name) setErrors({ ...errors, name: '' })
                      }}
                      placeholder="Aarav Mehta"
                      className="w-full px-4 py-3 bg-[#050505] border border-white/[0.16] text-sm text-white placeholder-[#555] focus:outline-none focus:border-white"
                    />
                    {errors.name && <p className="mt-1.5 text-xs text-red-400">{errors.name}</p>}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-[11px] uppercase tracking-[0.2em] text-[#A5A5A5] mb-2"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => {
                        setForm({ ...form, email: e.target.value })
                        if (errors.email) setErrors({ ...errors, email: '' })
                      }}
                      placeholder="aarav@example.com"
                      className="w-full px-4 py-3 bg-[#050505] border border-white/[0.16] text-sm text-white placeholder-[#555] focus:outline-none focus:border-white"
                    />
                    {errors.email && <p className="mt-1.5 text-xs text-red-400">{errors.email}</p>}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-[11px] uppercase tracking-[0.2em] text-[#A5A5A5] mb-2"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={form.subject}
                    onChange={(e) => {
                      setForm({ ...form, subject: e.target.value })
                      if (errors.subject) setErrors({ ...errors, subject: '' })
                    }}
                    placeholder="Sizing inquiry / Drop 04"
                    className="w-full px-4 py-3 bg-[#050505] border border-white/[0.16] text-sm text-white placeholder-[#555] focus:outline-none focus:border-white"
                  />
                  {errors.subject && <p className="mt-1.5 text-xs text-red-400">{errors.subject}</p>}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-[11px] uppercase tracking-[0.2em] text-[#A5A5A5] mb-2"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={form.message}
                    onChange={(e) => {
                      setForm({ ...form, message: e.target.value })
                      if (errors.message) setErrors({ ...errors, message: '' })
                    }}
                    placeholder="Write your message..."
                    className="w-full px-4 py-3 bg-[#050505] border border-white/[0.16] text-sm text-white placeholder-[#555] focus:outline-none focus:border-white resize-none"
                  />
                  {errors.message && <p className="mt-1.5 text-xs text-red-400">{errors.message}</p>}
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-8 py-3.5 bg-white text-[#050505] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-white/90 transition-colors"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
