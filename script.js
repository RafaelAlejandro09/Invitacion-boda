/* =========================================================
   INVITACIÓN DE BODA — lógica interactiva
   Busca los bloques "CONFIGURA AQUÍ" para personalizar
   la fecha, el correo de destino y la nube de fotos.
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ============ 1. CUENTA REGRESIVA ============ */
  // CONFIGURA AQUÍ: fecha y hora exacta de la boda
  const FECHA_BODA = new Date('2026-11-15T19:00:00');

  const elDias = document.getElementById('dias');
  const elHoras = document.getElementById('horas');
  const elMinutos = document.getElementById('minutos');
  const elSegundos = document.getElementById('segundos');

  function actualizarCuentaRegresiva(){
    const ahora = new Date();
    let diferencia = FECHA_BODA - ahora;
    if (diferencia < 0) diferencia = 0;

    const dias = Math.floor(diferencia / (1000*60*60*24));
    const horas = Math.floor((diferencia / (1000*60*60)) % 24);
    const minutos = Math.floor((diferencia / (1000*60)) % 60);
    const segundos = Math.floor((diferencia / 1000) % 60);

    elDias.textContent = String(dias).padStart(2,'0');
    elHoras.textContent = String(horas).padStart(2,'0');
    elMinutos.textContent = String(minutos).padStart(2,'0');
    elSegundos.textContent = String(segundos).padStart(2,'0');
  }
  actualizarCuentaRegresiva();
  setInterval(actualizarCuentaRegresiva, 1000);


  /* ============ 2. VID GUÍA + NAVEGACIÓN POR HOJAS ============ */
  const tallo = document.getElementById('tallo-progreso');
  const largoTotal = tallo.getTotalLength();
  tallo.style.strokeDasharray = largoTotal;
  tallo.style.strokeDashoffset = largoTotal;

  const secciones = Array.from(document.querySelectorAll('.panel'));
  const hojas = Array.from(document.querySelectorAll('.hoja'));

  function alScroll(){
    const alturaTotal = document.body.scrollHeight - window.innerHeight;
    const progreso = alturaTotal > 0 ? window.scrollY / alturaTotal : 0;
    tallo.style.strokeDashoffset = String(largoTotal * (1 - progreso));
  }
  window.addEventListener('scroll', alScroll, { passive:true });
  alScroll();

  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach(entrada => {
      if (entrada.isIntersecting){
        const id = entrada.target.id;
        hojas.forEach(h => h.classList.toggle('activa', h.dataset.seccion === id));
      }
    });
  }, { threshold:0.5 });
  secciones.forEach(s => observador.observe(s));


  /* ============ 3. FORMULARIO DE CONFIRMACIÓN (RSVP) ============ */
  // CONFIGURA AQUÍ (opcional): para que las respuestas lleguen a tu correo
  // sin necesidad de un servidor propio, crea una cuenta gratuita en
  // https://www.emailjs.com y reemplaza estos tres valores:
  const EMAILJS_SERVICE_ID = 'TU_SERVICE_ID';
  const EMAILJS_TEMPLATE_ID = 'TU_TEMPLATE_ID';
  const EMAILJS_PUBLIC_KEY = 'TU_PUBLIC_KEY';
  const EMAILJS_ACTIVO = false; // cambia a true cuando hayas configurado tu cuenta

  const formRSVP = document.getElementById('form-rsvp');
  const radiosAsistencia = document.querySelectorAll('input[name="asistencia"]');
  const campoAcompanantes = document.getElementById('campo-acompanantes');
  const campoRestriccion = document.getElementById('campo-restriccion');
  const notaEnvio = document.getElementById('nota-envio');
  const agradecimientoRSVP = document.getElementById('agradecimiento-rsvp');
  const nombreConfirmado = document.getElementById('nombre-confirmado');

  radiosAsistencia.forEach(radio => {
    radio.addEventListener('change', () => {
      const asiste = radio.value === 'si' && radio.checked;
      campoAcompanantes.classList.toggle('visible', asiste);
      campoRestriccion.classList.toggle('visible', asiste);
    });
  });

  function guardarRSVPLocal(datos){
    const listaPrevia = JSON.parse(localStorage.getItem('rsvp_boda') || '[]');
    listaPrevia.push({ ...datos, fecha_envio:new Date().toISOString() });
    localStorage.setItem('rsvp_boda', JSON.stringify(listaPrevia));
  }

  formRSVP.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const datosFormulario = new FormData(formRSVP);
    const datos = Object.fromEntries(datosFormulario.entries());

    // Siempre guardamos una copia local del lado de este dispositivo.
    guardarRSVPLocal(datos);

    // Si EmailJS está configurado, además reenviamos la confirmación
    // por correo a los novios en tiempo real.
    if (EMAILJS_ACTIVO && window.emailjs){
      notaEnvio.textContent = 'Enviando...';
      try{
        await window.emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, datos, EMAILJS_PUBLIC_KEY);
        notaEnvio.textContent = '';
      }catch(error){
        console.error('Error enviando RSVP por correo:', error);
        notaEnvio.textContent = 'Se guardó tu respuesta, pero hubo un problema al enviarla por correo.';
      }
    }

    nombreConfirmado.textContent = datos.nombre || 'invitado';
    formRSVP.classList.add('oculto');
    agradecimientoRSVP.classList.remove('oculto');
  });


  /* ============ 4. SUBIDA DE FOTOS A LA NUBE ============ */
  // CONFIGURA AQUÍ: crea una cuenta gratuita en https://cloudinary.com,
  // crea un "Upload preset" en modo "Unsigned" y pon aquí tus datos.
  // Esto permite subir fotos directo desde el navegador, sin backend
  // ni exponer ninguna clave secreta.
  const CLOUDINARY_CLOUD_NAME = 'r0whyba4';
  const CLOUDINARY_UPLOAD_PRESET = 'boda-Rubi-y-Rafael';
  const CLOUDINARY_ACTIVO = true; // cambia a true cuando hayas configurado tu cuenta

  const inputFoto = document.getElementById('input-foto');
  const zonaCarga = document.getElementById('zona-carga');
  const estadoSubida = document.getElementById('estado-subida');
  const mosaicoFotos = document.getElementById('mosaico-fotos');

  ['dragover','dragenter'].forEach(evt =>
    zonaCarga.addEventListener(evt, (e) => { e.preventDefault(); zonaCarga.classList.add('arrastrando'); })
  );
  ['dragleave','drop'].forEach(evt =>
    zonaCarga.addEventListener(evt, (e) => { e.preventDefault(); zonaCarga.classList.remove('arrastrando'); })
  );
  zonaCarga.addEventListener('drop', (e) => {
    const archivos = e.dataTransfer.files;
    if (archivos && archivos.length) procesarFotos(archivos);
  });
  inputFoto.addEventListener('change', () => {
    if (inputFoto.files.length) procesarFotos(inputFoto.files);
  });

  function procesarFotos(listaArchivos){
    Array.from(listaArchivos).forEach(archivo => {
      if (!archivo.type.startsWith('image/')) return;
      mostrarMiniaturaLocal(archivo);
      if (CLOUDINARY_ACTIVO){
        subirACloudinary(archivo);
      }
    });

    if (!CLOUDINARY_ACTIVO){
      estadoSubida.textContent = 'Vista previa lista. Configura Cloudinary en script.js para subir de verdad a la nube.';
    }
  }

  function mostrarMiniaturaLocal(archivo){
    const lector = new FileReader();
    lector.onload = () => {
      const contenedor = document.createElement('div');
      contenedor.className = 'miniatura';
      contenedor.innerHTML = `<img src="${lector.result}" alt="Foto subida por invitado">
                               <div class="barra-progreso"></div>`;
      mosaicoFotos.prepend(contenedor);
    };
    lector.readAsDataURL(archivo);
  }

  async function subirACloudinary(archivo){
    estadoSubida.textContent = 'Subiendo fotos a nuestro álbum en la nube...';
    const datos = new FormData();
    datos.append('file', archivo);
    datos.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    datos.append('folder', 'boda-Rubi-y-Rafael');

    try{
      const respuesta = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method:'POST', body:datos }
      );
      if (!respuesta.ok) throw new Error('Fallo la subida');
      estadoSubida.textContent = '¡Foto guardada en el álbum! Gracias por compartirla';
    }catch(error){
      console.error('Error subiendo a Cloudinary:', error);
      estadoSubida.textContent = 'No se pudo subir esta foto a la nube. Se quedó solo en tu vista previa.';
    }
  }


  /* ============ 5. COPIAR CLABE ============ */
  const botonCopiarClabe = document.getElementById('boton-copiar-clabe');
  botonCopiarClabe.addEventListener('click', async () => {
    const clabe = '0000 0000 0000 0000 00';
    try{
      await navigator.clipboard.writeText(clabe.replace(/\s/g,''));
      const textoOriginal = botonCopiarClabe.textContent;
      botonCopiarClabe.textContent = '¡Copiado!';
      setTimeout(() => { botonCopiarClabe.textContent = textoOriginal; }, 1800);
    }catch(error){
      console.error('No se pudo copiar la CLABE:', error);
    }
  });

});
