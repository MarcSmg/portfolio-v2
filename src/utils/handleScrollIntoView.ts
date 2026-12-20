import type Lenis from "lenis";

export const handleScrollIntoView = (e: React.MouseEvent<HTMLAnchorElement>, id: string, lenis?: Lenis) => {
  e.preventDefault();
  const element = document.querySelector(id);
  if (!element) return;

  if (lenis) {
    lenis.scrollTo(element as HTMLElement);
  } else {
    element.scrollIntoView({
      behavior: "smooth",
      block: "start"
    })
  }
}
