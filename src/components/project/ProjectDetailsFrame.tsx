"use client"

import type { ProjectContent } from "@/content/types"
import { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "@/context/ThemeContext";
import { useContent } from "@/context/ContentContext";
import ProjectImage from "./ProjectImage";
import { TextAnimate } from "../magicui/text-animate";

// Content strings are multi-line template literals (indentation + line breaks baked in).
// TextAnimate's word-splitter renders literal whitespace runs as `white-space: pre` spans,
// so those embedded newlines/indents show up as real gaps unless collapsed first.
const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

type ProjectDetailsProps = {
  project: ProjectContent;
  isVisible: boolean;
  onClose: () => void;
}

const detailsLabels = {
  en: { role: "Role", period: "Period", duration: "Duration", why: "# The Why", product: "# The Product", features: "# Features", highlights: "# Highlights", challenges: "# Challenges", solution: "Solution: ", close: "Close project details" },
  fr: { role: "Rôle", period: "Période", duration: "Durée", why: "# Pourquoi", product: "# Le produit", features: "# Fonctionnalités", highlights: "# Points forts", challenges: "# Défis", solution: "Solution : ", close: "Fermer les détails du projet" },
};

export const ProjectDetailsFrame = ({ project, isVisible, onClose }: ProjectDetailsProps) => {

  useEffect(() => {
    if (!isVisible) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isVisible]);

  useEffect(() => {
    const handleEscKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose()
      }
    };

    window.addEventListener('keydown', handleEscKeyDown);

    return () => {
      window.removeEventListener('keydown', handleEscKeyDown);
    };
  }, [])

  const {theme} = useTheme();
  const { language } = useContent();
  const labels = detailsLabels[language];

  const accentTextStyle = `${theme == 'light' ? 'text-accent' : 'text-brand'}`

  return <div className={`relative flex flex-col`} >
    {isVisible && (
      <>
        <motion.div
          // Backdrop
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-60 bg-black opacity-50"
          onClick={onClose}
        ></motion.div>

        <motion.div
          // Modal content
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.3 }}
          className={`
            fixed inset-0 my-2 mx-2 flex flex-col z-70 px-5 py-10
            rounded-2xl
            shadow-lg/50 bg-ui-surface-dark
            //md:inset-20 md:px-20
          `}
        >

          <button
            // Close button
            className={`
              absolute top-5 right-5
              flex flex-col items-center justify-center z-50
              size-8 cursor-pointer 
              rounded-full
              hover:bg-ui-surface
              focus:outline-none focus-visible:ring focus-visible:ring-zinc-500
              transition-all duration-200
              `
            }
            aria-label={labels.close}
            onClick={onClose}
          >
            <span
              className={`
                block h-0.5 w-4 mb-1
              bg-ui-text transition-transform duration-300
                rotate-45 translate-y-1
            `}
            />
            <span
              className={`
                block h-0.5 w-4 mb-1
              bg-ui-text transition-transform duration-300
                -rotate-45 -translate-y-0.5
            `}
            />
          </button>

          <div
            data-lenis-prevent
            className="flex flex-col [box-shadow:inset_0_24px_48px_var(--color-ui-surface-dark),inset_0_-24px_48px_var(--color-ui-surface-dark)] text-justify overflow-auto no-scrollbar scroll-smooth"
          >

            <h1 className="text-left mb-5">{project.name}</h1>
            <h3 className="text-left mb-10">{project.headline}</h3>

            {(project.role || project.period || project.duration) && (
              <div className="flex flex-col gap-4 mb-10 text-left text-sm sm:flex-row sm:flex-wrap sm:gap-10">
                {project.role && (
                  <div>
                    <span className={`block ${accentTextStyle} font-bold`}>{labels.role}</span>
                    <span className={`text-ui-text/80`}>{project.role}</span>
                  </div>
                )}
                {project.period && (
                  <div>
                    <span className={`block ${accentTextStyle} font-bold`}>{labels.period}</span>
                    <span className="text-ui-text/80">{project.period}</span>
                  </div>
                )}
                {project.duration && (
                  <div>
                    <span className={`block ${accentTextStyle} font-bold`}>{labels.duration}</span>
                    <span className="text-ui-text/80">{project.duration}</span>
                  </div>
                )}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="relative //self-center shrink-0 justify-center w-full rounded-lg overflow-hidden aspect-video mb-10">
                <ProjectImage project={project} file="preview.png" className="object-cover rounded-lg" sizes="(max-width: 767px) 100vw, 50vw" />
              </div>
              <div className="relative //self-center shrink-0 justify-center w-full rounded-lg overflow-hidden aspect-video mb-10">
                <ProjectImage project={project} file="image-1.png" className="object-cover rounded-lg" sizes="(max-width: 767px) 100vw, 50vw" />
              </div>
            </div>
            <TextAnimate as="p" by="line" animation="blurInUp" duration={0.6} once className="mb-5">
              {oneLine(project.description)}
            </TextAnimate>
            <h3 className="font-bold mb-5">{labels.why}</h3>
            <TextAnimate as="p" by="line" animation="blurInUp" duration={0.6} once className="mb-5">
              {oneLine(project.problem)}
            </TextAnimate>
            <h3 className="font-bold mb-5">{labels.product}</h3>
            <TextAnimate as="p" by="line" animation="blurInUp" duration={0.6} once className="mb-5">
              {oneLine(project.solution)}
            </TextAnimate>

            {project.features && project.features.length > 0 && (
              <>
                <h3 className="font-bold mb-5">{labels.features}</h3>
                <ul className="list-disc pl-5 mb-5 space-y-2 text-left">
                  {project.features.map((feature) => <li key={feature}>{feature}</li>)}
                </ul>
              </>
            )}

            {project.highlights && project.highlights.length > 0 && (
              <>
                <h3 className="font-bold mb-5">{labels.highlights}</h3>
                <ul className="list-disc pl-5 mb-5 space-y-2 text-left">
                  {project.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                </ul>
              </>
            )}

            {project.challenges && project.challenges.length > 0 && (
              <>
                <h3 className="font-bold mb-5">{labels.challenges}</h3>
                <div className="flex flex-col gap-5 mb-5">
                  {project.challenges.map(({ challenge, resolution }) => (
                    <div key={challenge}>
                      <TextAnimate as="p" by="line" animation="blurInUp" duration={0.6} once className="font-semibold mb-1">
                        {oneLine(challenge)}
                      </TextAnimate>
                      <p className="text-ui-text/80">
                        <span className={` ${accentTextStyle} font-semibold`}>{labels.solution}</span>
                        {oneLine(resolution)}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            )}

            <TextAnimate as="p" by="line" animation="blurInUp" duration={0.6} once className="mb-5">
              {oneLine(project.endline)}
            </TextAnimate>
          </div>

        </motion.div>
      </>
    )
    }
  </div>
};
