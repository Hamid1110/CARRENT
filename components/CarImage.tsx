import Image from "next/image";
import { skipOptimizer } from "@/lib/images";

interface CarImageProps {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}

/** next/image in "fill" mode. The parent must be `relative` and have a size. */
export default function CarImage({ src, alt, sizes, priority = false, className = "" }: CarImageProps) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={skipOptimizer(src)}
      className={`object-cover ${className}`}
    />
  );
}
