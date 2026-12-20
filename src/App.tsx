import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Home, Inbox, BarChart3, Megaphone, MessageSquareText, Bot, Workflow,
  MessagesSquare, Contact, Filter, ShoppingBag, ReceiptIndianRupee, Settings,
  ArrowLeftRight, Search, HelpCircle, ChevronsUpDown, FlaskConical, Check,
  Sparkles, ShoppingCart, Smartphone, ArrowRight, X, PanelLeft, Send,
  PartyPopper, CalendarDays, Zap, User, CheckCheck, Camera, Smile, Paperclip, Image as ImageIcon, Plus,
} from 'lucide-react'

type TaskId = 'ai' | 'cart' | 'phone'
type View = 'home' | 'inbox'
type Modal = null | 'phone' | 'connect'

type Msg =
  | { kind: 'in' | 'out' | 'ai'; text: string; time: string; button?: string }
  | { kind: 'event'; text: string; tone?: 'good' }
  | { kind: 'typing' }

interface Chat {
  id: string
  name: string
  initials: string
  color: string
  channel: string
  preview: string
  time: string
  unread: boolean
  task?: TaskId
  messages: Msg[]
}

const STORE = 'Saanjh Jewellery'
const BASE_CART = 31250
const BASE_BROADCAST = 17000
const RECOVERED_ORDER = 2499

const initialChats: Chat[] = [
  {
    id: 'riya', name: 'Riya Sharma', initials: 'RS', color: '#e0e7ff', channel: 'WhatsApp',
    preview: 'One stone is missing from my earrings. Can I get a refund?', time: '10:42', unread: true, task: 'ai',
    messages: [
      { kind: 'in', text: 'Hi, my Kundan earrings came today but one stone is missing 😕', time: '10:41' },
      { kind: 'in', text: 'Can I get a refund? Order #SJ1042', time: '10:42' },
    ],
  },
  {
    id: 'arjun', name: 'Arjun Mehta', initials: 'AM', color: '#fef3c7', channel: 'WhatsApp',
    preview: 'Left Silver Jhumka Set in cart', time: '2h', unread: true, task: 'cart',
    messages: [
      { kind: 'event', text: 'Arjun left Silver Jhumka Set (₹2,499) in his cart · 2 hours ago' },
    ],
  },
  {
    id: 'neha', name: 'Neha Kapoor', initials: 'NK', color: '#dcfce7', channel: 'Instagram',
    preview: 'AI agent: Yes, it ships to Pune in 3 days.', time: 'Yesterday', unread: false,
    messages: [
      { kind: 'in', text: 'Do you ship the pearl choker to Pune?', time: 'Yesterday' },
      { kind: 'ai', text: 'Yes! The Pearl Layered Choker ships to Pune in 3 days, and delivery is free above ₹999.', time: 'Yesterday' },
      { kind: 'in', text: 'Perfect, ordering now', time: 'Yesterday' },
    ],
  },
]

const fmt = (n: number) => '₹' + n.toLocaleString('en-IN')

/* Animated number: counts from the previous value to the new one */
function CountUp({ value, start, format = (n: number) => n.toLocaleString('en-IN') }: { value: number; start?: number; format?: (n: number) => string }) {
  const [shown, setShown] = useState(start ?? value)
  const from = useRef(start ?? value)
  useEffect(() => {
    const start = from.current, end = value
    if (start === end) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) { setShown(end); from.current = end; return }
    let raf = 0
    const t0 = performance.now(), dur = 1100
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / dur)
      const e = 1 - Math.pow(1 - k, 3)
      setShown(Math.round(start + (end - start) * e))
      if (k < 1) raf = requestAnimationFrame(tick)
      else from.current = end
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value])
  return <>{format(shown)}</>
}

