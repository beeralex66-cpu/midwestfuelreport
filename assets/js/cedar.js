// Cedar Energy — shared site behavior (nav, footer year, reveal animations)

(function () {
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  const revealed = document.querySelectorAll(".reveal");
  const showAll = () => revealed.forEach((el) => el.classList.add("shown"));

  if (!revealed.length) return;

  if (!("IntersectionObserver" in window)) return; // stays visible: .js-reveal never set

  document.documentElement.classList.add("js-reveal");

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("shown");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  revealed.forEach((el) => io.observe(el));

  // Safety net: never leave content hidden if the observer does not fire.
  setTimeout(showAll, 2500);
})();
