import { iconMap } from "@/data/iconMap"
import Image from "next/image"

interface IconProps {
    name: string,
    size?: number,
    style?: string
}

const Icon = ({name, size = 10, style = "//bg-white"}: IconProps) => {

  const dimension = `${size * 0.25}rem`;
  const src = iconMap[name.toLowerCase().replaceAll(' ', '')];

  // No icon registered for this name (add one to src/data/iconMap.ts):
  // show its first letter instead of an <Image> with an empty src
  if (!src) {
    return (
      <div
        className="grid place-items-center rounded-lg bg-brand-muted/20 font-semibold text-ui-text"
        style={{ width: dimension, height: dimension, fontSize: `calc(${dimension} * 0.5)` }}
        title={name}
      >
        {name.charAt(0).toUpperCase()}
      </div>
    )
  }

  return (<div className="relative" style={{width: dimension, height: dimension}}>
    <Image
      className={"rounded-lg p-px " + style}
      src={src}
      alt=""
      fill
      sizes={dimension}
    />
  </div>
  )
}

export default Icon