export default function App() {
  const [view, setView] = useState<View>('home')
  const [modal, setModal] = useState<Modal>(null)
  const [done, setDone] = useState<Record<TaskId, boolean>>({ ai: false, cart: false, phone: false })
  const [chats, setChats] = useState<Chat[]>(initialChats)
  const [activeId, setActiveId] = useState('riya')
  const [connected, setConnected] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [seenCart, setSeenCart] = useState(false)
  const markSeen = useCallback(() => setSeenCart(true), [])

  const doneCount = Object.values(done).filter(Boolean).length
  const cartTotal = BASE_CART + (done.cart ? RECOVERED_ORDER : 0)
  const earned = cartTotal + BASE_BROADCAST

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(t)
  }, [toast])

  const openChat = (id: string) => {
    setActiveId(id)
    setView('inbox')
    setChats(cs => cs.map(c => (c.id === id ? { ...c, unread: false } : c)))
  }

  const push = (id: string, ...msgs: Msg[]) =>
    setChats(cs => cs.map(c => (c.id === id ? { ...c, messages: [...c.messages.filter(m => m.kind !== 'typing'), ...msgs] } : c)))

  const letAiReply = () => {
    push('riya', { kind: 'typing' })
    setTimeout(() => {
      push('riya', {
        kind: 'ai', time: '10:42',
        text: "So sorry about that, Riya. I've started a refund of ₹1,850 for order #SJ1042. It reaches your account in 3 to 5 days, and a free pickup link for the earrings is on its way.",
      })
      setChats(cs => cs.map(c => (c.id === 'riya' ? { ...c, preview: 'AI agent: So sorry about that, Riya…' } : c)))
      setDone(d => ({ ...d, ai: true }))
      setToast("The AI answered using the store's return policy")
    }, 1400)
  }

  const recoverCart = () => {
    push('arjun', {
      kind: 'out', time: 'now', button: 'Complete my order',
      text: 'Hi Arjun, your Silver Jhumka Set is still waiting for you 💛 Finish your order today and shipping is on us.',
    })
    setTimeout(() => {
      push('arjun',
        { kind: 'event', text: 'Arjun tapped Complete my order' },
        { kind: 'event', tone: 'good', text: `Order #SJ1043 placed · ${fmt(RECOVERED_ORDER)} added to cart recovery` },
      )
      setChats(cs => cs.map(c => (c.id === 'arjun' ? { ...c, preview: `Recovered · ${fmt(RECOVERED_ORDER)}` } : c)))
      setDone(d => ({ ...d, cart: true }))
      setToast(`${fmt(RECOVERED_ORDER)} recovered. See it on Home.`)
    }, 1800)
  }

  const connect = () => {
    setConnected(true)
    setModal(null)
    setView('home')
    setToast('WhatsApp connected. Your 14-day free trial has started.')
  }

  return (
    <div className="app">
      <Sidebar view={view} setView={setView} />
      <main className="main">
        <TopBar connected={connected} />
        {connected ? (
          <div className="banner banner-live">
            <PartyPopper size={16} />
            <span><b>Your 14-day free trial is on.</b> Real chats from your WhatsApp will appear here. The sample store has been cleared.</span>
          </div>
        ) : (
          <div className="banner banner-sample">
            <FlaskConical size={16} />
            <span>
              <b>You're in a sample store.</b> {STORE} is made up. Nothing here reaches real customers.
            </span>
            <span className="banner-note">Trial starts when you connect · No card</span>
            <button className="btn btn-primary btn-sm" onClick={() => setModal('connect')}>
              <WhatsAppIcon size={15} /> Connect WhatsApp
            </button>
          </div>
        )}

        <div className="scroll" key={view + (connected ? '-live' : '')}>
          {view === 'home' ? (
            connected ? (
              <EmptyAfterConnect />
            ) : (
              <HomeView
                done={done} doneCount={doneCount} earned={earned} cartTotal={cartTotal}
                seenCart={seenCart} markSeen={markSeen}
                chats={chats} openChat={openChat} openPhone={() => setModal('phone')}
                openConnect={() => setModal('connect')}
              />
            )
          ) : (
            <InboxView
              chats={connected ? [] : chats} activeId={activeId} openChat={openChat}
              letAiReply={letAiReply} recoverCart={recoverCart} done={done}
              doneCount={doneCount} goHome={() => setView('home')}
            />
          )}
        </div>
      </main>

      {modal === 'phone' && (
        <PhoneModal onClose={() => setModal(null)} onDone={() => { setDone(d => ({ ...d, phone: true })); setModal(null); setToast('That was the same AI agent, answering on your phone') }} />
      )}
      {modal === 'connect' && <ConnectModal doneCount={doneCount} onClose={() => setModal(null)} onConnect={connect} />}
      {toast && <div className="toast"><Check size={16} /> {toast}</div>}
    </div>
  )
}

