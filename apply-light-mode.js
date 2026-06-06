const fs = require('fs');
const path = require('path');

const directory = path.join(__dirname, 'client', 'src');

function walk(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        let isDirectory = fs.statSync(dirPath).isDirectory();
        isDirectory ? walk(dirPath, callback) : callback(path.join(dir, f));
    });
}

walk(directory, (filePath) => {
    if (!filePath.endsWith('.js')) return;
    
    let content = fs.readFileSync(filePath, 'utf8');

    // Mapeos de reemplazo
    // Modificadores de fondo
    content = content.replace(/bg-gray-900/g, 'bg-white dark:bg-gray-900');
    content = content.replace(/bg-gray-800/g, 'bg-gray-50 dark:bg-gray-800');
    content = content.replace(/bg-gray-950\/50/g, 'bg-gray-100/50 dark:bg-gray-950/50');
    content = content.replace(/bg-black\/80/g, 'bg-gray-900/40 dark:bg-black/80');
    content = content.replace(/bg-black\/50/g, 'bg-white/70 dark:bg-black/50');

    // Modificadores de bordes
    content = content.replace(/border-gray-800/g, 'border-gray-200 dark:border-gray-800');
    content = content.replace(/border-gray-700/g, 'border-gray-200 dark:border-gray-700');

    // Modificadores de texto
    // text-white solo si no está precedido o seguido por bg-red-xxx, bg-blue-xxx, bg-green-xxx
    // Para no romper contraste en botones. 
    // Lo más seguro es reemplazar text-white que son títulos y textos sueltos.
    content = content.replace(/text-white/g, 'text-gray-900 dark:text-white');
    // Para arreglar los botones (ej bg-red-600 text-gray-900 dark:text-white -> debe forzarse a text-white):
    content = content.replace(/bg-red-(\d+)([^>]*?)text-gray-900 dark:text-white/g, 'bg-red-$1$2text-white');
    content = content.replace(/text-gray-900 dark:text-white(.*?)bg-red-/g, 'text-white$1bg-red-');

    content = content.replace(/bg-blue-(\d+)([^>]*?)text-gray-900 dark:text-white/g, 'bg-blue-$1$2text-white');

    content = content.replace(/text-gray-400/g, 'text-gray-500 dark:text-gray-400');
    content = content.replace(/text-gray-300/g, 'text-gray-600 dark:text-gray-300');
    
    // Gradiente en hover images
    content = content.replace(/from-gray-950/g, 'from-white dark:from-gray-950');

    // text-gray-500 lo dejamos (es buen contraste en claro y oscuro)
    // hover modifier (hover:bg-gray-800 -> hover:bg-gray-100 dark:hover:bg-gray-800)
    content = content.replace(/hover:bg-gray-800/g, 'hover:bg-gray-100 dark:hover:bg-gray-800');
    content = content.replace(/hover:bg-gray-700/g, 'hover:bg-gray-200 dark:hover:bg-gray-700');

    fs.writeFileSync(filePath, content, 'utf8');
});

console.log('Done refactoring classes for light mode!');
