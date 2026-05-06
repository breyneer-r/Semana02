const http = require('http');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const server = http.createServer((req, res) => {
    // 1. Limpiar la URL: Quitamos el "?" y todo lo que venga después
    const urlLimpia = req.url.split('?')[0];

    // Evitar solicitud de favicon.ico
    if (urlLimpia === '/favicon.ico') {
        res.writeHead(204);
        res.end();
        return;
    }

    // 2. Obtener ruta: Si es "/" pedimos index.html, si no, usamos la urlLimpia
    const fileRequest = urlLimpia === '/' ? 'index.html' : urlLimpia;
    const filePath = path.join(__dirname, 'public', fileRequest);

    console.log('Ruta del archivo solicitado:', filePath);

    // Verifica si filePath es un directorio
    try {
        if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
            res.writeHead(500, { 'Content-Type': 'text/html' });
            res.end('Error: Se intento leer un directorio');
            return;
        }
    } catch (e) {
        // Error silencioso para pasar al fs.readFile
    }

    // Lee el archivo solicitado
    fs.readFile(filePath, (err, content) => {
        if (err) {
            console.error('Error al leer el archivo:', err.code);
            if (err.code === 'ENOENT') {
                res.writeHead(404, { 'Content-Type': 'text/html' });
                res.end('<h1>404 - Archivo no encontrado</h1>');
            } else {
                res.writeHead(500, { 'Content-Type': 'text/html' });
                res.end('Error del servidor');
            }
        } else {
            const ext = path.extname(filePath);
            let contentType = 'text/html';

            switch (ext) {
                case '.js': contentType = 'text/javascript'; break;
                case '.css': contentType = 'text/css'; break;
                case '.json': contentType = 'application/json'; break;
                case '.png': contentType = 'image/png'; break;
                case '.jpg': contentType = 'image/jpeg'; break;
            }

            console.log('Sirviendo archivo:', path.basename(filePath));
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content);
        }
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Servidor en funcionamiento en el puerto ${PORT}`);
});