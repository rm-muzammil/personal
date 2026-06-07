'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Props {
  skUrl: string
  hasApiKey: boolean
  hasGeminiKey: boolean
}

export default function SettingsClient({ skUrl: initSkUrl, hasApiKey, hasGeminiKey }: Props) {
  const router = useRouter()
  const [skUrl, setSkUrl] = useState(initSkUrl)
  const [apiKey, setApiKey] = useState('')
  const [geminiKey, setGeminiKey] = useState('')
  const [saving, setSaving] = useState(false)
  const [testResult, setTestResult] = useState<string | null>(null)
  const [generating, setGenerating] = useState(false)
  const [genResult, setGenResult] = useState<string | null>(null)

  async function save() {
    setSaving(true)
    const body: Record<string, string> = { skUrl }
    if (apiKey) body.apiKey = apiKey
    if (geminiKey) body.geminiApiKey = geminiKey

    await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    setSaving(false)
    router.refresh()
  }

  async function testPush() {
    setTestResult('Sending…')
    const res = await fetch('/api/settings/test-push', { method: 'POST' })
    const data = await res.json()
    setTestResult(data.ok ? '✓ Push sent' : `Error: ${data.error}`)
    setTimeout(() => setTestResult(null), 4000)
  }

  async function generatePlan() {
    setGenerating(true)
    setGenResult(null)
    const res = await fetch('/api/settings/gemini-generate', { method: 'POST' })
    const data = await res.json()
    if (data.ok) {
      setGenResult(`✓ Generated ${data.plans?.length ?? 0} workout plans for this week`)
    } else {
      setGenResult(`Error: ${data.error}`)
    }
    setGenerating(false)
    setTimeout(() => setGenResult(null), 6000)
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-zinc-100">Settings</h1>

      {/* SK Connection */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
        <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Self-Khilafah Integration</div>

        <div>
          <label className="text-sm text-zinc-400 mb-1.5 block">SK URL</label>
          <input
            value={skUrl}
            onChange={e => setSkUrl(e.target.value)}
            placeholder="https://self-khilafah.vercel.app"
            className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-green-500"
          />
        </div>

        <div>
          <label className="text-sm text-zinc-400 mb-1.5 block">
            Province API Key {hasApiKey && <span className="text-green-400 text-xs ml-1">● Set</span>}
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={e => setApiKey(e.target.value)}
            placeholder={hasApiKey ? '••••••••' : 'Enter API key from SK settings'}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-green-500"
          />
        </div>

        <button
          onClick={testPush}
          className="w-full py-2.5 border border-zinc-700 hover:border-zinc-500 text-zinc-300 text-sm font-medium rounded-xl transition-colors"
        >
          {testResult ?? 'Test Push to SK'}
        </button>
      </div>

      {/* Gemini */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
        <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Gemini — Workout Generation</div>

        <div>
          <label className="text-sm text-zinc-400 mb-1.5 block">
            Gemini API Key {hasGeminiKey && <span className="text-green-400 text-xs ml-1">● Set</span>}
          </label>
          <input
            type="password"
            value={geminiKey}
            onChange={e => setGeminiKey(e.target.value)}
            placeholder={hasGeminiKey ? '••••••••' : 'Get free key at aistudio.google.com'}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-green-500"
          />
          <div className="text-xs text-zinc-600 mt-1.5">Free tier (gemini-2.5-flash). Get yours at aistudio.google.com</div>
        </div>

        <button
          onClick={generatePlan}
          disabled={generating || !hasGeminiKey}
          className="w-full py-2.5 bg-green-500/10 border border-green-500/30 hover:bg-green-500/20 disabled:opacity-40 text-green-400 text-sm font-medium rounded-xl transition-colors"
        >
          {generating ? 'Generating with Gemini…' : genResult ?? '🥊 Generate This Week\'s Workout Plan'}
        </button>
        {!hasGeminiKey && (
          <div className="text-xs text-zinc-500 text-center">Save your Gemini key first</div>
        )}
      </div>

      {/* Info */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
        <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">Training Schedule</div>
        <div className="space-y-2 text-sm">
          <div className="flex gap-3 text-zinc-400">
            <span className="text-green-400 w-6">🥊</span>
            <span>Tue, Wed, Fri, Sat, Sun — Training days</span>
          </div>
          <div className="flex gap-3 text-zinc-400">
            <span className="text-blue-400 w-6">🌙</span>
            <span>Mon, Thu — Rest days (fasting, auto +20 pts)</span>
          </div>
        </div>
      </div>

      {/* Save */}
      <button
        onClick={save}
        disabled={saving}
        className="w-full py-3.5 bg-green-500 hover:bg-green-400 disabled:opacity-50 text-black font-bold rounded-xl transition-colors"
      >
        {saving ? 'Saving…' : 'Save Settings'}
      </button>
    </div>
  )
}
