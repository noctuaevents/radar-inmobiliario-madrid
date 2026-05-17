'use client'

import { useState } from 'react'

export function NewsletterForm() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error' | 'duplicate'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus('loading')

    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = (await res.json()) as { success?: boolean; alreadySubscribed?: boolean; error?: string }

      if (!res.ok) {
        setErrorMsg(data.error ?? 'Error al suscribirse')
        setStatus('error')
        return
      }
      if (data.alreadySubscribed) {
        setStatus('duplicate')
        return
      }
      setStatus('success')
      setEmail('')
    } catch {
      setErrorMsg('No se pudo conectar. Inténtalo de nuevo.')
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div className="text-center py-4">
        <p className="text-emerald-700 font-semibold text-lg">¡Suscripción confirmada! ✓</p>
        <p className="text-slate-500 text-sm mt-1">Te avisaremos con cada nuevo análisis.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="tu@email.com"
        required
        className="flex-1 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
      />
      <button
        type="submit"
        disabled={status === 'loading'}
        className="bg-emerald-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50"
      >
        {status === 'loading' ? 'Enviando...' : 'Suscribirme'}
      </button>
      {status === 'error' && (
        <p className="text-red-500 text-xs mt-1">{errorMsg}</p>
      )}
      {status === 'duplicate' && (
        <p className="text-slate-500 text-xs mt-1">Ya estás suscrito con ese email.</p>
      )}
    </form>
  )
}
