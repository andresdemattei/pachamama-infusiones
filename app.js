const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
$(".burger").onclick = () =>
  $(".burger").setAttribute("aria-expanded", $("nav").classList.toggle("show"));
$("nav").onclick = () => {
  $("nav").classList.remove("show");
  $(".burger").setAttribute("aria-expanded", false);
};
all("dialog").forEach((d) => {
  d.addEventListener("click", (e) => {
    if (
      e.target.closest(".close") ||
      (e.target === d && e.clientX < d.getBoundingClientRect().left)
    )
      d.close();
  });
});
async function copyNote(el, btn) {
  try {
    await navigator.clipboard.writeText(el.value);
    btn.textContent = "Mensaje copiado";
  } catch {
    el.focus();
    el.select();
    btn.textContent = "Copiá el texto seleccionado";
  }
}
const cats = ["Todo", "Té", "Café", "Yerba mate", "Accesorios"];
const products = [
  ["Té verde con flores", 1, "pac04"],
  ["Café en granos tostado", 2, 16],
  ["Dulce Misionerita", 3, 19],
  ["Té en hebras Del Iguazú", 1, 13],
  ["Heredia en hebras", 1, 11],
  ["Café tostado molido", 2, 17],
  ["Kalena", 3, 21],
  ["Kraus pura hoja", 3, 26],
  ["Heredia en saquitos", 1, 12],
  ["Cápsulas recargables", 4, 14],
  ["Café para cápsulas recargables", 2, 15],
  ["Topping Mathienzo", 3, 18],
  ["La Esquina de las Flores", 3, 20],
  ["Sol de Acuario", 3, 22],
  ["Roapipó con hierbas", 3, 23],
  ["Roapipó", 3, 24],
  ["Jesper", 3, 25],
  ["Kraus", 3, 27],
  ["Yemarí", 3, 28],
  ["Tucanguá", 3, 29],
  ["Don Arregui", 3, 30],
  ["La Lomita", 3, 31],
  ["Té frío de maracuyá Patagonia", 1, 32],
  ["Rei Verde", 3, 33],
  ["Mathienzo", 3, 34],
];
const clean = (s) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase(),
  pic = (i) => "assets/" + (i === 0 ? "pac04" : "w" + products[i][2]) + ".jpg";
let filter = 0,
  limit = 8,
  list = JSON.parse(localStorage.blends || "{}");
function render() {
  const found = products
    .map(([title, cat], i) => ({ title, cat, i }))
    .filter(
      (p) =>
        (!filter || p.cat === filter) &&
        clean(p.title + " " + cats[p.cat]).includes(
          clean($("input").value.trim()),
        ),
    );
  $(".more").hidden = found.length <= limit;
  $(".cards").innerHTML =
    found
      .slice(0, limit)
      .map(
        ({
          title,
          cat,
          i,
        }) => `<article><div class="product zoom"><img src="${pic(i)}" loading="lazy" alt="${title}"></div><div class="kicker">${cats[cat]}</div><h3>${title}</h3><button class="row" data-i="${i}"><svg aria-hidden="true" class="lucide lucide-plus"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M5 12h14" />
  <path d="M12 5v14" />
</svg> ${list[i] ? "En lista (" + list[i] + ")" : "Sumar a mi lista"}</button></article>`,
      )
      .join("") ||
    '<div><p>Sin coincidencias.</p><button class="reset">Ver todo el catálogo</button></div>';
  if ($(".reset"))
    $(".reset").onclick = () => {
      $("input").value = "";
      $(".filters button").click();
    };
  all("[data-i]").forEach((b) => (b.onclick = () => change(+b.dataset.i, 1)));
  $(".bag b").textContent = Object.values(list).reduce((a, b) => a + b, 0);
  $(".feature").textContent = list[0]
    ? "Sumar otro (" + list[0] + " en lista)"
    : "Sumar a mi lista";
  all(".filters button").forEach((b, i) => {
    b.classList.toggle("on", filter === i);
    b.onclick = () => {
      filter = i;
      limit = 8;
      render();
    };
  });
}
function change(i, qty) {
  list[i] = Math.min(99, (list[i] || 0) + qty);
  if (!list[i]) delete list[i];
  localStorage.blends = JSON.stringify(list);
  render();
  if ($("dialog").open) bag();
}
function bag() {
  const ids = Object.keys(list).map(Number);
  $(".send").hidden = !ids.length;
  $(".items").innerHTML =
    ids
      .map(
        (
          i,
        ) => `<div class="row between"><img src="${pic(i)}" alt=""><strong>${products[i][0]}</strong><div class="row"><button data-i2="${i}" aria-label="Restar ${products[i][0]}"><svg aria-hidden="true" class="lucide lucide-minus"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M5 12h14" />
</svg></button>${list[i]}<button data-i2="${i}" aria-label="Sumar ${products[i][0]}" ${list[i] === 99 ? "disabled" : ""}><svg aria-hidden="true" class="lucide lucide-plus"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M5 12h14" />
  <path d="M12 5v14" />
</svg></button></div></div>`,
      )
      .join("") ||
    '<p>Todavía no agregaste productos.</p><a href="#tienda" class="btn">Ver catálogo</a>';
  all("[data-i2]").forEach(
    (b, i) => (b.onclick = () => change(+b.dataset.i2, i % 2 ? 1 : -1)),
  );
  if ($(".items a")) $(".items a").onclick = () => $("dialog").close();
  const message = encodeURIComponent(
    "¡Hola, Pachamama! ¿Me pasan precios y disponibilidad?\n" +
      ids.map((i) => list[i] + " × " + products[i][0]).join("\n"),
  );
  $("#wa").href = "https://wa.me/5492364594825?text=" + message;
  $("#mail").href =
    "mailto:pachamamajunin@gmail.com?subject=Consulta&body=" + message;
  if (!$("dialog").open) $("dialog").showModal();
}
$(".clear").onclick = () => {
  if (confirm("¿Vaciar toda la lista?")) {
    list = {};
    change(0, 0);
  }
};
$(".bag").onclick = bag;
$(".feature").onclick = () => {
  change(0, 1);
  bag();
};
$(".filters").innerHTML = cats
  .map((c) => "<button>" + c + "</button>")
  .join("");
$(".more").onclick = () => {
  limit += 8;
  render();
};
$("input").oninput = () => {
  limit = 8;
  render();
};
render();
