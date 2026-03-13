    const imagenes = [
      "pastel1.jpeg",
      "pastel2.jpeg",
      "pastel3.jpeg",
      "pastel4.jpeg",
      "pastel5.jpeg"
    ];

    let i = 0;
      const actual = document.getElementById("actual");
       const back = document.getElementById("back");

    function mostrar() {
      if(i+1==5)i=0;
      back.src = imagenes[i+1];
      actual.classList.remove("visible");
       setTimeout(() => {
      actual.src = imagenes[i];
       actual.classList.add("visible");
       i = i + 1;
    },10000);
            
     }

  mostrar();
  setInterval(mostrar, 15000);

  // Hola, soy un pan
  // El aniño es mio