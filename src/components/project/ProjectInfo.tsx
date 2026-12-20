"use client"

import type { ProjectContent } from "../../content/types"
import AppButton from "../ui/AppButton"
import { ArrowUpRight } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import TechIcon from "./TechIcon";
import { TextAnimate } from "../magicui/text-animate";
import { useContent } from "../../context/ContentContext";

interface ProjectInfoProps {
  project: ProjectContent;
  onOpenDetails: () => void;
}

const statuses = {
  en: { planned: "Planned", "in-progress": "In progress", completed: "Completed" },
  fr: { planned: "Prévu", "in-progress": "En cours", completed: "Terminé" },
};

const labels = {
  en: { liveDemo: "Live Demo", details: "Details" },
  fr: { liveDemo: "Démo en ligne", details: "Détails" },
};

// Content strings are multi-line template literals (indentation + line breaks baked in).
// TextAnimate's word-splitter renders literal whitespace runs as `white-space: pre` spans,
// so those embedded newlines/indents show up as real gaps unless collapsed first.
const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

const ProjectInfo = ({ project, onOpenDetails }: ProjectInfoProps) => {
  const { language } = useContent();

  return (
    <div className="flex flex-col gap-2 h-full">
      <div className="mb-5">
        <h1 className="font-semibold text-brand mb-5">{project.name} <span className="text-sm">({statuses[language][project.status]})</span></h1>
        <TextAnimate as="p" by="word" animation="blurInUp" duration={0.6} once>
          {oneLine(project.headline)}
        </TextAnimate>
        <br />
        <TextAnimate as="p" by="word" animation="blurInUp" duration={0.6} delay={0.1} once>
          {oneLine(project.description)}
        </TextAnimate>
      </div>

      <div className="mt-auto flex flex-col">
        <div className="flex flex-wrap gap-5 w-fit mb-5">
          {project.tech.map((t) => <TechIcon key={t} name={t} />)}
        </div>
        <div className="flex flex-col gap-2 justify-between md:flex-row md:items-center">
          <div className="flex gap-2 justify-between md:justify-start">

            {project.links?.live && (
              <a href={project.links?.live} target="_blank">
                <AppButton variant="primary" styles=" flex gap-1 rounded-lg text-sm font-semibold px-5 py-3 transition">{labels[language].liveDemo}<ArrowUpRight color="white" size={20} /> </AppButton>
              </a>
            )}

            <AppButton
              variant="secondary"
              styles=" flex gap-1 rounded-lg text-sm font-semibold px-5 py-3 transition"
              onClick={onOpenDetails}
            >
              {labels[language].details}
            </AppButton>
          </div>
          {project.links?.github && (
            <a className="flex justify-en" href={project.links?.github} target="_blank">
              <AppButton variant="secondary" styles=" p-2 rounded-lg hover:brightness-120 transition"><FaGithub className="fill-white" size={25} /></AppButton>
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProjectInfo
