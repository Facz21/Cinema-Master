import { authService } from '../authService';

// Function to update the navigation menu based on user role
export function renderHeader() {
  const user = authService.getCurrentUser();
  const header = document.querySelector('header');

  if (!header) return;

  header.innerHTML = `
    <nav class="bg-white dark:bg-gray-900 text-gray-900 dark:text-white p-4 flex justify-between items-center shadow-lg">
      <div class="flex items-center gap-4">
        <h1 class="text-xl font-bold text-red-600">CINEMA MASTER</h1>
        <div class="flex gap-4 ml-6">
          ${user ? `
            ${user.role === 'admin' ? `
              <a href="#/" class="hover:text-red-400">Inicio</a>
              <a href="#/admin" class="hover:text-red-400">Funciones</a>
              <a href="#/catalog" class="hover:text-red-400">Películas</a>
              <a href="#/rooms" class="hover:text-red-400">Salas</a>
            ` : `
              <a href="#/" class="hover:text-red-400">Inicio</a>
              <a href="#/my-reservations" class="hover:text-red-400">Mis Reservas</a>
            `}
          ` : ''}
        </div>
      </div>
      <div class="flex items-center gap-4">
        <button id="theme-toggle" class="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" title="Alternar tema">
          <svg class="w-5 h-5 hidden dark:block text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
          <svg class="w-5 h-5 block dark:hidden text-gray-900" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
        </button>
        ${user ? `
          <span class="mr-4 text-gray-500 dark:text-gray-400">${user.fullName} (${user.role})</span>
          <button id="logout-btn" class="bg-red-600 px-4 py-1 rounded hover:bg-red-700">Logout</button>
        ` : `
          <a href="#/login" class="bg-blue-600 px-4 py-1 rounded hover:bg-blue-700">Login</a>
        `}
      </div>
    </nav>
  `;

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      authService.logout();
      window.location.reload();
    });
  }

  // Theme Toggle logic
  const themeToggleParam = document.getElementById('theme-toggle');
  if (themeToggleParam) {
    themeToggleParam.addEventListener('click', () => {
      document.documentElement.classList.toggle('dark');
      if (document.documentElement.classList.contains('dark')) {
        localStorage.setItem('theme', 'dark');
      } else {
        localStorage.setItem('theme', 'light');
      }
    });
  }
}

// Initial Theme Check
if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
  document.documentElement.classList.add('dark');
} else {
  document.documentElement.classList.remove('dark');
}

import Swal from 'sweetalert2';

// Toast Notification setup
const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  background: '#1f2937',
  color: '#f3f4f6',
  didOpen: (toast) => {
    toast.addEventListener('mouseenter', Swal.stopTimer)
    toast.addEventListener('mouseleave', Swal.resumeTimer)
  }
});

export function showNotification(title, type = 'success') {
  Toast.fire({
    icon: type,
    title: title
  });
}

// Custom Confirm Function
export async function showConfirm(title, text = "No podrás revertir esto", confirmText = "Sí, eliminar") {
  const result = await Swal.fire({
    title: title,
    text: text,
    icon: 'warning',
    showCancelButton: true,
    background: '#111827',
    color: '#ffffff',
    confirmButtonColor: '#dc2626',
    cancelButtonColor: '#374151',
    confirmButtonText: confirmText,
    cancelButtonText: 'Cancelar',
    customClass: {
      popup: 'border-2 border-gray-200 dark:border-gray-800 rounded-2xl',
      title: 'text-2xl font-bold',
      confirmButton: 'font-bold tracking-wider rounded-xl px-6 py-3',
      cancelButton: 'font-bold tracking-wider rounded-xl px-6 py-3'
    }
  });
  return result.isConfirmed;
}

// Custom Prompt Function
export async function showPrompt(title, text, inputType = 'number', inputPlaceholder = '') {
  const result = await Swal.fire({
    title: title,
    text: text,
    input: inputType,
    inputPlaceholder: inputPlaceholder,
    showCancelButton: true,
    background: '#111827',
    color: '#ffffff',
    confirmButtonColor: '#dc2626',
    cancelButtonColor: '#374151',
    confirmButtonText: 'Aceptar',
    cancelButtonText: 'Cancelar',
    inputAttributes: inputType === 'number' ? { min: 1, step: 1 } : {},
    customClass: {
      popup: 'border-2 border-gray-200 dark:border-gray-800 rounded-2xl',
      title: 'text-2xl font-bold text-red-500',
      input: 'bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white border-2 border-gray-200 dark:border-gray-700 outline-none rounded-xl p-3 focus:border-red-600 transition-all text-center text-xl font-bold mx-auto w-1/2',
      confirmButton: 'font-bold tracking-wider rounded-xl px-6 py-3',
      cancelButton: 'font-bold tracking-wider rounded-xl px-6 py-3'
    }
  });
  return result.isConfirmed ? result.value : null;
}
