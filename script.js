// 1. Formalar hozircha hech qayerga yuborilmaydi (backend keyin ulanadi)
document.querySelectorAll("form").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    alert("Bu funksiya keyingi bosqichda ishlaydi");
  });
});

// 2. Hali ulanmagan tugmalar
document.querySelectorAll("[data-soon]").forEach((button) => {
  button.addEventListener("click", () => alert("Tez kunda!"));
});

// 3. Qidiruv va janr bo'yicha saralash (faqat qidiruv.html da)
const cards = document.querySelectorAll("#natijalar .card");

if (cards.length) {
  const input = document.getElementById("qidiruv");
  const buttons = document.querySelectorAll("[data-janr-btn]");
  let janr = new URLSearchParams(location.search).get("janr") || "Hammasi";

  function filter() {
    const text = input.value.trim().toLowerCase();
    let count = 0;

    cards.forEach((card) => {
      const name = card.querySelector("h3").textContent.toLowerCase();
      const show = (janr === "Hammasi" || card.dataset.janr === janr) && name.includes(text);
      card.hidden = !show;
      if (show) count++;
    });

    document.getElementById("bosh").hidden = count > 0;

    buttons.forEach((button) => {
      const active = button.dataset.janrBtn === janr;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", active);
    });
  }

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      janr = button.dataset.janrBtn;
      filter();
    });
  });

  input.addEventListener("input", filter);
  filter();
}
