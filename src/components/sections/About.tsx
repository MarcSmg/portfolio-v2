"use client"

import { useEffect } from "react";
import Image from "next/image";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useContent } from "../../context/ContentContext"
import { useInView } from "@/hooks/useInVIew";
import SectionTitle from "../ui/SectionTitle";
import { TextAnimate } from "../magicui/text-animate";

const ImagePlaceholder = ({ className = "" }: { className?: string }) => (
  <div className={`aspect-square w-full rounded-2xl bg-ui-surface border border-ui-border grid place-items-center text-ui-text/40 ${className}`}>
    Image
  </div>
);

const About = () => {
  const { content, language } = useContent();
  const { aboutContent } = content;

  const { ref, isVisible } = useInView(0, true);

  // Mounting the (tall) About body shifts every section below it, so the section titles
  // down-page have stale ScrollTrigger positions. Recompute them once it appears.
  useEffect(() => {
    if (!isVisible) return;
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(raf);
  }, [isVisible]);

  return (
    <section id="about" className={`flex flex-col items-center mb-20 w-full`}>
      <SectionTitle plain={language === "fr" ? "À propos" : "About"} highlight={language === "fr" ? "de moi" : "Me"} />

      <div ref={ref} className="w-full flex flex-col gap-24 lg:gap-40">
        {isVisible && (
          <>
            {/* Engineering & Leadership — text left, image right */}
            <div className="grid gap-10 items-center lg:grid-cols-2">
              <div className="relative aspect-square w-full rounded-2xl bg-ui-surface border border-ui-border p-12">
                <Image src="/gemmas-square.svg" alt="GemmaS" fill className="object-contain p-8" />
              </div>
              <div className="text-justify">
                <TextAnimate as="p" by="word" animation="blurInUp" duration={0.6} once className="font-normal text-xl leading-relaxed mb-6">
                  {aboutContent.role}
                </TextAnimate>
                <TextAnimate as="span" by="word" animation="blurInUp" duration={0.5} delay={0.1} once className="block text-brand text-2xl font-bold mb-2">
                  Engineering & Leadership
                </TextAnimate>
                <TextAnimate as="p" by="word" animation="blurInUp" duration={0.6} delay={0.2} once className="font-normal text-xl leading-relaxed">
                  {aboutContent.engineering}
                </TextAnimate>
              </div>
            </div>

            {/* Applied AI & Research — image left, text right */}
            <div className="grid gap-10 items-center lg:grid-cols-2">
              <ImagePlaceholder className="relative lg:order-1" />
              <div className="text-justify lg:order-2">
                <TextAnimate as="span" by="word" animation="blurInUp" duration={0.5} once className="block text-brand text-2xl font-bold mb-2">
                  Applied AI & Research
                </TextAnimate>
                <TextAnimate as="p" by="word" animation="blurInUp" duration={0.6} delay={0.1} once className="font-normal text-xl leading-relaxed">
                  {aboutContent.research}
                </TextAnimate>
              </div>
            </div>

            {/* Products & Projects — text left, image right */}
            <div className="grid gap-10 items-center lg:grid-cols-2">
              <ImagePlaceholder />
              <div className="text-justify">
                <TextAnimate as="span" by="word" animation="blurInUp" duration={0.5} once className="block text-brand text-2xl font-bold mb-2">
                  Products & Projects
                </TextAnimate>
                <TextAnimate as="p" by="word" animation="blurInUp" duration={0.6} delay={0.1} once className="font-normal text-xl leading-relaxed">
                  {aboutContent.projects}
                </TextAnimate>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  )
}

export default About
