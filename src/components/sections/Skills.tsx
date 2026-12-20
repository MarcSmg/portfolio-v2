"use client"

import { useInView } from "@/hooks/useInVIew";
import { useContent } from "../../context/ContentContext"
import SkillCard from "../skill/SkillCard";
import SectionTitle from "../ui/SectionTitle";
import { SkillsWheel, type SkillCategory } from "../skill/SkillsWheel";

const Skills = () => {
  const { content, language } = useContent();
  const skillsContent = content.skillsContent;

  // One category at a time on the spinner, in this order
  const labels = language === "fr"
    ? { languages: "Langages", frontend: "Frontend", backend: "Backend", ml: "Machine learning", tools: "Outils" }
    : { languages: "Languages", frontend: "Frontend", backend: "Backend", ml: "Machine learning", tools: "Tools" };
  const categories: SkillCategory[] = (["languages", "frontend", "backend", "ml", "tools"] as const)
    .map((key) => ({ label: labels[key], skills: skillsContent[key] }))
    .filter((c) => c.skills.length > 0);

  const skillsGridStyle = "grid w-full py-10 w-full py-10 gap-10 lg:grid-cols-2 2xl:grid-cols-3 pb-40";

  const { ref: refLanguagesContainer, isVisible: isLanguagesContainerVisible } = useInView();
  const { ref: refFrontendContainer, isVisible: isFrontendContainerVisible } = useInView();
  const { ref: refBackendContainer, isVisible: isBackendContainerVisible } = useInView();
  const { ref: refToolsContainer, isVisible: isToolsContainerVisible } = useInView();

  return (
    <section id="skills" className=" flex flex-col w-full mb-100 ">

      <SectionTitle plain={language === "fr" ? "Outils &" : "Tools &"} highlight={language === "fr" ? "Compétences" : "Skills"}/>
      <SkillsWheel categories={categories} menuTitle={language === "fr" ? "Catégories" : "Categories"} />

      {/* <div className="flex flex-col p-3">
        <div >
          <h2>Languages</h2>
          <div ref={refLanguagesContainer} className={skillsGridStyle}>
            {skillsContent.languages.map((l, index) => <SkillCard isContainerVisible={isLanguagesContainerVisible} key={l.name} index={index} skill={l} />)}
          </div>
        </div>

        <div >
          <h2>Frontend Technologies</h2>
          <div ref={refFrontendContainer} className={skillsGridStyle}>
            {skillsContent.frontend.map((t, index) => <SkillCard isContainerVisible={isFrontendContainerVisible} key={t.name} index={index} skill={t} />)}
          </div>
        </div>

        <div >
          <h2>Backend Technologies</h2>
          <div ref={refBackendContainer} className={skillsGridStyle}>
            {skillsContent.backend.map((t, index) => <SkillCard isContainerVisible={isBackendContainerVisible} key={t.name} index={index} skill={t} />)}
          </div>
        </div>

        <div >
          <h2>Tools</h2>
          <div ref={refToolsContainer} className={skillsGridStyle}>
            {skillsContent.tools.map((t, index) => <SkillCard isContainerVisible={isToolsContainerVisible} key={t.name} index={index} skill={t} />)}
          </div>
        </div>

      </div> */}
    </section>
  )
}

export default Skills
