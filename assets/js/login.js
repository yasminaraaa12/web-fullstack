import { loginUser, registerUser } from './api_service.js';

let isRegister = false;
const form = document.getElementById('auth-form');
const emailInput = document.getElementById('email');
const roleSelect = document.getElementById('role');
const titleEl = document.getElementById('form-title');
const btnSubmit = document.getElementById('btn-submit');
const toggleEl = document.getElementById('toggle-mode');
const msgEl = document.getElementById('auth-msg');

toggleEl.addEventListener('click', () => {
    isRegister = !isRegister;
    emailInput.style.display = isRegister ? 'block' : 'none';
    emailInput.required = isRegister;
    roleSelect.style.display = isRegister ? 'block' : 'none';
    titleEl.textContent = isRegister ? 'Daftar Akun Baru' : 'Login UMKM Pertanian';
    btnSubmit.textContent = isRegister ? 'Daftar' : 'Masuk';
    toggleEl.textContent = isRegister ? 'Sudah punya akun? Login' : 'Belum punya akun? Daftar di sini';
    msgEl.textContent = '';
});

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    try {
        if (isRegister) {
            await registerUser({
                username,
                email: emailInput.value.trim(),
                password,
                role: roleSelect.value
            });
            msgEl.style.color = '#15803d';
            msgEl.textContent = '✔ Registrasi berhasil! Silakan login.';
            toggleEl.click();
        } else {
            const res = await loginUser(username, password);
            localStorage.setItem('access_token', res.access_token);
            localStorage.setItem('user_role', res.user.role);
            window.location.href = res.user.role === 'admin' ? 'admin.html' : 'user.html';
        }
    } catch (err) {
        msgEl.style.color = '#dc2626';
        msgEl.textContent = `✖ ${err.message}`;
    }
});
