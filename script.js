// Biblioteca simples com persistência em localStorage
// Estrutura de livro:
// { id: number, title: string, author: string, year: number|null, genre: string, read: boolean }

const STORAGE_KEY = 'simple_library_books';

const sampleBooks = [
  { id: Date.now() + 1, title: 'Dom Casmurro', author: 'Machado de Assis', year: 1899, genre: 'Romance', read: true },
  { id: Date.now() + 2, title: 'O Alienista', author: 'Machado de Assis', year: 1882, genre: 'Conto', read: false },
];

// DOM elements
const booksListEl = document.getElementById('books-list');
const form = document.getElementById('add-book-form');
const inputTitle = document.getElementById('title');
const inputAuthor = document.getElementById('author');
const inputYear = document.getElementById('year');
const inputGenre = document.getElementById('genre');
const searchInput = document.getElementById('search');
const filterSelect = document.getElementById('filter');
const clearStorageBtn = document.getElementById('clear-storage');

let books = loadBooks();
renderBooks();

// Load from localStorage or seed with sample
function loadBooks(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if(!raw) {
      saveBooks(sampleBooks);
      return sampleBooks.slice();
    }
    return JSON.parse(raw);
  }catch(e){
    console.error('Erro ao carregar livros:', e);
    return sampleBooks.slice();
  }
}

function saveBooks(list){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

// Renderização e filtros
function renderBooks(){
  const q = searchInput.value.trim().toLowerCase();
  const filter = filterSelect.value;
  const filtered = books.filter(b => {
    // filtro por busca
    const matchesQuery = [b.title, b.author, b.genre].join(' ').toLowerCase().includes(q);
    if(!matchesQuery) return false;
    // filtro por read/unread
    if(filter === 'read') return b.read === true;
    if(filter === 'unread') return b.read === false;
    return true;
  });

  booksListEl.innerHTML = '';
  if(filtered.length === 0){
    booksListEl.innerHTML = `<div class="card" style="padding:14px">Nenhum livro encontrado.</div>`;
    return;
  }

  filtered.forEach(book => {
    const card = document.createElement('article');
    card.className = 'book-card';
    card.setAttribute('data-id', book.id);

    card.innerHTML = `
      <div>
        <div class="book-title">${escapeHtml(book.title)}</div>
        <div class="book-meta">${escapeHtml(book.author)}${book.year ? ' • ' + book.year : ''}</div>
        <div class="book-meta" style="font-size:.85rem;color:var(--muted)">${escapeHtml(book.genre || '')}</div>
      </div>
      <div class="book-actions">
        <button class="small-btn ${book.read ? 'primary' : 'ghost'} toggle-read">${book.read ? 'Lido' : 'Marcar como lido'}</button>
        <button class="small-btn ghost view-btn">Ver</button>
        <button class="small-btn danger delete-btn">Remover</button>
      </div>
    `;
    booksListEl.appendChild(card);
  });
}

// Segurança simples para inserir texto
function escapeHtml(s){
  if(!s && s !== 0) return '';
  return String(s)
    .replaceAll('&','&amp;')
    .replaceAll('<','&lt;')
    .replaceAll('>','&gt;')
    .replaceAll('"','&quot;')
    .replaceAll("'",'&#039;');
}

// Evento de submit - adicionar livro
form.addEventListener('submit', e => {
  e.preventDefault();
  const title = inputTitle.value.trim();
  const author = inputAuthor.value.trim();
  if(!title || !author) return alert('Preencha título e autor.');

  const newBook = {
    id: Date.now(),
    title,
    author,
    year: inputYear.value ? Number(inputYear.value) : null,
    genre: inputGenre.value.trim(),
    read: false
  };
  books.unshift(newBook);
  saveBooks(books);
  renderBooks();
  form.reset();
  inputTitle.focus();
});

// Busca / filtro
searchInput.addEventListener('input', debounce(() => renderBooks(), 180));
filterSelect.addEventListener('change', () => renderBooks());

// Delegação de eventos para ações em cards (ver, deletar, toggle)
booksListEl.addEventListener('click', (e) => {
  const card = e.target.closest('.book-card');
  if(!card) return;
  const id = Number(card.getAttribute('data-id'));
  if(e.target.classList.contains('delete-btn')){
    if(confirm('Remover este livro da biblioteca?')){
      books = books.filter(b => b.id !== id);
      saveBooks(books);
      renderBooks();
    }
  } else if(e.target.classList.contains('toggle-read')){
    books = books.map(b => b.id === id ? { ...b, read: !b.read } : b);
    saveBooks(books);
    renderBooks();
  } else if(e.target.classList.contains('view-btn')){
    const b = books.find(x => x.id === id);
    if(b){
      alert(`${b.title}\n\nAutor: ${b.author}\nAno: ${b.year || '—'}\nGênero: ${b.genre || '—'}\nStatus: ${b.read ? 'Lido' : 'Não lido'}`);
    }
  }
});

// Limpar biblioteca
clearStorageBtn.addEventListener('click', () => {
  if(confirm('Limpar todos os livros da biblioteca? Esta ação não pode ser desfeita.')){
    books = [];
    saveBooks(books);
    renderBooks();
  }
});

// Utilitários
function debounce(fn, wait){
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(()=>fn(...args), wait);
  };
}