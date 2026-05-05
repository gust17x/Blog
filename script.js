// ── ESTADO ──────────────────────────────────────────────────────────────────
let posts = JSON.parse(localStorage.getItem('blog-posts') || '[]')
let pendingPhotos = [] // base64 das fotos do post sendo criado

function savePosts() {
  localStorage.setItem('blog-posts', JSON.stringify(posts))
}

// ── RENDER ───────────────────────────────────────────────────────────────────
function formatDate(iso) {
  const d = new Date(iso)
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

// add nome do usuario
const userName = document.querySelector('.userName')

// Ao carregar a página, verifica se já tem nome salvo
const nomeSalvo = localStorage.getItem("nome");
if (nomeSalvo) {
  userName.innerHTML = `${nomeSalvo}`;
}

function addName() {


  
  const valor = prompt("Digite seu nome:");

  if(valor && valor.length > 20) {
    alert('Nome muito longo! Máximo de 20 caracteres');
    return;
  }

  if (!valor || valor.trim() === "") {
    alert("Por favor, digite seu nome!");
    return;
  }

  const soLetras = valor.replace(/[^a-zA-ZÀ-ÿ\s]/g, "").trim();

  if (soLetras === "") {
    alert("Digite apenas letras!");
    return;
  }

  localStorage.setItem("nome", soLetras); // salva no localStorage
  userName.innerHTML = `${soLetras}`;

}

function renderPosts() {
  const list  = document.getElementById('posts-list')
  const empty = document.getElementById('empty-state')

  document.getElementById('post-count').innerText = posts.length

  if (posts.length === 0) {
    list.innerHTML = ''
    empty.style.display = 'block'
    return
  }

  empty.style.display = 'none'

  list.innerHTML = [...posts].reverse().map((p, i) => `
    <article class="post-card" style="animation-delay:${i * 0.07}s">
      <div class="post-header">
        <span class="post-date">${formatDate(p.date)}</span>
        <span class="post-tag">${p.tag}</span>
        <button class="btn-delete" onclick="deletePost('${p.id}')" title="Excluir post">✕</button>
      </div>
      <h2 onclick="togglePost('${p.id}')">${p.title}</h2>
      <p class="post-excerpt">${p.excerpt}</p>
      ${p.content ? `
        <div class="post-full" id="full-${p.id}">${p.content.replace(/\n/g, '<br>')}${
          p.photos && p.photos.length ? `
          <div class="post-photos">
            ${p.photos.map((src, idx) => `
              <img src="${src}" class="post-photo" alt="Foto ${idx+1}" onclick="openLightbox('${p.id}', ${idx})" />
            `).join('')}
          </div>` : ''
        }</div>
        <button class="read-more" id="btn-${p.id}" onclick="togglePost('${p.id}')">
          <span class="arrow">›</span> Ler mais
        </button>
      ` : (p.photos && p.photos.length ? `
        <div class="post-full open" id="full-${p.id}">
          <div class="post-photos">
            ${p.photos.map((src, idx) => `
              <img src="${src}" class="post-photo" alt="Foto ${idx+1}" onclick="openLightbox('${p.id}', ${idx})" />
            `).join('')}
          </div>
        </div>
      ` : '')}
    </article>
  `).join('')

  animateProgress()
}

function deletePost(id) {
  if (!confirm('Tem certeza que deseja excluir este post?')) return
  posts = posts.filter(p => p.id !== id)
  savePosts()
  renderPosts()
}

function togglePost(id) {
  const full = document.getElementById('full-' + id)
  const btn  = document.getElementById('btn-' + id)
  if (!full) return
  const isOpen = full.classList.toggle('open')
  btn.classList.toggle('open', isOpen)
  btn.innerHTML = isOpen
    ? '<span class="arrow">›</span> Fechar'
    : '<span class="arrow">›</span> Ler mais'
}

// ── PROGRESSO ────────────────────────────────────────────────────────────────
function animateProgress() {
  const aulas = Math.min(Math.round(posts.length * 8),  100)
  const proj  = Math.min(Math.round(posts.length * 5),  100)
  const anot  = Math.min(Math.round(posts.length * 12), 100)

  setTimeout(() => {
    setBar('fill-aulas', 'prog-aulas', aulas)
    setBar('fill-proj',  'prog-proj',  proj)
    setBar('fill-anot',  'prog-anot',  anot)
  }, 300)
}

function setBar(fillId, labelId, value) {
  document.getElementById(fillId).style.width = value + '%'
  document.getElementById(labelId).innerText  = value + '%'
}

// ── MODAL ────────────────────────────────────────────────────────────────────
const overlay = document.getElementById('modal-overlay')

document.getElementById('fab').addEventListener('click', () => {
  overlay.classList.add('open')
  document.getElementById('input-title').focus()
})

document.getElementById('btn-cancel').addEventListener('click', closeModal)

overlay.addEventListener('click', (e) => {
  if (e.target === overlay) closeModal()
})

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal()
})

function closeModal() {
  overlay.classList.remove('open')
}

function clearModal() {
  document.getElementById('input-title').value   = ''
  document.getElementById('input-excerpt').value = ''
  document.getElementById('input-content').value = ''
  document.getElementById('input-tag').value     = 'Aula'
  pendingPhotos = []
  document.getElementById('photo-preview-grid').innerHTML = ''
  document.getElementById('photo-placeholder').style.display = 'flex'
  document.getElementById('input-photos').value = ''
}

