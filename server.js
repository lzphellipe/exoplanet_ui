// server.js (Servidor Node.js para o Frontend)
const express = require('express');
const path = require('path');
const app = express();
// Porta 3000 para forçar o CORS com o backend 5000
const PORT = 3000; 

// ... (Restante do código de segurança e roteamento)

// Serve os arquivos estáticos (index.html, script.js, style.css)
app.use(express.static(path.join(__dirname, '')));

// Inicia o servidor
app.listen(PORT, () => {
    console.log(`Frontend estático rodando em: http://localhost:${PORT}`);
    console.log(`Backend API esperado em: http://localhost:5000`);
});