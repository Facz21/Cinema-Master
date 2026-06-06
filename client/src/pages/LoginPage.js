import { authService } from '../authService';
import { showNotification } from '../components/UI';

export function renderLogin(container) {
  container.innerHTML = `
    <div class="min-h-screen flex items-center justify-center bg-gray-950 p-4">
      <div class="bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-2xl w-full max-w-md border border-gray-200 dark:border-gray-800">
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-2 text-center uppercase tracking-tighter">Cinema <span class="text-red-600">Master</span></h1>
        <p class="text-gray-500 text-center mb-8 text-sm italic">Accede a tu cuenta para reservar entradas</p>
        
        <form id="login-form" class="space-y-5">
          <div>
            <label class="block text-gray-500 dark:text-gray-400 mb-2 text-sm font-bold uppercase tracking-widest">Usuario</label>
            <input type="text" id="username" placeholder="ej. admin" class="w-full bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl p-4 border border-gray-200 dark:border-gray-700 focus:border-red-600 outline-none transition-all" required>
          </div>
          <div>
            <label class="block text-gray-500 dark:text-gray-400 mb-2 text-sm font-bold uppercase tracking-widest">Contraseña</label>
            <input type="password" id="password" placeholder="••••••••" class="w-full bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl p-4 border border-gray-200 dark:border-gray-700 focus:border-red-600 outline-none transition-all" required>
          </div>
          <button type="submit" class="w-full bg-red-600 text-white font-bold py-4 rounded-xl hover:bg-red-700 transition-all transform active:scale-95 shadow-lg shadow-red-600/20">
            INICIAR SESIÓN
          </button>
        </form>
        
        <div class="mt-8 pt-6 border-t border-gray-200 dark:border-gray-800 text-gray-500 text-xs text-center space-y-2">
          <p class="font-bold text-gray-500 dark:text-gray-400 uppercase tracking-tighter">Usuarios de Prueba:</p>
          <p>Admin: <span class="text-gray-900 dark:text-white">admin</span> / <span class="text-gray-900 dark:text-white">password123</span></p>
          <p>Usuario: <span class="text-gray-900 dark:text-white">jdoe</span> / <span class="text-gray-900 dark:text-white">password123</span></p>
        </div>
      </div>
    </div>
  `;

  const form = document.getElementById('login-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = e.target.username.value;
    const password = e.target.password.value;

    try {
      await authService.login(username, password);
      showNotification('¡Bienvenido de nuevo!', 'success');
      window.location.hash = '#/';
      window.location.reload(); // Reload the page to update the header layout immediately
    } catch (error) {
      showNotification('Usuario o contraseña incorrectos', 'error');
    }
  });
}
