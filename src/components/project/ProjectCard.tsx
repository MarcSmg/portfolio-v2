"use client"

import type { ProjectContent } from "../../content/types"
import { useState } from "react";
import { NoiseTexture } from "@/components/magicui/noise-texture";
import ProjectInfo from "./ProjectInfo";
import ProjectImage from "./ProjectImage";

interface ProjectProps {
  project: ProjectContent;
  onOpenDetails: () => void;
  isContainerVisible?: boolean;
}

const ProjectCard = ({ project, onOpenDetails, isContainerVisible }: ProjectProps) => {
  const [isHovered, setIsHovered] = useState(false);
  return (
    <div
      className={`
        ${isContainerVisible ? 'animate-fade-in-up' : 'translate-y-20'}
        opacity-0
        relative overflow-hidden
        w-full h-full
        bg-ui-surface rounded-2xl
        shadow-brand-emphasis
        hover:-translate-y-1/ transition-all duration-300
        `}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <NoiseTexture opacity={0.2} />
      <div className="relative w-full aspect-video">
        <ProjectImage project={project} sizes="(max-width: 1024px) 100vw, 500px" className={`object-cover hover:scale-105 ${isHovered ? 'scale-105' : 'scale-100'} transition-transform duration-300`} />
      </div>
      <div className="p-5">
        <ProjectInfo project={project} onOpenDetails={onOpenDetails} />
      </div>
    </div>
  )
}

export default ProjectCard
