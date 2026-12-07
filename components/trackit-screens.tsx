import Image from "next/image";
import type { ProjectMedia } from "@/data/projects";

export default function TrackItScreens({
  locale,
  media,
}: {
  locale: string;
  media: ProjectMedia[];
}) {
  const en = locale === "en";
  return (
    <div className="trackit-phones">
      {media.map((screen, index) => (
        <figure key={screen.src}>
          <a
            href={screen.src}
            aria-label={`${en ? "Enlarge" : "Ampliar"}: ${en ? screen.captionEn : screen.caption}`}
          >
            <Image
              src={screen.src}
              alt={en ? screen.altEn : screen.alt}
              width={446}
              height={index === 0 ? 933 : 934}
              sizes="(max-width: 720px) 40vw, 20vw"
            />
          </a>
          <figcaption>{en ? screen.captionEn : screen.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}
