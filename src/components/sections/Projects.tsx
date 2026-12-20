"use client"

import { useEffect, useState } from "react";
import type { ProjectContent } from "../../content/types";
import { useContent } from "../../context/ContentContext";
import ProjectsCarousel from "../project/ProjectsCarousel";
import { ProjectDetailsFrame } from "../project/ProjectDetailsFrame";
import { motion, AnimatePresence } from "motion/react";
import SectionTitle from "../ui/SectionTitle";
import { useInView } from "@/hooks/useInVIew";

const Projects = () => {
  const { content, language } = useContent();
  const projectsContent = content.projectsContent;

  const [activeProject, setActiveProject] = useState<string>("");
  console.log(activeProject)

  const { ref } = useInView(0);

  return (
    <section id="projects" className=" flex flex-col mb-40 scroll-m-10 md:mb-200">
      <SectionTitle plain={language === "fr" ? "Projets" : "Recent"} highlight={language === "fr" ? "récents" : "Projects"} />
      <AnimatePresence>
        <motion.div ref={ref} className="max-w-400 relative flex">
          {/* <MagicBento
          className="overflow-y-auto no-scrollbar lg:grid-cols-2 gap-5 place-items-center p-2"
          enableStars={false}
          enableSpotlight={true}
          enableBorderGlow={true}
          enableTilt={false}
          enableMagnetism={false}
          clickEffect={false}
          spotlightRadius={400}
          particleCount={12}
          glowColor="71, 140, 251"
        > */}
          <div className="w-full min-w-0">

            {/* Phones: horizontal scroller. Larger screens: stack -> ring -> wheel, driven by scroll */}
            <ProjectsCarousel
              projects={projectsContent}
              onOpenDetails={(slug) => setActiveProject(slug)}
            />
            {/* </MagicBento> */}
            {projectsContent.map((p: ProjectContent) => (
              <ProjectDetailsFrame
                key={p.slug}
                project={p}
                isVisible={activeProject === p.slug}
                onClose={() => setActiveProject("")}
              />
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  )
}

export default Projects
