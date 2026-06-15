const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'barahona0443', // Contraseña correcta aplicada
    database: 'api_mundial_2026',
    port: 3306,
    waitForConnections: true,
    connectionLimit: 10
});

// Verificación de conexión
pool.getConnection()
    .then(conn => {
        console.log('✅ CONEXIÓN ESTABLECIDA CON ÉXITO');
        conn.release();
    })
    .catch(err => {
        console.error('❌ ERROR AL CONECTAR:', err.message);
    });

module.exports = pool;