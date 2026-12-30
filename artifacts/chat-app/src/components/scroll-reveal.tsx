import { useEffect } from "react";

export function ScrollReveal() {
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || !("IntersectionObserver" in window)) return;

    const selector = "main section, main article, main aside, main h1, main h2, main p, main figure";
    const observed = new WeakSet<Element>();
    const reveal = (root: ParentNode) => {
      root.querySelectorAll(selector).forEach(element => {
        if (observed.has(element)) return;
        observed.add(element);
        element.classList.add("scroll-reveal");
        observer.observe(element);
      });
    };
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -48px 0px" });

    reveal(document);
    const mutationObserver = new MutationObserver(records => {
      records.forEach(record => record.addedNodes.forEach(node => {
        if (node instanceof HTMLElement) {
          if (node.matches(selector)) {
            node.classList.add("scroll-reveal");
            observed.add(node);
            observer.observe(node);
          }
          reveal(node);
        }
      }));
    });
    mutationObserver.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, []);

  return null;
}
