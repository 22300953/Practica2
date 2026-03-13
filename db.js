//db.js
import mysql from "mysql2";

const connectionConfig = {
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "backedbliss_user",
    password: process.env.DB_PASSWORD || "backedbliss_pass",
    database: process.env.DB_NAME || "backedbliss",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

const connection = mysql.createPool({
    ...connectionConfig
});

connection.getConnection((err, poolConnection) => {
    if (err) {
        console.error("Error al conectar", err);
    } else {
        console.log(
            `Conexión exitosa a MySQL en ${connectionConfig.host}:${connectionConfig.port}/${connectionConfig.database}`
        );
        poolConnection.release();
    }
});

export default connection;