// ── SALVAR POST ───────────────────────────────────────────────────────────────
document.getElementById('btn-save').addEventListener('click', () => {
  const title   = document.getElementById('input-title').value.trim()
  const excerpt = document.getElementById('input-excerpt').value.trim()
  const content = document.getElementById('input-content').value.trim()
  const tag     = document.getElementById('input-tag').value

  if (!title) {
    document.getElementById('input-title').focus()
    return
  }

  if (!excerpt) {
    document.getElementById('input-excerpt').focus()
    return
  }

  const post = {
    id:      Date.now().toString(),
    date:    new Date().toISOString(),
    title,
    excerpt,
    content,
    tag,
    photos: [...pendingPhotos],
  }

  posts.push(post)
  savePosts()
  renderPosts()
  closeModal()
  clearModal()
})

// ── INIT ──────────────────────────────────────────────────────────────────────
renderPosts()

// ── FOTOS ─────────────────────────────────────────────────────────────────────
const photoInput = document.getElementById('input-photos')

// Drag & drop na área de upload
const uploadArea = document.getElementById('photo-upload-area')
uploadArea.addEventListener('dragover', (e) => { e.preventDefault(); uploadArea.classList.add('drag-over') })
uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('drag-over'))
uploadArea.addEventListener('drop', (e) => {
  e.preventDefault()
  uploadArea.classList.remove('drag-over')
  handleFiles([...e.dataTransfer.files].filter(f => f.type.startsWith('image/')))
})

photoInput.addEventListener('change', () => {
  handleFiles([...photoInput.files])
})

function handleFiles(files) {
  files.forEach(file => {
    const reader = new FileReader()
    reader.onload = (e) => {
      pendingPhotos.push(e.target.result)
      renderPhotoPreview()
    }
    reader.readAsDataURL(file)
  })
}

function renderPhotoPreview() {
  const grid = document.getElementById('photo-preview-grid')
  const placeholder = document.getElementById('photo-placeholder')
  placeholder.style.display = pendingPhotos.length ? 'none' : 'flex'
  grid.innerHTML = pendingPhotos.map((src, i) => `
    <div class="preview-thumb">
      <img src="${src}" alt="Preview ${i+1}" />
      <button class="thumb-remove" onclick="removePreviewPhoto(${i})" title="Remover">✕</button>
    </div>
  `).join('') + (pendingPhotos.length ? `
    <div class="preview-thumb preview-add" onclick="document.getElementById('input-photos').click()" title="Adicionar mais fotos">
      <span>+</span>
    </div>
  ` : '')
}

function removePreviewPhoto(idx) {
  pendingPhotos.splice(idx, 1)
  renderPhotoPreview()
  if (!pendingPhotos.length) document.getElementById('photo-placeholder').style.display = 'flex'
}

// ── LIGHTBOX ──────────────────────────────────────────────────────────────────
let lightboxPostId = null
let lightboxIndex  = 0

const lightbox = document.createElement('div')
lightbox.id = 'lightbox'
lightbox.innerHTML = `
  <div class="lb-backdrop"></div>
  <button class="lb-close" title="Fechar">✕</button>
  <button class="lb-prev" title="Anterior">‹</button>
  <div class="lb-img-wrap"><img id="lb-img" src="" alt="" /></div>
  <button class="lb-next" title="Próxima">›</button>
  <div class="lb-counter" id="lb-counter"></div>
`
document.body.appendChild(lightbox)

function openLightbox(postId, idx) {
  lightboxPostId = postId
  lightboxIndex  = idx
  showLightboxImage()
  lightbox.classList.add('open')
  document.body.style.overflow = 'hidden'
}

function showLightboxImage() {
  const post = posts.find(p => p.id === lightboxPostId)
  if (!post || !post.photos) return
  document.getElementById('lb-img').src = post.photos[lightboxIndex]
  document.getElementById('lb-counter').innerText = `${lightboxIndex + 1} / ${post.photos.length}`
  lightbox.querySelector('.lb-prev').style.display = post.photos.length > 1 ? 'flex' : 'none'
  lightbox.querySelector('.lb-next').style.display = post.photos.length > 1 ? 'flex' : 'none'
}

function closeLightbox() {
  lightbox.classList.remove('open')
  document.body.style.overflow = ''
}

lightbox.querySelector('.lb-close').addEventListener('click', closeLightbox)
lightbox.querySelector('.lb-backdrop').addEventListener('click', closeLightbox)
lightbox.querySelector('.lb-prev').addEventListener('click', () => {
  const post = posts.find(p => p.id === lightboxPostId)
  lightboxIndex = (lightboxIndex - 1 + post.photos.length) % post.photos.length
  showLightboxImage()
})
lightbox.querySelector('.lb-next').addEventListener('click', () => {
  const post = posts.find(p => p.id === lightboxPostId)
  lightboxIndex = (lightboxIndex + 1) % post.photos.length
  showLightboxImage()
})
document.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('open')) return
  if (e.key === 'Escape') closeLightbox()
  if (e.key === 'ArrowLeft') lightbox.querySelector('.lb-prev').click()
  if (e.key === 'ArrowRight') lightbox.querySelector('.lb-next').click()
})