/* ---------- Shell ---------- */

function WhatsAppIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  )
}


function Logo() {
  return (
    <div className="logo">
      <span className="logo-mark"><ShoppingBag size={18} strokeWidth={2.4} /></span>
      <span className="logo-text">Spur</span>
    </div>
  )
}

function Sidebar({ view, setView }: { view: View; setView: (v: View) => void }) {
  const item = (Icon: typeof Home, label: string, target?: View) => (
    <button
      key={label}
      className={'nav-item' + (target && view === target ? ' active' : '')}
      onClick={() => target && setView(target)}
    >
      <Icon size={18} /> {label}
    </button>
  )
  return (
    <aside className="sidebar">
      <Logo />
      <nav>
        {item(Home, 'Home', 'home')}
        {item(Inbox, 'Inbox', 'inbox')}
        {item(BarChart3, 'Analytics')}
        <div className="nav-label">Engage</div>
        {item(Megaphone, 'Broadcasts')}
        {item(MessageSquareText, 'Message Templates')}
        <div className="nav-label">Automate</div>
        {item(Bot, 'AI Agents')}
        {item(Workflow, 'Workflows')}
        {item(MessagesSquare, 'Comment to DM')}
        <div className="nav-label">Audience</div>
        {item(Contact, 'Contacts')}
        {item(Filter, 'Segments & Tags')}
        {item(ShoppingBag, 'Orders')}
        {item(ReceiptIndianRupee, 'Payments')}
      </nav>
      <div className="sidebar-foot">
        {item(ArrowLeftRight, 'Switch to legacy')}
        {item(Settings, 'Settings')}
      </div>
    </aside>
  )
}

function TopBar({ connected }: { connected: boolean }) {
  return (
    <header className="topbar">
      <PanelLeft size={18} className="muted" />
      <div className="search"><Search size={16} /> <span>Search…</span><kbd>⌘ K</kbd></div>
      <div className="topbar-right">
        <HelpCircle size={18} className="muted" />
        <div className="account">
          <span className="avatar">V</span>
          <div>
            <div className="account-name">vishalbaloda4@gmail.com</div>
            <div className="account-sub">Workspace 14472 · {connected ? 'Trial, 14 days left' : 'Sample store'}</div>
          </div>
          <ChevronsUpDown size={14} className="muted" />
        </div>
      </div>
    </header>
  )
}

/* ---------- Home ---------- */

