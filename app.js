// Datos de ejemplo
const zonas = [
  { nombre: "Comas - La Libertad", corte: true, fin: "20:00", calles: "Av. Túpac Amaru y calles aledañas",
    puntos: [ { lugar: "Parque La Libertad", abre: 8, cierra: 18 }, { lugar: "Local comunal, Jr. Los Pinos", abre: 6, cierra: 12 } ] },
  { nombre: "San Juan de Lurigancho - Zárate", corte: true, fin: "23:00", calles: "Av. Gran Chimú, cuadras 1 a 8",
    puntos: [ { lugar: "Losa deportiva Zárate", abre: 10, cierra: 22 } ] },
  { nombre: "Ate - Vitarte", corte: false, calles: "Sin calles afectadas", puntos: [] }
];

const $ = id => document.getElementById(id);
const hoy = new Date();
const actualizado = hoy.toLocaleString("es-PE", { dateStyle: "short", timeStyle: "short" });

zonas.forEach((z, i) => $("selZona").add(new Option(z.nombre, i)));

function guardada() {
  try { return localStorage.getItem("zona"); } catch { return null; }
}

function mostrar(i) {
  const z = zonas[i];
  const texto = z.corte
    ? `Corte en ${z.nombre}. Reposición estimada: ${z.fin}. Actualizado: ${actualizado} (dato de ejemplo).`
    : `Sin corte en ${z.nombre}. Actualizado: ${actualizado} (dato de ejemplo).`;

  $("estado").innerHTML = `
    <div class="panel ${z.corte ? "corte" : ""}">
      <h2>${z.corte ? "Hay corte en tu zona" : "Tu zona tiene servicio"}</h2>
      ${z.corte ? `<p>Vuelve aproximadamente a las</p><p class="hora">${z.fin}</p>` : ""}
      <p>${z.calles}</p>
      <p>Aviso vigente. Actualizado: ${actualizado}</p>
      ${z.corte ? '<a class="boton" href="#puntos">Ver puntos de agua</a>' : ""}
      <button id="compartir">Compartir con mi familia</button>
    </div>`;

  $("compartir").onclick = async () => {
    try {
      if (navigator.share) await navigator.share({ text: texto });
      else {
        await navigator.clipboard.writeText(texto);
        $("compartir").textContent = "Aviso copiado";
      }
    } catch (e) {
      if (e.name !== "AbortError") $("compartir").textContent = "No se pudo compartir";
    }
  };

  const hora = hoy.getHours();
  const abierto = p => hora >= p.abre && hora < p.cierra;
  $("listaPuntos").innerHTML = [...z.puntos]
    .sort((a, b) => abierto(b) - abierto(a))
    .map(p => `<li><strong>${p.lugar}</strong><br>
      <span class="${abierto(p) ? "abierto" : "cerrado"}">${abierto(p) ? "Abierto" : "Cerrado"}</span>,
      atiende de ${p.abre}:00 a ${p.cierra}:00</li>`)
    .join("") || "<li>No se necesitan puntos de abastecimiento en esta zona.</li>";

  $("listaAvisos").innerHTML = `
    <li><strong>Vigente:</strong> ${z.corte ? "corte programado hasta las " + z.fin : "servicio normal"}</li>
    <li class="antiguo"><strong>Finalizado:</strong> mantenimiento de la semana pasada</li>`;

  try { localStorage.setItem("zona", i); } catch {}
}

$("selZona").onchange = e => mostrar(e.target.value);
const inicial = zonas[guardada()] ? guardada() : 0;
$("selZona").value = inicial;
mostrar(inicial);
