// Crear cuenta
document.getElementById("btnCrear").addEventListener("click", async (e) => {
    e.preventDefault();
    const usuario = document.getElementById("user").value;
    const contraseña = document.getElementById("pass").value;
    console.log("Enviando:", usuario, contraseña);

    const res = await fetch("/crear", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usuario, contraseña })
    });

    const data = await res.json();
    alert(data.msg);
});

// Login
document.getElementById("btnLogin").addEventListener("click", async (e) => {
     e.preventDefault();
    const usuario = document.getElementById("user").value;
    const contraseña = document.getElementById("pass").value;

    const res = await fetch("/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usuario, contraseña })
    });

    const data = await res.json();

    if (data.ok) {
        window.location.href = "index.html";
    } else {
        alert(data.msg);
    }
});