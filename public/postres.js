//Cerrar sesion
document.getElementById("btnCerrar").addEventListener("click", async (e) => {
    e.preventDefault();
    alert("Se ha cerrado sesion");
    window.location.href = "loginrepos.html";
});

document.addEventListener("DOMContentLoaded", async () => {
let carrito = [];
const totalContainer = document.querySelector(".carrito-total")
    const contenedor = document.getElementById("contenedor-postres");
    const template = document.getElementById("card-template");

    //TRAER POSTRES DEL BACKEND
    const res = await fetch("/api/postres");
    const postres = await res.json();

    // Filtrado de postres
    function mostrarPostres(lista) {
    contenedor.innerHTML = ""; 

    lista.forEach(postre => {
        const card = template.content.cloneNode(true);

        // Imagen y nombre
        card.querySelector(".card-img-left").src = postre.imagen;
        card.querySelector(".card-img-left").alt = postre.nombre;
        card.querySelector(".card-title").textContent = postre.nombre;

        // Info de porciones y precio
        card.querySelector(".info").innerHTML = `
            ${postre.porciones} porciones <br>
            $${postre.precio}
        `;

        // Sucursales
        const select = card.querySelector(".sucursales-select");
        select.innerHTML = `<option>⚲ Sucursales</option>`; 
        postre.sucursales.forEach(s => {
            const opt = document.createElement("option");
            opt.value = s.id_suc;
            opt.textContent = s.nombre;
            select.appendChild(opt);
        });

        // Botón agregar al carrito
        const botonAgregar = card.querySelector(".btn-outline-brown");
        botonAgregar.addEventListener("click", () => {
            const sucursalNombre = select.options[select.selectedIndex].text;
            const sucursalId = select.value;

            if (sucursalId === "⚲ Sucursales") {
                alert("Selecciona una sucursal");
                return;
            }

            const existe = carrito.find(p => p.id === postre.id && p.sucursal === sucursalNombre);

            if (existe) {
                existe.cantidad++;
            } else {
                carrito.push({
                    id: postre.id,
                    nombre: postre.nombre,
                    precio: postre.precio,
                    porciones: postre.porciones,
                    img: postre.imagen,
                    sucursal: sucursalNombre,
                    cantidad: 1
                });
            }

            renderCarrito();
        });

        // Agregar la card al contenedor
        contenedor.appendChild(card);
    });
}

    //mostrar TODOS
    mostrarPostres(postres);

    //FILTROS BOTÓN
document.getElementById("btn-pasteles").addEventListener("click", (e) => {
    e.preventDefault(); 
    mostrarPostres(postres.filter(p => p.tipo === "Pastel"));
});

document.getElementById("btn-gelatinas").addEventListener("click", (e) => {
    e.preventDefault();
    mostrarPostres(postres.filter(p => p.tipo === "Gelatinas"));
});

document.getElementById("btn-pays").addEventListener("click", (e) => {
    e.preventDefault();
    mostrarPostres(postres.filter(p => p.tipo === "Tarta"));
});

document.getElementById("btn-galletas").addEventListener("click", (e) => {
    e.preventDefault();
    mostrarPostres(postres.filter(p => p.tipo === "Galletas"));
});

document.getElementById("btn-otros").addEventListener("click", (e) => {
    e.preventDefault();
    mostrarPostres(postres.filter(p => p.tipo === "Otro"));
});

document.querySelector('.btn-pedido').addEventListener('click', function() {
    const nombre = document.querySelector('.carrito-form input[type="text"]').value;
    const telefono = document.querySelectorAll('.carrito-form input[type="text"]')[1].value;
    const nota = document.querySelector('.carrito-form textarea').value;
    const tipo_entrega = document.querySelector('.carrito-form select').value;
    const domicilio = document.querySelectorAll('.carrito-form input[type="text"]')[2].value;
    const tipo_pago = document.querySelectorAll('.carrito-form select')[1].value;

    const datosPedido = {
        nombre,
        telefono,
        nota,
        tipo_entrega,
        domicilio,
        tipo_pago
    };

    if (carrito.length === 0) {
        alert('Agrega al menos un producto al carrito antes de hacer el pedido');
        return;
    }

    fetch('/pedido', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        datosPedido,
        carrito
    })
})
.then(response => response.json())
.then(data => {
    alert(data.msg + (data.archivoRecibo ? `\nRecibo XML: ${data.archivoRecibo}` : ''));
})
.catch(error => console.error('Error:', error));
});

function renderCarrito() {
    // Limpiar productos existentes
    document.querySelectorAll(".producto").forEach(p => p.remove());

    carrito.forEach(item => {
        const div = document.createElement("div");
        div.classList.add("producto");

        div.innerHTML = `
            <img src="${item.img}">
            <div class="producto-info">
                <div class="producto-titulo">${item.nombre}</div>
                <div class="producto-detalle">
                    ${item.porciones}<br>
                    $${item.precio}<br>
                    ${item.sucursal}
                </div>
            </div>
            <div class="producto-acciones">
                <i class="fas fa-trash" data-id="${item.id}" data-suc="${item.sucursal}"></i><br>
                <span>${item.cantidad}</span>
                <i class="fas fa-plus" data-id="${item.id}" data-suc="${item.sucursal}"></i>
            </div>
        `;

        totalContainer.before(div);
    });

    activarBotones();
    calcularTotal();
}

//Botones
function activarBotones() {
    document.querySelectorAll(".fa-trash").forEach(btn => {
        btn.onclick = () => {
            const id = btn.dataset.id;
            const suc = btn.dataset.suc;
            carrito = carrito.filter(p => !(String(p.id) === String(id) && p.sucursal === suc));
            renderCarrito();
        };
    });
}

function calcularTotal() {
    const total = carrito.reduce((acc, p) => acc + p.precio * p.cantidad, 0);
    totalContainer.innerHTML = `TOTAL $${total} <br>`;
}


});