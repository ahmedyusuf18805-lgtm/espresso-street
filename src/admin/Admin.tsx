import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { BarChart3, CalendarDays, Coffee, Inbox, LogOut, ShoppingBag, ToggleRight } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { CONTACT_EMAIL } from '../lib/data'
import { cn } from '../lib/utils'
import { Wordmark } from '../components/Layout'
import { EventsPanel, LeadsPanel, MenuPanel, ShopPanel, StatusPanel } from './panels'
import { input } from './ui'
import { OverviewPanel } from './Overview'

const TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3, Panel: OverviewPanel },
  { id: 'leads', label: 'Enquiries', icon: Inbox, Panel: LeadsPanel },
  { id: 'status', label: 'Status & hours', icon: ToggleRight, Panel: StatusPanel },
  { id: 'events', label: 'Pop-ups & events', icon: CalendarDays, Panel: EventsPanel },
  { id: 'menu', label: 'Menu', icon: Coffee, Panel: MenuPanel },
  { id: 'shop', label: 'Shop', icon: ShoppingBag, Panel: ShopPanel },
] as const
type TabId = (typeof TABS)[number]['id']

function SignIn() {
  const [mode, setMode] = useState<'in' | 'setup' | 'reset'>('in')
  const [email, setEmail] = useState(CONTACT_EMAIL)
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const redirect = `${window.location.origin}/admin`

  async function submit(e: FormEvent) {
    e.preventDefault()
    setMsg(null)
    setBusy(true)
    const auth = supabase!.auth
    if (mode === 'in') {
      const { error } = await auth.signInWithPassword({ email: email.trim(), password })
      if (error) setMsg({ kind: 'err', text: error.message.includes('confirmed') ? 'Confirm your email first: open the link we sent you, then sign in.' : 'That email and password don’t match.' })
    } else if (mode === 'setup') {
      if (password.length < 10) {
        setBusy(false)
        return setMsg({ kind: 'err', text: 'Use at least 10 characters for your password.' })
      }
      const { error } = await auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: redirect } })
      setMsg(error ? { kind: 'err', text: error.message } : { kind: 'ok', text: `Check ${email.trim()} for a confirmation link. After you open it, come back here and sign in.` })
    } else {
      const { error } = await auth.resetPasswordForEmail(email.trim(), { redirectTo: redirect })
      setMsg(error ? { kind: 'err', text: error.message } : { kind: 'ok', text: `If that address has an account, a reset link is on its way to ${email.trim()}.` })
    }
    setBusy(false)
  }

  return (
    <main className="grid min-h-screen place-items-center bg-steel px-5">
      <div className="w-full max-w-[420px] rounded-md bg-white p-8 shadow-xl">
        <Wordmark className="text-[34px]" />
        <h1 className="mt-6 text-[26.5px] font-semibold">{mode === 'in' ? 'Sign in to admin' : mode === 'setup' ? 'Set up your admin login' : 'Reset your password'}</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[14px] font-semibold">Email</span>
            <input type="email" autoComplete="username" className={input} value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          {mode !== 'reset' && (
            <label className="flex flex-col gap-1.5">
              <span className="text-[14px] font-semibold">{mode === 'setup' ? 'Choose a password' : 'Password'}</span>
              <input type="password" autoComplete={mode === 'setup' ? 'new-password' : 'current-password'} className={input} value={password} onChange={(e) => setPassword(e.target.value)} required />
            </label>
          )}
          {msg && <p role={msg.kind === 'err' ? 'alert' : 'status'} className={cn('rounded-md px-3 py-2 text-[14px]', msg.kind === 'err' ? 'bg-red/10 text-red-deep' : 'bg-matcha/15 text-espresso')}>{msg.text}</p>}
          <button className="btn btn-red h-12 w-full" disabled={busy}>
            {busy ? 'Please wait…' : mode === 'in' ? 'Sign in' : mode === 'setup' ? 'Create login' : 'Send reset link'}
          </button>
        </form>
        <div className="mt-6 flex flex-wrap justify-between gap-2 text-[14px]">
          {mode !== 'in' ? (
            <button className="link" onClick={() => (setMode('in'), setMsg(null))}>
              Back to sign in
            </button>
          ) : (
            <>
              <button className="link" onClick={() => (setMode('setup'), setMsg(null))}>
                First time? Set up your login
              </button>
              <button className="link" onClick={() => (setMode('reset'), setMsg(null))}>
                Forgot password
              </button>
            </>
          )}
        </div>
      </div>
    </main>
  )
}

