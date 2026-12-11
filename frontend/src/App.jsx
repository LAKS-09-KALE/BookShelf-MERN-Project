import { useCallback, useEffect, useMemo, useState } from 'react'
import { BookOpen, LayoutDashboard, Library, Plus, Search, LogOut, Pencil, Trash2, X, Sparkles, BookMarked, Layers3, Menu, ArrowUpRight, RefreshCw } from 'lucide-react'

const API = '/api'
const blankBook = { title: '', author: '', isbn: '', category: 'Fiction', quantity: 1, description: '' }

function App() {
  const [token, setToken] = useState(localStorage.getItem('bookToken') || '')
  const [user, setUser] = useState(null)
  const [page, setPage] = useState('dashboard')
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState({ text: '', type: 'success' })
  const [search, setSearch] = useState('')
  const [authMode, setAuthMode] = useState('login')
  const [auth, setAuth] = useState({ name: '', email: '', password: '' })
  const [form, setForm] = useState(blankBook)
  const [editingId, setEditingId] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)

  const notify = (text, type = 'success') => { setNotice({ text, type }); window.clearTimeout(notify.timer); notify.timer = window.setTimeout(() => setNotice({ text: '', type: 'success' }), 3600) }

  const request = useCallback(async (path, options = {}) => {
    const response = await fetch(`${API}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers } })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`)
    return data
  }, [token])

  const loadBooks = useCallback(async () => {
    if (!token) return
    setLoading(true)
    try { const data = await request(`/books?search=${encodeURIComponent(search)}&limit=100`); setBooks(data.books || []) }
    catch (error) { notify(error.message, 'error') }
    finally { setLoading(false) }
  }, [request, search, token])

  useEffect(() => {
    if (!token) return
    request('/auth/me').then(data => setUser(data.user || data)).catch(() => logout())
  }, [token]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (token) loadBooks()
  }, [token, search]) // eslint-disable-line react-hooks/exhaustive-deps

  async function submitAuth(e) {
    e.preventDefault(); setLoading(true)
    try {
      const data = await request(`/auth/${authMode === 'register' ? 'register' : 'login'}`, { method: 'POST', body: JSON.stringify(authMode === 'register' ? auth : { email: auth.email, password: auth.password }) })
      localStorage.setItem('bookToken', data.token); setToken(data.token); setUser(data.user); notify(authMode === 'register' ? 'Welcome to BookShelf!' : 'Login successful!')
    } catch (error) { notify(error.message, 'error') }
    finally { setLoading(false) }
  }

  function logout() { localStorage.removeItem('bookToken'); setToken(''); setUser(null); setBooks([]); setPage('dashboard'); setNotice({ text: 'You have been logged out.', type: 'success' }) }
  function openAdd() { setEditingId(null); setForm(blankBook); setPage('add'); setMobileOpen(false) }
  function editBook(book) { setEditingId(book._id); setForm({ title: book.title || '', author: book.author || '', isbn: book.isbn || '', category: book.category || 'Fiction', quantity: book.quantity ?? 1, description: book.description || '' }); setPage('add') }

  async function saveBook(e) {
    e.preventDefault(); setLoading(true)
    try {
      await request(editingId ? `/books/${editingId}` : '/books', { method: editingId ? 'PUT' : 'POST', body: JSON.stringify({ ...form, quantity: Number(form.quantity) }) })
      notify(editingId ? 'Book details updated.' : 'New book added to your library.'); setForm(blankBook); setEditingId(null); setPage('books'); await loadBooks()
    } catch (error) { notify(error.message, 'error') }
    finally { setLoading(false) }
  }

  async function deleteBook(id) {
    if (!window.confirm('Are you sure you want to delete this book?')) return
    try { await request(`/books/${id}`, { method: 'DELETE' }); notify('Book removed from your library.'); await loadBooks() }
    catch (error) { notify(error.message, 'error') }
  }

  const stats = useMemo(() => ({ total: books.length, copies: books.reduce((sum, b) => sum + Number(b.quantity || 0), 0), categories: new Set(books.map(b => b.category).filter(Boolean)).size }), [books])
  const recent = books.slice(0, 4)
  const heading = page === 'add' ? (editingId ? 'Edit book' : 'Add a new book') : page === 'books' ? 'Your collection' : 'Your library, beautifully organized'

  if (!token) return <main className="auth-shell"><div className="auth-art"><div className="art-brand"><BookOpen size={24}/> BookShelf</div><div className="art-copy"><span className="eyebrow">YOUR PERSONAL LIBRARY</span><h1>Every great story starts with a <em>single page.</em></h1><p>Keep your reading world organized, one book at a time.</p><div className="floating-books"><span>✦</span><BookOpen size={94}/><span>✧</span></div></div><small>READ MORE. DISCOVER MORE.</small></div><section className="auth-panel"><div className="auth-box"><div className="mobile-brand"><BookOpen/> BookShelf</div><span className="eyebrow">WELCOME TO BOOKSHELF</span><h2>{authMode === 'login' ? 'Welcome back' : 'Create your account'}</h2><p className="subtext">{authMode === 'login' ? 'Sign in to continue to your library.' : 'Start building your personal book collection.'}</p><div className="auth-tabs"><button className={authMode === 'login' ? 'selected' : ''} onClick={() => setAuthMode('login')}>Sign in</button><button className={authMode === 'register' ? 'selected' : ''} onClick={() => setAuthMode('register')}>Create account</button></div><form onSubmit={submitAuth}>{authMode === 'register' && <label>Full name<input required placeholder="Your name" value={auth.name} onChange={e => setAuth({ ...auth, name: e.target.value })}/></label>}<label>Email address<input required type="email" placeholder="you@example.com" value={auth.email} onChange={e => setAuth({ ...auth, email: e.target.value })}/></label><label>Password<input required minLength="6" type="password" placeholder="At least 6 characters" value={auth.password} onChange={e => setAuth({ ...auth, password: e.target.value })}/></label><button className="btn-primary wide-btn" disabled={loading}>{loading ? 'Please wait…' : authMode === 'login' ? 'Sign in to library' : 'Create my account'} <ArrowUpRight size={17}/></button></form><div className="demo-hint"><Sparkles size={16}/><span><b>Demo account</b> demo@bookshelf.com · Demo@123<br/>Run the backend seed command to add sample books.</span></div>{notice.text && <p className={`toast-inline ${notice.type}`}>{notice.text}</p>}</div></section></main>

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'show' : ''}`}><div className="brand"><span className="brand-mark"><BookOpen size={21}/></span><span>BookShelf<small>PERSONAL LIBRARY</small></span><button className="close-menu" onClick={() => setMobileOpen(false)}><X/></button></div><div className="nav-label">WORKSPACE</div><button className={`nav-item ${page === 'dashboard' ? 'active' : ''}`} onClick={() => { setPage('dashboard'); setMobileOpen(false) }}><LayoutDashboard size={18}/> Overview</button><button className={`nav-item ${page === 'books' ? 'active' : ''}`} onClick={() => { setPage('books'); setMobileOpen(false) }}><Library size={18}/> My collection <span className="nav-count">{books.length}</span></button><button className={`nav-item ${page === 'add' ? 'active' : ''}`} onClick={openAdd}><Plus size={18}/> Add a book</button><div className="sidebar-bottom"><div className="reading-card"><div className="reading-icon"><BookMarked size={20}/></div><b>A room without books…</b><p>…is like a body without a soul.</p><small>— Cicero</small></div><div className="profile"><div className="avatar">{(user?.name || user?.email || 'R').charAt(0).toUpperCase()}</div><div className="profile-info"><b>{user?.name || 'Reader'}</b><small>{user?.email || 'Your account'}</small></div><button title="Log out" onClick={logout}><LogOut size={17}/></button></div></div></aside>
    <main className="main-area"><header className="topbar"><button className="menu-toggle" onClick={() => setMobileOpen(true)}><Menu/></button><div><div className="breadcrumb">WORKSPACE <span>/</span> {page === 'add' ? 'BOOK DETAILS' : page === 'books' ? 'COLLECTION' : 'OVERVIEW'}</div><h1>{heading}</h1></div><div className="top-actions"><div className="today-pill"><span/> YOUR READING SPACE</div><button className="btn-primary top-add" onClick={openAdd}><Plus size={17}/> Add book</button></div></header>
      {notice.text && <div className={`toast ${notice.type}`}>{notice.text}<button onClick={() => setNotice({ text: '', type: 'success' })}><X size={16}/></button></div>}
      {page === 'dashboard' && <><section className="hero-banner"><div className="hero-text"><span className="eyebrow light">A LITTLE INSPIRATION</span><h2>So many books,<br/>so little <em>time.</em></h2><p>Your next favourite read might already be on your shelf.</p><button className="hero-button" onClick={() => setPage('books')}>Explore collection <ArrowUpRight size={16}/></button></div><div className="hero-art"><div className="sun-disc"/><div className="book-stack"><i/><i/><i/><i/></div><div className="hero-spark">✳</div></div></section><section className="stats-row"><Stat icon={<BookOpen/>} label="BOOK TITLES" value={stats.total} note="In your collection"/><Stat icon={<Layers3/>} label="TOTAL COPIES" value={stats.copies} note="Ready to be explored"/><Stat icon={<Library/>} label="CATEGORIES" value={stats.categories} note="Different worlds to visit"/></section><section className="section-head"><div><span className="eyebrow">FRESH ON THE SHELF</span><h2>Recently added</h2></div><button className="text-link" onClick={() => setPage('books')}>View all books <ArrowUpRight size={16}/></button></section><BookGrid books={recent} onEdit={editBook} onDelete={deleteBook} emptyAction={openAdd}/></>}
      {page === 'books' && <><section className="collection-tools"><div><span className="eyebrow">THE COMPLETE LIBRARY</span><h2>{books.length} {books.length === 1 ? 'book' : 'books'} on your shelf</h2></div><div className="search-wrap"><Search size={18}/><input placeholder="Search title, author, category…" value={search} onChange={e => setSearch(e.target.value)}/>{search && <button onClick={() => setSearch('')}><X size={15}/></button>}</div></section>{loading ? <div className="loading"><RefreshCw className="spin"/> Loading your books…</div> : <BookGrid books={books} onEdit={editBook} onDelete={deleteBook} emptyAction={openAdd}/>}</>}
      {page === 'add' && <section className="form-card"><div className="form-intro"><div className="form-icon"><BookOpen/></div><div><span className="eyebrow">BOOK INFORMATION</span><h2>{editingId ? 'Give this book an update' : 'Add to your collection'}</h2><p>Fill in the details below to keep your library up to date.</p></div></div><form className="book-form" onSubmit={saveBook}><label className="full-field">Book title <input required maxLength="120" placeholder="e.g. The Midnight Library" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}/></label><label>Author <input required placeholder="Author's name" value={form.author} onChange={e => setForm({ ...form, author: e.target.value })}/></label><label>Category <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>{['Fiction','Technology','Self Help','Biography','Finance','Fantasy','Science','History','Education','Other'].map(c => <option key={c}>{c}</option>)}</select></label><label>ISBN <input placeholder="ISBN number (optional)" value={form.isbn} onChange={e => setForm({ ...form, isbn: e.target.value })}/></label><label>Available copies <input type="number" min="0" max="9999" required value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })}/></label><label className="full-field">A short description <textarea rows="4" maxLength="600" placeholder="What is this book about?" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}/></label><div className="form-footer"><span>Fields marked through validation are required.</span><div><button type="button" className="btn-quiet" onClick={() => setPage('books')}>Cancel</button><button className="btn-primary" disabled={loading}>{loading ? 'Saving…' : editingId ? 'Save changes' : 'Add to library'} <ArrowUpRight size={16}/></button></div></div></form></section>}
      <footer className="footer"><span>BOOKSHELF <b>·</b> YOUR STORIES, YOUR SPACE</span><span>Made for curious minds <span className="heart">♥</span></span></footer>
    </main>
  </div>
}

function Stat({ icon, label, value, note }) { return <article className="stat-card"><div className="stat-top"><span>{label}</span><i>{icon}</i></div><strong>{value}</strong><small>{note}</small></article> }
function BookGrid({ books, onEdit, onDelete, emptyAction }) {
  if (!books.length) return <div className="empty-state"><div><BookOpen size={30}/></div><h3>Your shelf is waiting</h3><p>No books found here yet. Add a title and start your collection.</p><button className="btn-primary" onClick={emptyAction}><Plus size={16}/> Add your first book</button></div>
  return <div className="book-grid">{books.map((book, index) => <article className="book-card" key={book._id}><div className={`cover cover-${index % 6}`}><div className="cover-top"><span>BOOKSHELF EDITION</span><BookOpen size={17}/></div><div className="cover-title">{book.title}</div><div className="cover-author">{book.author}</div><div className="cover-bottom"><span>{(book.category || 'BOOK').toUpperCase()}</span><span>✦</span></div></div><div className="book-meta"><div className="book-category">{book.category || 'Uncategorized'}</div><h3>{book.title}</h3><p>by {book.author}</p><div className="book-card-bottom"><span>{book.quantity ?? 0} {Number(book.quantity) === 1 ? 'copy' : 'copies'}</span><div><button title="Edit book" onClick={() => onEdit(book)}><Pencil size={15}/></button><button title="Delete book" onClick={() => onDelete(book._id)}><Trash2 size={15}/></button></div></div></div></article>)}</div>
}
export default App
