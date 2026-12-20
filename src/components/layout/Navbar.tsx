"use client"

import NavLink from "./NavLink"
import { House, Presentation, BookOpenText, BrainCircuit, Mail } from "lucide-react"
import { Fragment, useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { handleScrollIntoView } from "@/utils/handleScrollIntoView";
import Image from "next/image";
import { SpaceBackground } from "@/components/ui/SpaceBackground";
import ThemeToggle from "@/components/ui/ThemeToggle";
import LanguageToggle from "@/components/ui/LanguageToggle";
import { useContent } from "@/context/ContentContext";

const navLabels = {
  en: { home: "HOME", projects: "PROJECTS", about: "ABOUT ME", skills: "SKILLS", contact: "CONTACT" },
  fr: { home: "ACCUEIL", projects: "PROJETS", about: "À PROPOS", skills: "COMPÉTENCES", contact: "CONTACT" },
};

const navLabelsSentenceCase = {
  en: { home: "Home", projects: "Projects", about: "About Me", skills: "Skills", contact: "Contact" },
  fr: { home: "Accueil", projects: "Projets", about: "À propos", skills: "Compétences", contact: "Contact" },
};

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);
  const isThrottled = useRef(false);
  const { language } = useContent();
  const labels = navLabels[language];
  const labelsSentenceCase = navLabelsSentenceCase[language];
  const navLinks = [
    { href: "#hero", icon: <House size={28} />, label: labels.home },
    { href: "#projects", icon: <Presentation size={28} />, label: labels.projects },
    { href: "#about", icon: <BookOpenText size={28} />, label: labels.about },
    { href: "#skills", icon: <BrainCircuit size={28} />, label: labels.skills },
    { href: "#contact", icon: <Mail size={28} />, label: labels.contact },
  ];
  const lenis = useLenis();

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  useEffect(() => {
    // Only the desktop nav (lg:flex) auto-hides on scroll-down; on mobile it stays put.
    const isDesktop = () => window.matchMedia("(min-width: 1024px)").matches;

    const handleScroll = () => {
      if (!isDesktop()) {
        setVisible(true);
        return;
      }
      if (isThrottled.current) return;
      isThrottled.current = true;
      setTimeout(() => {
        const currentScrollY = window.scrollY;
        if (Math.abs(currentScrollY - lastScrollY.current) < 50) {
          isThrottled.current = false;
          return;
        }
        setVisible(!(currentScrollY > lastScrollY.current && currentScrollY > 80));
        lastScrollY.current = currentScrollY;
        isThrottled.current = false;
      }, 100);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setOpen(false);
    document.body.style.overflow = "";
    setTimeout(() => handleScrollIntoView(e, href, lenis), 350);
  };

  return (
    <nav className={`flex w-full fixed top-0 z-50 justify-center ${visible ? "animate-fade-in-down" : "animate-fade-out-up"}`}>

      {/* Desktop Menu */}
      <div className="hidden items-center top-0 mt-5 px-2 pr-4 py-2 rounded-xl gap-5 justify-between shadow-lg bg-ui-surface lg:flex">
        <NavLink url="#hero"><House size={20} />{labelsSentenceCase.home}</NavLink>
        <NavLink url="#projects"><Presentation size={20} />{labelsSentenceCase.projects}</NavLink>
        <NavLink url="#about"><BookOpenText size={20} />{labelsSentenceCase.about}</NavLink>
        <NavLink url="#skills"><BrainCircuit size={20} />{labelsSentenceCase.skills}</NavLink>
        <NavLink url="#contact"><Mail size={20} />{labelsSentenceCase.contact}</NavLink>
        <LanguageToggle />
        <ThemeToggle />
      </div>

      {/* Mobile full-screen overlay — rendered before top bar so top bar stays on top */}
      <div
        className="lg:hidden fixed inset-0 h-[98dvh] m-2 rounded-2xl overflow-hidden flex flex-col items-center justify-center"
        style={{
          clipPath: open
            ? "circle(200vmax at calc(100% - 2rem) 2rem)"
            : "circle(0px at calc(100% - 2rem) 2rem)",
          transition: "clip-path 1.1s cubic-bezier(0.6, 1, 0.3, 1)",
          pointerEvents: open ? "auto" : "none",
        }}
      >
        <SpaceBackground particleColor="#478cfb" backgroundColor="#191919" />
        <div className="absolute inset-0 bg-black/30 z-0" />
        <ul className="relative z-10 flex flex-col w-full px-10">
          {navLinks.map(({ href, icon, label }, i) => (
            <Fragment key={href}>
              <li
                style={{
                  opacity: open ? 1 : 0,
                  transform: open ? "translateY(0)" : "translateY(1.5rem)",
                  transition: `opacity 0.4s ease ${0.15 + i * 0.07}s, transform 0.4s ease ${0.15 + i * 0.07}s`,
                }}
                className="w-full text-center py-10"
              >
                <a
                  className="flex gap-4 items-center text-2xl font-semibold text-white [&_svg]:text-white [&_svg_*]:text-white hover:text-brand hover:[&_svg]:text-brand hover:[&_svg_*]:text-brand transition-colors duration-200"
                  href=""
                  onClick={(e) => handleLinkClick(e, href)}
                >
                  {icon}
                  {label}
                </a>
              </li>
              {i !== navLinks.length - 1 && <hr className="border-t border-zinc-600" />}
            </Fragment>
          ))}
        </ul>
      </div>

      {/* Mobile top bar — rendered after overlay so it stays above */}
      <div className="bg-ui-surface mx-auto flex w-full items-center justify-between px-2 py-2 lg:hidden">
        <a href="#hero" aria-label={labelsSentenceCase.home} onClick={(e) => handleLinkClick(e, "#hero")}>
          <Image src="/icons/watermark-full.svg" alt="Logo" width={128} height={64} className="w-32 h-auto" />
        </a>
        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-2"
            style={{
              opacity: open ? 0 : 1,
              pointerEvents: open ? "none" : "auto",
              // Hide instantly when the menu opens, but wait until the overlay has nearly
              // finished its 1.1s clip-path close before fading back in — otherwise they
              // pop back over the still-visible (shrinking) overlay as soon as `open` flips.
              transition: open ? "opacity 0.2s ease" : "opacity 0.3s ease 0.9s",
            }}
          >
            <LanguageToggle size={16} />
            <ThemeToggle size={24} />
          </div>
          <button
            className="p-3 cursor-pointer rounded-lg hover:bg-brand-muted/50 focus:outline-none focus-visible:ring focus-visible:ring-zinc-500 transition-all duration-200"
            aria-expanded={open}
            aria-label="Toggle menu"
            onClick={() => setOpen(!open)}
          >
            <span className={`block h-0.5 w-6 mb-1 transition-all duration-300 ${open ? "bg-white translate-y-1.5 rotate-45" : "bg-ui-text"}`} />
            <span className={`block h-0.5 w-6 mb-1 transition-all duration-300 ${open ? "bg-white opacity-0" : "bg-ui-text"}`} />
            <span className={`block h-0.5 w-6 transition-all duration-300 ${open ? "bg-white -translate-y-1.5 -rotate-45" : "bg-ui-text"}`} />
          </button>
        </div>
      </div>

    </nav>
  );
};

export default Navbar;
