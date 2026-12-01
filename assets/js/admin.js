import {
    fetchPaginatedProducts,
    createProductTransaction,
    updateProductById,
    deleteProductById
} from './api_service.js';

if (!localStorage.getItem('access_token') || localStorage.getItem('user_role') !== 'admin') {
    window.location.href = 'login.html';
}

let currentPage = 1;
const perPage = 5;
let currentSearch = '';

const tbodyEl = document.getElementById('product-tbody');
const formEl = document.getElementById('transaction-form');
const feedbackEl = document.getElementById('feedback-msg');
const pageInfoEl = document.getElementById('pagination-info');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');

async function loadCatalog() {
    try {
        const envelope = await fetchPaginatedProducts(currentPage, perPage, currentSearch);
        const items = envelope.data || [];
        const meta = envelope.pagination;
        tbodyEl.innerHTML = '';

        if (items.length === 0) {
            tbodyEl.innerHTML = '<tr><td colspan="5">Tidak ada data produk ditemukan.</td></tr>';
        } else {
            items.forEach((item) => {
                tbodyEl.innerHTML += `
                    <tr>
                        <td>#${item.id}</td>
                        <td>${item.nama_produk}</td>
                        <td><span class="badge">${item.nama_kategori || 'Tanpa Kategori'}</span></td>
                        <td>Rp ${Number(item.harga).toLocaleString('id-ID')}</td>
                        <td>
                            <button class="btn-edit" data-id="${item.id}" data-nama="${item.nama_produk}" data-harga="${item.harga}" style="background:#d97706; color:#fff; padding:6px 10px; margin-right:4px;">Edit</button>
                            <button class="btn-del" data-id="${item.id}">Hapus</button>
                        </td>
                    </tr>
                `;
            });
        }

        pageInfoEl.textContent = `Halaman ${meta.current_page} dari ${meta.total_pages || 1} (Total: ${meta.total_items} item)`;
        btnPrev.disabled = meta.current_page <= 1;
        btnNext.disabled = meta.current_page >= meta.total_pages;
    } catch (err) {
        if (err.message.includes('Token') || err.message.includes('kedaluwarsa')) {
            localStorage.clear();
            window.location.href = 'login.html';
        }
        tbodyEl.innerHTML = `<tr><td colspan="5" style="color:red;">Gagal terhubung ke API: ${err.message}</td></tr>`;
    }
}

formEl.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
        nama_kategori: document.getElementById('category_name').value.trim(),
        nama_produk: document.getElementById('product_name').value.trim(),
        harga: Number(document.getElementById('price').value),
        stok: 10
    };

    try {
        const res = await createProductTransaction(payload);
        feedbackEl.style.color = '#15803d';
        feedbackEl.textContent = `✔ ${res.message}`;
        formEl.reset();
        currentPage = 1;
        loadCatalog();
    } catch (err) {
        feedbackEl.style.color = '#dc2626';
        feedbackEl.textContent = `✖ Error: ${err.message}`;
    }
});

// Event Delegation untuk Tombol Edit (PUT) & Hapus (DELETE)
tbodyEl.addEventListener('click', async (e) => {
    const id = e.target.getAttribute('data-id');

    if (e.target.classList.contains('btn-edit')) {
        const namaLama = e.target.getAttribute('data-nama');
        const hargaLama = e.target.getAttribute('data-harga');

        const namaBaru = prompt('Edit Nama Produk:', namaLama);
        if (namaBaru === null || namaBaru.trim() === '') return;

        const hargaBaru = prompt('Edit Harga Produk (Rp):', hargaLama);
        if (hargaBaru === null || isNaN(hargaBaru) || hargaBaru.trim() === '') return;

        try {
            const res = await updateProductById(id, {
                nama_produk: namaBaru.trim(),
                harga: Number(hargaBaru)
            });
            feedbackEl.style.color = '#15803d';
            feedbackEl.textContent = `✔ ${res.message} (ID #${id})`;
            loadCatalog();
        } catch (err) {
            alert(`Gagal update: ${err.message}`);
        }
    }

    if (e.target.classList.contains('btn-del')) {
        if (confirm(`Yakin ingin menghapus produk ID #${id}?`)) {
            try {
                await deleteProductById(id);
                loadCatalog();
            } catch (err) {
                alert(err.message);
            }
        }
    }
});

document.getElementById('btn-search').addEventListener('click', () => {
    currentSearch = document.getElementById('search-input').value;
    currentPage = 1;
    loadCatalog();
});

document.getElementById('btn-reset').addEventListener('click', () => {
    document.getElementById('search-input').value = '';
    currentSearch = '';
    currentPage = 1;
    loadCatalog();
});

btnPrev.addEventListener('click', () => { if (currentPage > 1) { currentPage--; loadCatalog(); } });
btnNext.addEventListener('click', () => { currentPage++; loadCatalog(); });
document.getElementById('btn-logout').addEventListener('click', () => { localStorage.clear(); window.location.href = 'login.html'; });

loadCatalog();
