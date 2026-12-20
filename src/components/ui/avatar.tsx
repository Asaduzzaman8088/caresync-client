import { initials } from "@/lib/utils";

interface AvatarProps {
  name?: string | null;
  image?: string | null;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizes = {
  sm: "h-8 w-8 text-[11px]",
  md: "h-10 w-10 text-xs",
  lg: "h-14 w-14 text-base",
  xl: "h-24 w-24 text-2xl",
};

export function Avatar({ name, image, size = "md", className = "" }: AvatarProps) {
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-brand-500 to-navy-700 font-semibold text-white ring-2 ring-white ${sizes[size]} ${className}`}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={name ? `${name} avatar` : "Avatar"} className="h-full w-full object-cover" />
      ) : (
        initials(name)
      )}
    </span>
  );
}
