import { useEffect } from "react";

export function ScrollReveal() {
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || !("IntersectionObserver" in window)) return;

    const hero = document.querySelector<HTMLElement>(
      ".zt-fade:has(#creative-writing) main > section:first-child h1",
    );
    let typingTimer = 0;
    if (hero) {
      const text = hero.getAttribute("aria-label") ?? hero.textContent?.trim() ?? "";
      if (text) {
        hero.setAttribute("aria-label", text);
        hero.textContent = "";
        let index = 0;
        typingTimer = window.setInterval(() => {
          index += 1;
          hero.textContent = text.slice(0, index);
          if (index >= text.length) window.clearInterval(typingTimer);
        }, 34);
      }
    }

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -48px 0px" });

    document.querySelectorAll(
      "main > section, main section article, main section aside, main h1, main h2, main p, main figure, main .wire-img",
    ).forEach(element => {
      element.classList.add("scroll-reveal");
      observer.observe(element);
    });

    return () => {
      window.clearInterval(typingTimer);
      observer.disconnect();
    };
  }, []);

  return null;
}
