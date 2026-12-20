"use client"

import { ArrowUpRight } from "lucide-react";
import { useContent } from "../../context/ContentContext"
import ContactLink from "../ui/ContactLink";
import Icon from "../ui/Icon";
import { FaLinkedin } from "react-icons/fa";
import ScrollFloat from "../ui/ScrollFloat";
import MDCube from "../cube/MDCube";
import Noise from "../ui/Noise";

const contactLabels = {
  en: { mail: "Send me a mail", linkedin: "Let's connect on LinkedIn", github: "My GitHub profile", whatsapp: "WhatsApp" },
  fr: { mail: "M'envoyer un e-mail", linkedin: "Me rejoindre sur LinkedIn", github: "Mon profil GitHub", whatsapp: "WhatsApp" },
};

const Contact = () => {
  const { content, language } = useContent();
  const contactContent = content.contactContent;
  const labels = contactLabels[language];

  const contactLinkStyles = "bg-ui-surface-dark w-full p-3 w-full flex items-center justify-between gap-5 rounded-xl text-md hover:bg-brand-emphasis hover:text-accent-content transition";

  return (
    <section id="contact" className="dark relative flex flex-col justify-center min-h-[90dvh] bg-ui-dark rounded-2xl px-5 py-5 md:px-5 lg:px-20 md:py-20 w-full mb-2 md:mb-5">
      <Noise
        patternSize={400}
        patternScaleX={1}
        patternScaleY={1}
        patternRefreshInterval={2}
        patternAlpha={12}
      />
      <div className="flex">
        <ScrollFloat containerClassName="flex flex-col gap-1 lg:text-[4.6rem]">{contactContent.callToAction.question}<span className="mb-10 text-brand inline-block w-fit">{contactContent.callToAction.action}</span></ScrollFloat>
      </div>
      <div className="flex flex-col justify-between gap-5 md:flex-row">
        <div className="grid gap-5 min-w-80 lg:w-100">

          <ContactLink variant="primary" styles={`${contactLinkStyles}`} url={contactContent.email}>
            <Icon style="" name="gmail" />
            <span>{labels.mail}</span>
            <ArrowUpRight />
          </ContactLink>

          <ContactLink variant="primary" styles={`${contactLinkStyles}`} url={contactContent.linkedin}>
            <FaLinkedin className="fill-[#0077B5] rounded-lg p-px stroke-white bg-white stroke-2" size={40} />
            <span>{labels.linkedin}</span>
            <ArrowUpRight />
          </ContactLink>

          <ContactLink variant="primary" styles={`${contactLinkStyles}`} url={contactContent.github}>
            <Icon name="github" />
            <span>{labels.github}</span>
            <ArrowUpRight />
          </ContactLink>

          <ContactLink variant="primary" styles={`${contactLinkStyles}`} url={contactContent.whatsapp}>
            <Icon style="" name="whatsapp" />
            <span>{labels.whatsapp}</span>
            <ArrowUpRight />
          </ContactLink>
        </div>
        <MDCube className="pointer-events-none size-24 max-md:self-center sm:size-28 lg:size-80" />
      </div>

    </section>
  )
}

export default Contact
