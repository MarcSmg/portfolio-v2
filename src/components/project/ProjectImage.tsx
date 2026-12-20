"use client"

import Image from "next/image";
import type { ProjectContent } from "../../content/types"

interface ProjectImageProps {
  project: ProjectContent;
  file?: string;
  alt?: string;
  className?: string;
  sizes?: string;
  quality?: number;
}

// Only ChordOpus has real screenshots so far — everything else shows a placeholder
// until its own images are ready.
const PROJECTS_WITH_REAL_IMAGES = new Set(["chordopus"]);

const ProjectImage = ({ project, file = "preview.png", alt, className = "", sizes, quality = 90 }: ProjectImageProps) => {
  if (!PROJECTS_WITH_REAL_IMAGES.has(project.slug)) {
    return (
      <div className={`absolute inset-0 grid place-items-center bg-ui-surface-dark text-ui-text/40 ${className}`}>
        Image
      </div>
    );
  }

  return (
    <Image
      src={`/images/projects/${project.slug}/${file}`}
      alt={alt ?? project.name}
      fill
      sizes={sizes}
      quality={quality}
      className={className}
    />
  );
};

export default ProjectImage;