function NewPassword({ onDone }: { onDone: () => void }) {
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  async function save(e: FormEvent) {
    e.preventDefault()
    if (pw.length < 10) return setErr('Use at least 10 characters.')
    const { error } = await supabase!.auth.updateUser({ password: pw })
    error ? setErr(error.message) : onDone()
  }
  return (
    <main className="grid min-h-screen place-items-center bg-steel px-5">
      <form onSubmit={save} className="w-full max-w-[420px] space-y-4 rounded-md bg-white p-8 shadow-xl">
        <h1 className="text-[26.5px] font-semibold">Choose a new password</h1>
        <input type="password" autoComplete="new-password" className={input} value={pw} onChange={(e) => setPw(e.target.value)} />
        {err && <p className="text-[14px] text-red">{err}</p>}
        <button className="btn btn-red h-12 w-full">Save password</button>
      </form>
    </main>
  )
}

export default function Admin() {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null)
  const [recovering, setRecovering] = useState(false)
  const [tab, setTab] = useState<TabId>(() => (TABS.find((t) => `#${t.id}` === window.location.hash)?.id ?? 'overview') as TabId)

  useEffect(() => {
    document.title = 'Admin · Espresso St'
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [])

  useEffect(() => {
    if (!supabase) return setSession(null)
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s)
      if (event === 'PASSWORD_RECOVERY') setRecovering(true)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session || !supabase) return setIsAdmin(null)
    supabase
      .from('admins')
      .select('user_id')
      .eq('user_id', session.user.id)
      .maybeSingle()
      .then(({ data }) => setIsAdmin(!!data))
  }, [session])

  useEffect(() => {
    // links like <a href="#leads"> inside a panel switch tabs
    const onHash = () => {
      const t = TABS.find((x) => `#${x.id}` === window.location.hash)
      if (t) setTab(t.id as TabId)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    history.replaceState(null, '', `#${tab}`)
  }, [tab])

  if (!supabase) return <main className="grid min-h-screen place-items-center p-8 text-center">The admin isn’t connected to the database on this copy of the site.</main>
  if (session === undefined) return <main className="grid min-h-screen place-items-center text-espresso-soft">Loading…</main>
  if (recovering && session) return <NewPassword onDone={() => setRecovering(false)} />
  if (!session) return <SignIn />
  if (isAdmin === null) return <main className="grid min-h-screen place-items-center text-espresso-soft">Checking access…</main>
  if (!isAdmin)
    return (
      <main className="grid min-h-screen place-items-center bg-steel px-5 text-center">
        <div className="max-w-md">
          <h1 className="text-[26.5px] font-semibold">This account doesn’t have admin access</h1>
          <p className="mt-2 text-espresso-soft">You’re signed in as {session.user.email}. Only approved Espresso St accounts can use the admin.</p>
          <button className="btn btn-dark mt-6" onClick={() => supabase!.auth.signOut()}>
            Sign out
          </button>
        </div>
      </main>
    )

  const Active = TABS.find((t) => t.id === tab)!.Panel
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="border-b border-steel-line bg-steel lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-5 py-5 lg:block lg:px-6 lg:py-8">
          <Link to="/" aria-label="View the website">
            <Wordmark className="text-[30px]" />
          </Link>
          <p className="hidden text-[13.6px] text-espresso-soft lg:mt-1 lg:block">Admin</p>
        </div>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-3">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              aria-current={tab === id ? 'page' : undefined}
              className={cn('flex shrink-0 items-center gap-3 rounded-md px-3 py-2.5 text-left text-[15px] font-semibold', tab === id ? 'bg-white shadow-sm' : 'text-espresso-soft hover:bg-white/60 hover:text-espresso')}
            >
              <Icon size={18} /> {label}
            </button>
          ))}
        </nav>
        <div className="hidden px-6 lg:absolute lg:bottom-6 lg:block">
          <p className="truncate text-[13.6px] text-espresso-soft">{session.user.email}</p>
          <div className="mt-2 flex gap-4 text-[14px]">
            <Link to="/" className="link">
              View site
            </Link>
            <button className="inline-flex items-center gap-1 font-semibold hover:text-red" onClick={() => supabase!.auth.signOut()}>
              <LogOut size={15} /> Sign out
            </button>
          </div>
        </div>
      </aside>
      <main className="px-5 py-8 sm:px-10 lg:py-12">
        <Active />
        <button className="mt-12 inline-flex items-center gap-1 text-[14px] font-semibold lg:hidden" onClick={() => supabase!.auth.signOut()}>
          <LogOut size={15} /> Sign out
        </button>
      </main>
    </div>
  )
}
