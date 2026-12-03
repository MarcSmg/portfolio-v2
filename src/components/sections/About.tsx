"use client"

import { useContent } from "../../context/ContentContext"
import { useInView } from "@/hooks/useInVIew";
import SectionTitle from "../ui/SectionTitle";
import { BlurTextEffect } from "../ui/BlurTextEffect";

const About = () => {
  const { content } = useContent();
  const {aboutContent} = content;

  const { ref, isVisible } = useInView(0);

  return (
    <section id="about" className={`flex flex-col items-center mb-20 w-full`}>
      <SectionTitle plain="About" highlight="Me"/>

      <div className="relative flex h-[300vh]">
        <div ref={ref} className="sticky top-0 flex justify-center items-center h-dvh overflow-visible">

          <div className={`max-w-300 text-justify`}>
            {isVisible && (
              <>
                <BlurTextEffect delay={0} duration={0.001}>
                  <p className="font-normal text-lg leading-relaxed mb-6">{aboutContent.role}</p>
                  <span className="block text-brand text-xl font-bold">Engineering & Leadership</span>
                  <p className="font-normal text-lg leading-relaxed mb-6">{aboutContent.engineering}</p>
                </BlurTextEffect>
                <BlurTextEffect delay={0.2} duration={0.001}>
                  <span className="block text-brand text-xl font-bold">Applied AI & Research</span>
                  <p className="font-normal text-lg leading-relaxed mb-6">{aboutContent.research}</p>
                </BlurTextEffect>
                <BlurTextEffect delay={0.4} duration={0.001}>
                  <span className="block text-brand text-xl font-bold">Products & Projects</span>
                  <p className="font-normal text-lg leading-relaxed mb-6">{aboutContent.projects}</p>
                </BlurTextEffect>
              </>
            )}
          </div>
        </div>
      </div>

    </section>
  )
}

export default About
