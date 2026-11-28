import { usePublicLanguage } from "../../context/PublicLanguageContext";
import EventCard from "../shared/EventCard";
import video1 from "../../assets/video1.mp4";
import image1 from "../../assets/image1.jpg";
import image2 from "../../assets/image2.jpg";
import image3 from "../../assets/image3.jpg";
import image4 from "../../assets/image4.jpg";
import image5 from "../../assets/image5.jpg";
import image6 from "../../assets/image6.jpg";
import image7 from "../../assets/image7.jpg";
import image8 from "../../assets/image8.jpg";

const GALLERY_MEDIA = [
  { id: "g1", videoUrl: video1, imageUrl: image1 },
  { id: "g2", imageUrl: image2 },
  { id: "g3", imageUrl: image3 },
  { id: "g4", imageUrl: image4 },
  { id: "g5", imageUrl: image5 },
  { id: "g6", imageUrl: image6 },
  { id: "g7", imageUrl: image7 },
  { id: "g8", imageUrl: image8 },
];

export default function GalleryPage() {
  const { tp } = usePublicLanguage();

  const headingText = tp("galleryTitle");
  const subtitleText = tp("gallerySubtitle");
  const translatedItems = tp("galleryItems");
  const items = Array.isArray(translatedItems) ? translatedItems : [];

  return (
    <main
      className="gk-page w-full min-w-0 max-w-full overflow-x-clip px-4 py-8 sm:px-8 sm:py-10"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="min-w-0 max-w-full space-y-2 text-center">
          <h1 className="gk-page-title w-full min-w-0 max-w-full break-words">
            {headingText && headingText !== "galleryTitle"
              ? headingText
              : "Catering Gallery"}
          </h1>
          {subtitleText && subtitleText !== "gallerySubtitle" && (
            <p className="mx-auto max-w-2xl text-sm leading-relaxed break-words">
              {subtitleText}
            </p>
          )}
        </div>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {GALLERY_MEDIA.map((media, idx) => {
            const item = items[idx] || {};

            return (
              <EventCard
                key={media.id}
                id={media.id}
                variant="gallery"
                title={item.title || ""}
                caption={item.caption || ""}
                imageUrl={media.imageUrl}
                videoUrl={media.videoUrl}
              />
            );
          })}
        </section>
      </div>
    </main>
  );
}