function HomeView(props: {
  done: Record<TaskId, boolean>; doneCount: number; earned: number; cartTotal: number
  seenCart: boolean; markSeen: () => void
  chats: Chat[]; openChat: (id: string) => void; openPhone: () => void; openConnect: () => void
}) {
  const { done, doneCount, earned, cartTotal, seenCart, markSeen, chats, openChat, openPhone, openConnect } = props
  useEffect(() => { if (done.cart && !seenCart) { const t = setTimeout(markSeen, 1300); return () => clearTimeout(t) } }, [done.cart, seenCart, markSeen])
  const tasks: { id: TaskId; icon: typeof Home; title: string; body: string; cta: string; go: () => void }[] = [
    { id: 'ai', icon: Sparkles, title: 'Let the AI answer a refund question', body: 'Riya got a damaged pair of earrings. See how the AI agent replies.', cta: 'Open chat', go: () => openChat('riya') },
    { id: 'cart', icon: ShoppingCart, title: 'Win back an abandoned cart', body: 'Arjun left a ₹2,499 jhumka set. Send one message and watch the order come in.', cta: 'Open chat', go: () => openChat('arjun') },
    { id: 'phone', icon: Smartphone, title: 'Try it from your own phone', body: 'Message our demo number from your personal WhatsApp. Your business number stays untouched.', cta: 'Show me how', go: openPhone },
  ]
  const allDone = doneCount === 3

  return (
    <div className="page">
      <h1>Good morning</h1>
      <p className="sub">This is how a store like yours runs on Spur. Everything below is sample data.</p>

      <section className={'card tryout' + (allDone ? ' tryout-done' : '')} key={allDone ? 'ready' : 'tasks'}>
        {allDone ? (
          <div className="ready">
            <div>
              <h2>You've seen it work. Ready for your real customers?</h2>
              <p className="muted">Connect your WhatsApp to start your 14-day free trial. No card needed, and you can disconnect any time.</p>
            </div>
            <button className="btn btn-primary" onClick={openConnect}><WhatsAppIcon /> Connect WhatsApp</button>
          </div>
        ) : (
          <>
            <div className="tryout-head">
              <div>
                <h2>See Spur work in 3 minutes</h2>
                <p className="muted">Three things store owners try first. Nothing here reaches a real customer.</p>
              </div>
              <div className="progress">
                <span>{doneCount} of 3</span>
                <div className="bar"><div style={{ width: `${(doneCount / 3) * 100}%` }} /></div>
              </div>
            </div>
            <ol className="tasks">
              {tasks.map(t => (
                <li key={t.id} className={done[t.id] ? 'task done' : 'task'}>
                  <span className="task-icon">{done[t.id] ? <Check size={16} /> : <t.icon size={16} />}</span>
                  <div className="task-body">
                    <div className="task-title">{t.title}</div>
                    <div className="task-text">{t.body}</div>
                  </div>
                  {done[t.id] ? <span className="pill pill-good">Done</span> : (
                    <button className="btn btn-ghost" onClick={t.go}>{t.cta} <ArrowRight size={14} /></button>
                  )}
                </li>
              ))}
            </ol>
          </>
        )}
      </section>

      <div className="section-head"><h3>Results</h3><button className="btn-outline"><CalendarDays size={16} /> Last 30 days</button></div>
      <div className="stats">
        <div className="card stat stat-money">
          <div className="stat-label">Earned through Spur</div>
          <div className={'stat-value' + (seenCart ? '' : done.cart ? ' bump' : '')}><CountUp value={earned} start={seenCart ? earned : BASE_CART + BASE_BROADCAST} format={fmt} /></div>
          <div className="split">
            <span><i className="dot dot-blue" />Cart recovery <CountUp value={cartTotal} start={seenCart ? cartTotal : BASE_CART} format={fmt} /></span>
            <span><i className="dot dot-amber" />Broadcasts {fmt(BASE_BROADCAST)}</span>
          </div>
        </div>
        <div className="card stat">
          <div className="stat-label">Conversations</div>
          <div className="stat-value">1,284</div>
          <div className="stat-foot">72% answered by the AI agent</div>
        </div>
        <div className="card stat">
          <div className="stat-label">Carts recovered</div>
          <div className="stat-value"><CountUp value={done.cart ? 14 : 13} start={seenCart ? undefined : 13} /></div>
          <div className="stat-foot">from 212 abandoned checkouts</div>
        </div>
      </div>

      <div className="section-head"><h3>Needs a reply</h3></div>
      <div className="card list">
        {chats.filter(c => c.unread).length === 0 ? (
          <div className="empty-row"><span className="dot dot-green" /> You're all caught up</div>
        ) : chats.filter(c => c.unread).map(c => (
          <button key={c.id} className="row" onClick={() => openChat(c.id)}>
            <span className="avatar-lg" style={{ background: c.color }}>{c.initials}</span>
            <div className="row-body">
              <div className="row-title">{c.name} <span className="muted small">· {c.channel}</span></div>
              <div className="row-text">{c.preview}</div>
            </div>
            <span className="muted small">{c.time}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function EmptyAfterConnect() {
  return (
    <div className="page">
      <h1>Good morning</h1>
      <p className="sub">Your WhatsApp is connected. New chats will show up in your inbox as customers message you.</p>
      <div className="card after">
        <PartyPopper size={28} className="accent" />
        <h2>Trial day 1 of 14</h2>
        <p className="muted">Turn on the abandoned cart flow you just tried, and the first recovered order will show up in Results.</p>
        <button className="btn btn-primary">Turn on cart recovery</button>
      </div>
    </div>
  )
}

/* ---------- Inbox ---------- */

function InboxView(props: {
  chats: Chat[]; activeId: string; openChat: (id: string) => void
  letAiReply: () => void; recoverCart: () => void; done: Record<TaskId, boolean>
  doneCount: number; goHome: () => void
}) {
  const { chats, activeId, openChat, letAiReply, recoverCart, done, doneCount, goHome } = props
  const chat = chats.find(c => c.id === activeId)
  const typing = chat?.messages.some(m => m.kind === 'typing')
  const sentCart = chat?.id === 'arjun' && chat.messages.some(m => m.kind === 'out')

  return (
    <div className="inbox">
      <div className="chat-list">
        <div className="chat-list-head">Inbox <span className="chip">Sample</span></div>
        {chats.map(c => (
          <button key={c.id} className={'chat-item' + (c.id === activeId ? ' active' : '')} onClick={() => openChat(c.id)}>
            <span className="avatar-wrap">
              <span className="avatar-lg" style={{ background: c.color }}>{c.initials}</span>
              <span className={'ch-badge ' + (c.channel === 'WhatsApp' ? 'ch-wa' : 'ch-ig')}>
                {c.channel === 'WhatsApp' ? <WhatsAppIcon size={9} /> : <Camera size={9} />}
              </span>
            </span>
            <div className="row-body">
              <div className="row-title">{c.name}</div>
              <div className="row-text">{c.preview}</div>
            </div>
            <div className="chat-meta">
              <span className="muted small">{c.time}</span>
              {c.unread && <span className="unread" />}
            </div>
          </button>
        ))}
      </div>

      {chat ? (
        <div className="thread">
          <div className="thread-head">
            <span className="avatar-lg" style={{ background: chat.color }}>{chat.initials}</span>
            <div>
              <div className="row-title">{chat.name}</div>
              <div className="muted small">{chat.channel} · sample customer</div>
            </div>
          </div>
          <div className="messages">
            {chat.messages.map((m, i) =>
              m.kind === 'event' ? (
                <div key={i} className={'event' + (m.tone === 'good' ? ' event-good' : '')}>{m.text}</div>
              ) : m.kind === 'typing' ? (
                <div key={i} className="msg msg-out">
                  <div className="msg-src"><Zap size={12} /> AI agent · {STORE} assistant <span className="bot-dot"><ShoppingBag size={10} /></span></div>
                  <div className="bubble out typing"><span /><span /><span /></div>
                </div>
              ) : m.kind === 'in' ? (
                <div key={i} className="msg msg-in">
                  <span className="cust-dot"><User size={12} /></span>
                  <div>
                    <div className="bubble in">{m.text}</div>
                    <div className="msg-time">{m.time}</div>
                  </div>
                </div>
              ) : (
                <div key={i} className="msg msg-out">
                  <div className="msg-src">
                    <Zap size={12} /> {m.kind === 'ai' ? `AI agent · ${STORE} assistant` : 'Abandoned cart flow'}
                    <span className="bot-dot"><ShoppingBag size={10} /></span>
                  </div>
                  <div className="bubble out">
                    {m.text}
                    {m.button && <div className="bubble-btn">{m.button}</div>}
                  </div>
                  <div className="msg-time"><CheckCheck size={13} /> {m.time}</div>
                </div>
              ),
            )}
          </div>

          {chat.task === 'ai' && !done.ai && !typing && (
            <div className="coach">
              <Sparkles size={16} className="accent" />
              <div><b>Try it:</b> let the AI agent answer. It uses {STORE}'s return policy and order details.</div>
              <button className="btn btn-primary btn-sm" onClick={letAiReply}>Let AI reply</button>
            </div>
          )}
          {chat.task === 'cart' && !done.cart && !sentCart && (
            <div className="coach">
              <ShoppingCart size={16} className="accent" />
              <div><b>Try it:</b> send the recovery message your cart flow would send automatically.</div>
              <button className="btn btn-primary btn-sm" onClick={recoverCart}>Send recovery message</button>
            </div>
          )}
          {chat.task && done[chat.task] && (
            <div className="coach coach-done">
              <Check size={16} />
              <div><b>Done.</b> {doneCount} of 3 tried. {chat.task === 'cart' ? 'The ₹2,499 is already counted on Home.' : 'The AI handles chats like this around the clock.'}</div>
              <button className="btn btn-ghost btn-sm" onClick={goHome}>Back to Home <ArrowRight size={14} /></button>
            </div>
          )}
          <div className="composer">
            <div className="composer-tabs"><span className="tab active">Reply</span><span className="tab">Note</span></div>
            <textarea placeholder="Type a reply… (sample store, nothing is sent)" rows={2} />
            <div className="composer-bar">
              <div className="composer-tools"><Smile size={18} /><Paperclip size={18} /><ImageIcon size={18} /><Megaphone size={18} /><Zap size={18} /><ShoppingBag size={18} /><Plus size={18} /></div>
              <button className="btn btn-primary btn-sm">Send <Send size={14} /></button>
            </div>
          </div>
        </div>
      ) : (
        <div className="thread thread-empty muted">No conversations yet. They'll appear here as customers message you.</div>
      )}
    </div>
  )
}

/* ---------- Modals ---------- */

function PhoneModal({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const N = 21
  const finder = (r: number, c: number) => {
    for (const [r0, c0] of [[0, 0], [0, N - 7], [N - 7, 0]]) {
      const y = r - r0, x = c - c0
      if (y >= 0 && y < 7 && x >= 0 && x < 7) return y === 0 || y === 6 || x === 0 || x === 6 || (y >= 2 && y <= 4 && x >= 2 && x <= 4)
      if (y >= -1 && y <= 7 && x >= -1 && x <= 7) return false
    }
    return null
  }
  const cells = Array.from({ length: N * N }, (_, i) => {
    const r = Math.floor(i / N), c = i % N
    const f = finder(r, c)
    return f ?? (((r * 31 + c * 17) ^ (r * c * 7)) % 5 < 2)
  })
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <button className="modal-x" onClick={onClose}><X size={18} /></button>
        <h2>Try it from your own phone</h2>
        <p className="muted">Scan the code and send "Hi". Spur's demo AI agent will answer as {STORE}. Your business number is never touched.</p>
        <div className="phone-row">
          <div className="qr" aria-label="Demo QR code">
            {cells.map((on, i) => <i key={i} className={on ? 'on' : ''} />)}
          </div>
          <div className="phone-preview">
            <div className="bubble out small-bubble">Hi</div>
            <div className="bubble ai small-bubble">Hi! I'm the {STORE} assistant. Looking for something, or need help with an order?</div>
            <div className="muted small">What you'll see on your phone</div>
          </div>
        </div>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Later</button>
          <button className="btn btn-primary" onClick={onDone}>I got the reply</button>
        </div>
      </div>
    </div>
  )
}

function ConnectModal({ doneCount, onClose, onConnect }: { doneCount: number; onClose: () => void; onConnect: () => void }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <button className="modal-x" onClick={onClose}><X size={18} /></button>
        <h2 className="modal-title"><span className="wa-badge"><WhatsAppIcon size={18} /></span> Connect your WhatsApp</h2>
        <ul className="facts">
          <li><Check size={16} /><span>Your <b>14-day free trial</b> starts now. No card needed.</span></li>
          <li><Check size={16} /><span>The sample store is cleared and your real chats take its place.</span></li>
          <li><Check size={16} /><span>Everything you tried here is ready to switch on for real.</span></li>
        </ul>
        {doneCount < 3 && <p className="muted small">You've tried {doneCount} of 3 sample tasks. You can connect now or finish them first.</p>}
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Keep exploring</button>
          <button className="btn btn-primary" onClick={onConnect}>Continue with Meta</button>
        </div>
      </div>
    </div>
  )
}
