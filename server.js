// server.js
import express from "express";
import cors from "cors";
import { promises as fs } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import connection from "./db.js";

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const recibosDir = path.join(__dirname, "recibos");

function escapeXml(value) {
        return String(value ?? "")
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/\"/g, "&quot;")
                .replace(/'/g, "&apos;");
}

function normalizarDatosPedido(body = {}) {
    const origen = body.datosPedido && typeof body.datosPedido === "object"
        ? body.datosPedido
        : body;

    return {
        nombre: origen.nombre ?? origen.nombreCliente ?? "",
        telefono: origen.telefono ?? "",
        nota: origen.nota ?? origen.notas ?? "",
        tipo_entrega: origen.tipo_entrega ?? origen.tipoEntrega ?? "",
        domicilio: origen.domicilio ?? origen.direccion ?? "",
        tipo_pago: origen.tipo_pago ?? origen.tipoPago ?? origen.metodoPago ?? ""
    };
}

function construirReciboXml({ pedidoId, datosPedido, carrito, fecha }) {
        const totalArticulos = carrito.reduce(
                (acumulado, item) => acumulado + Number(item.cantidad || 0),
                0
        );
        const totalCompra = carrito.reduce(
                (acumulado, item) => acumulado + Number(item.precio || 0) * Number(item.cantidad || 0),
                0
        );

        const itemsXml = carrito
                .map(
                        item => `    <item>
            <id>${escapeXml(item.id)}</id>
            <nombre>${escapeXml(item.nombre)}</nombre>
            <porciones>${escapeXml(item.porciones)}</porciones>
            <sucursal>${escapeXml(item.sucursal)}</sucursal>
            <cantidad>${escapeXml(item.cantidad)}</cantidad>
            <precioUnitario>${escapeXml(item.precio)}</precioUnitario>
            <subtotal>${escapeXml(Number(item.precio || 0) * Number(item.cantidad || 0))}</subtotal>
        </item>`
                )
                .join("\n");

        return `<?xml version="1.0" encoding="UTF-8"?>
<reciboCompra>
    <pedido>
        <id>${escapeXml(pedidoId)}</id>
        <fecha>${escapeXml(fecha)}</fecha>
        <cliente>
            <nombre>${escapeXml(datosPedido.nombre)}</nombre>
            <telefono>${escapeXml(datosPedido.telefono)}</telefono>
        </cliente>
        <entrega>
            <tipo>${escapeXml(datosPedido.tipo_entrega)}</tipo>
            <domicilio>${escapeXml(datosPedido.domicilio || "No aplica")}</domicilio>
        </entrega>
        <pago>
            <metodo>${escapeXml(datosPedido.tipo_pago)}</metodo>
        </pago>
        <nota>${escapeXml(datosPedido.nota || "Sin nota")}</nota>
    </pedido>
    <resumen>
        <totalArticulos>${escapeXml(totalArticulos)}</totalArticulos>
        <totalCompra>${escapeXml(totalCompra.toFixed(2))}</totalCompra>
    </resumen>
    <carrito>
${itemsXml}
    </carrito>
</reciboCompra>
`;
}

async function guardarReciboXml({ pedidoId, datosPedido, carrito }) {
        const fecha = new Date().toISOString();
        const nombreArchivo = `recibo-pedido-${pedidoId}-${Date.now()}.xml`;
        const rutaArchivo = path.join(recibosDir, nombreArchivo);
        const contenidoXml = construirReciboXml({
                pedidoId,
                datosPedido,
                carrito,
                fecha
        });

        await fs.mkdir(recibosDir, { recursive: true });
        await fs.writeFile(rutaArchivo, contenidoXml, "utf8");

        return nombreArchivo;
}

app.use(cors());
app.use(express.json());

app.get("/api/postres", (req, res) => {
    const sql = `
        SELECT 
            p.id, p.nombre, p.tipo, p.porciones, 
            p.precio, p.imagen,
            s.id_suc, s.nombre AS sucursal_nombre
        FROM postre p
        LEFT JOIN postresucursal pr ON p.id = pr.id
        LEFT JOIN sucursales s ON pr.id_suc = s.id_suc
        ORDER BY p.id;
    `;

    connection.query(sql, (err, results) => {
        if (err) throw err;

        const postres = {};

        results.forEach(r => {
            if (!postres[r.id]) {
                postres[r.id] = {
                    id: r.id,
                    nombre: r.nombre,
                    tipo: r.tipo,
                    porciones: r.porciones,
                    precio: r.precio,
                    imagen: r.imagen,
                    sucursales: []
                };
            }
            if (r.id_suc) {
                postres[r.id].sucursales.push({
                    id_suc: r.id_suc,
                    nombre: r.sucursal_nombre
                });
            }
        });

        res.json(Object.values(postres));
    });
});

// Crear pedido (INSERT)
app.post('/pedido', (req, res) => {
    const carrito = Array.isArray(req.body?.carrito) ? req.body.carrito : [];
    const datosPedido = normalizarDatosPedido(req.body);

    if (!Array.isArray(carrito) || carrito.length === 0) {
        return res.status(400).json({ ok: false, msg: 'El carrito esta vacio' });
    }

  const { nombre, telefono, nota, tipo_entrega, domicilio, tipo_pago } = datosPedido;

        if (!nombre || !telefono || !tipo_entrega || !tipo_pago) {
                return res.status(400).json({
                        ok: false,
                        msg: 'Faltan datos obligatorios del pedido'
                });
        }

  const sqlPedido = `
      INSERT INTO pedido (nombre, telefono, nota, tipo_entrega, domicilio, tipo_pago)
      VALUES (?, ?, ?, ?, ?, ?)
  `;

  connection.query(
    sqlPedido,
    [nombre, telefono, nota, tipo_entrega, domicilio, tipo_pago],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).send('Error al registrar el pedido');
      }

      const pedido_id = result.insertId;

      // Guardar carrito como JSON
      const sqlCarrito = `
          INSERT INTO carrito (pedido_id, items)
          VALUES (?, ?)
      `;

      connection.query(
        sqlCarrito,
        [pedido_id, JSON.stringify(carrito)],
                async (err2) => {
          if (err2) {
            console.error(err2);
                        return res.status(500).json({ ok: false, msg: "Error al guardar el carrito" });
          }

                    try {
                        const archivoRecibo = await guardarReciboXml({
                            pedidoId: pedido_id,
                            datosPedido,
                            carrito
                        });

                        res.json({
                            ok: true,
                            msg: "Pedido guardado correctamente",
                            pedidoId: pedido_id,
                            archivoRecibo
                        });
                    } catch (xmlError) {
                        console.error(xmlError);
                        res.status(500).json({
                            ok: false,
                            msg: "Pedido guardado, pero no se pudo generar el recibo XML"
                        });
                    }
        }
      );
    }
  );
});

// Crear cuenta (INSERT)
app.post('/crear', (req, res) => {
    const { usuario, contraseña } = req.body;

    connection.query(
        "INSERT INTO usuario (usuario, contrasenia) VALUES (?, ?)",
        [usuario, contraseña],
        (err) => {
            if (err) return res.json({ ok: false, msg: "El usuario ya existe" });
            res.json({ ok: true, msg: "Cuenta creada exitosamente" });
        }
    );
});

// Login (SELECT)
app.post('/login', (req, res) => {
    const { usuario, contraseña } = req.body;

    connection.query(
        "SELECT * FROM usuario WHERE usuario = ? AND contrasenia = ?",
        [usuario, contraseña],
        (err, results) => {
            if (err) return res.json({ ok: false });

            if (results.length > 0) {
                res.json({ ok: true });
            } else {
                res.json({ ok: false, msg: "Usuario o contraseña incorrectos" });
            }
        }
    );
});

app.use(express.static("public"));

const PORT = 3000;
app.listen(PORT, () =>
    console.log(`Servidor corriendo en http://localhost:${PORT}`)
);
