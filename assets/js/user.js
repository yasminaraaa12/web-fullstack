import { fetchPaginatedProducts } from './api_service.js';

if (!localStorage.getItem('access_token')) {
    window.location.href = 'login.html';
}

let page = 1;
const perPage = 6;
let search = '';

const gridEl = document.getElementById('user-grid');
const infoEl = document.getElementById('user-page-info');
const btnPrev = document.getElementById('btn-user-prev');
const btnNext = document.getElementById('btn-user-next');

async function loadUserCatalog() {
    try {
        const envelope = await fetchPaginatedProducts(page, perPage, search);
        const items = envelope.data || [];
        const meta = envelope.pagination;
        gridEl.innerHTML = '';

        if (items.length === 0) {
            gridEl.innerHTML = '<p>Produk tidak ditemukan.</p>';
        } else {
            items.forEach((item) => {
                gridEl.innerHTML += `
                    <div class="card">
                        <span class="badge">${item.nama_kategori || 'Umum'}</span>
                        <h3 style="margin:10px 0 4px;">${item.nama_produk}</h3>
                        <div class="price">Rp ${Number(item.harga).toLocaleString('id-ID')} / ${item.satuan || 'Kg'}</div>
                        <small style="color:#64748b;">Stok tersedia: ${item.stok}</small>
                    </div>
                `;
            });
        }

        infoEl.textContent = `Halaman ${meta.current_page} dari ${meta.total_pages || 1} (Total: ${meta.total_items} produk)`;
        btnPrev.disabled = meta.current_page <= 1;
        btnNext.disabled = meta.current_page >= meta.total_pages;
    } catch (err) {
        if (err.message.includes('Token') || err.message.includes('kedaluwarsa')) {
            localStorage.clear();
            window.location.href = 'login.html';
        }
        gridEl.innerHTML = `<p style="color:red;">Gagal memuat data: ${err.message}</p>`;
    }
}

document.getElementById('btn-user-search').addEventListener('click', () => { search = document.getElementById('user-search').value; page = 1; loadUserCatalog(); });
document.getElementById('btn-user-reset').addEventListener('click', () => { document.getElementById('user-search').value = ''; search = ''; page = 1; loadUserCatalog(); });
btnPrev.addEventListener('click', () => { if (page > 1) { page--; loadUserCatalog(); } });
btnNext.addEventListener('click', () => { page++; loadUserCatalog(); });
document.getElementById('btn-user-logout').addEventListener('click', () => { localStorage.clear(); window.location.href = 'login.html'; });

loadUserCatalog();
