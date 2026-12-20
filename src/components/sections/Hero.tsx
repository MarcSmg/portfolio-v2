"use client"

import { useContent } from "../../context/ContentContext"
import Avatar from "../avatar/Avatar";
import AppButton from "../ui/AppButton";
import { ArrowRight, Download } from "lucide-react";
import { handleScrollIntoView } from "@/utils/handleScrollIntoView";
import BlurText from "../ui/BlurText";
import handleDownloadResume from "@/utils/handleDownloadResume";
import { OriginButtonPrimary } from "@/components/ui/OriginButtonPrimary";
import { useTheme } from "@/context/ThemeContext";
import dynamic from "next/dynamic";

// WebGL only runs in the browser, so the cube is loaded client-side only
const MDCube = dynamic(() => import("../cube/MDCube"), { ssr: false });

const heroLabels = {
  en: { projects: "See my projects", resume: "Download my resume" },
  fr: { projects: "Voir mes projets", resume: "Télécharger mon CV" },
};

const Hero = () => {
  const { content, language } = useContent();
  const {heroContent} = content;
  const labels = heroLabels[language];
  const buttonsStyle = "flex gap-5 justify-between items-center py-5 px-5 w-full text-lg font-semibold transition";
  const {theme} = useTheme();

  return (
    <section id="hero" className="relative flex flex-col justify-center items-center pt-25 gap-25 mb-40 lg:flex-row lg:px-0 lg:py-40 " >
      <Avatar/>
      <div className="flex flex-col max-w-200 justify-center items-center">
        <div className=" flex flex-col mb-10 justify-center items-center text-center lg:text-left lg:items-start">
          <BlurText
            className={`mb-8 w-fit text-[2.8rem] max-sm:text-[2.5rem] lg:text-6xl font-semibold ${theme == 'dark' ? 'text-brand' : '' } `} 
            text={ heroContent.name }
            animateBy="words"
            direction="top"
          />
          <h2> { heroContent.role } </h2>
          <h3> { heroContent.summary } </h3>
          <h3> { heroContent.tagline } </h3>        
        </div>
    
        <div className="flex flex-col w-full gap-10 xl:flex-row">
          <a className="w-full" href="" onClick={(e) => handleScrollIntoView(e, "#projects")} >
            <OriginButtonPrimary className={`${buttonsStyle} h-full`}>{labels.projects}<ArrowRight color="white" className="size-8 2xl:size-5"/></OriginButtonPrimary>
          </a>
          <AppButton onClick={handleDownloadResume} styles={` ${buttonsStyle}`} variant="secondary">{labels.resume} <Download color="white" className="size-8 2xl:size-5" /></AppButton>
        </div>
      </div>

      {/* The cube: sits at the bottom edge of the hero, spinning */}
      <MDCube className="pointer-events-none absolute left-1/2 -bottom-32 size-24 -translate-x-1/2 sm:size-28" />
    </section>
  )
}

export default Hero
