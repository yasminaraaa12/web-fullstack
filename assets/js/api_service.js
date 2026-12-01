const HOST = 'http://' + '127.0.0.1' + ':5000';
const AUTH_URL = HOST + '/api/v1/auth';
const API_BASE_URL = HOST + '/api/v1/advanced/products';



const getAuthHeaders = () => {
    const token = localStorage.getItem('access_token');
    return {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
    };
};

// 1. Auth JWT (Login & Register)
export const loginUser = async (username, password) => {
    const res = await fetch(`${AUTH_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Login gagal');
    return data;
};

export const registerUser = async (payload) => {
    const res = await fetch(`${AUTH_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.errors ? JSON.stringify(data.errors) : data.message);
    return data;
};

// 2. GET: Ambil Produk Paginasi & Search
export const fetchPaginatedProducts = async (page = 1, perPage = 5, search = '') => {
    const params = new URLSearchParams({ page, per_page: perPage, search: search.trim() });
    const res = await fetch(`${API_BASE_URL}?${params.toString()}`, {
        method: 'GET',
        headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || `HTTP Error ${res.status}`);
    return data;
};

// 3. POST: Transaksi Multi-Tabel
export const createProductTransaction = async (payload) => {
    const res = await fetch(`${API_BASE_URL}/transaction-demo`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.errors ? JSON.stringify(data.errors) : data.message);
    return data;
};

// 4. PUT: Update Nama & Harga Produk
export const updateProductById = async (id, payload) => {
    const res = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.errors ? JSON.stringify(data.errors) : data.message);
    return data;
};

// 5. DELETE: Hapus Produk
export const deleteProductById = async (id) => {
    const res = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || `Gagal hapus (${res.status})`);
    return data;
};
