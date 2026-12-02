"use client"

import { useContent } from "../../context/ContentContext"
import { useInView } from "@/hooks/useInVIew";
import SectionTitle from "../ui/SectionTitle";
import { BlurTextEffect } from "../ui/BlurTextEffect";

const About = () => {
  const { content } = useContent();
  const aboutContent = content.aboutContent;

  const { ref, isVisible } = useInView(0);

  return (
    <section id="about" className={`flex flex-col items-center mb-20 w-full`}>
      <SectionTitle plain="About" highlight="Me"/>

      <div className="relative flex h-screen">
        <div ref={ref} className="sticky top-0 flex justify-center items-center h-dvh overflow-visible">

          <div className={`max-w-300 text-justify`}>
            {isVisible && (
              <>
                <p className="font-normal text-lg leading-relaxed mb-6">
                  <BlurTextEffect delay={0}>{aboutContent.role}</BlurTextEffect>
                </p>
                <BlurTextEffect delay={0.1} className="text-brand text-xl">Engineering & Leadership</BlurTextEffect>
                <p className="font-normal text-lg leading-relaxed mb-6">
                  <BlurTextEffect delay={0.2}>{aboutContent.engineering}</BlurTextEffect>
                </p>
                <BlurTextEffect delay={0.3} className="text-brand text-xl">Applied AI & Research</BlurTextEffect>
                <p className="font-normal text-lg leading-relaxed mb-6">
                  <BlurTextEffect delay={0.4}>{aboutContent.research}</BlurTextEffect>
                </p>
                <BlurTextEffect delay={0.5} className="text-brand text-xl">Products & Projects</BlurTextEffect>
                <p className="font-normal text-lg leading-relaxed mb-6">
                  <BlurTextEffect delay={0.6}>{aboutContent.projects}</BlurTextEffect>
                </p>
              </>
            )}
          </div>
        </div>
      </div>

    </section>
  )
}

export default About
