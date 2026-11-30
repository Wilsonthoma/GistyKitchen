import { useState } from "react";
import { usePublicLanguage } from "../../context/PublicLanguageContext";
import EventCard from "../shared/EventCard";
import video1 from "../../assets/video1.mp4";
import image1 from "../../assets/image1.jpg";
import image2 from "../../assets/image2.jpg";
import image3 from "../../assets/image3.jpg";
import image4 from "../../assets/image4.jpg";

const BLOG_MEDIA = [
  { id: "b1", videoUrl: video1, imageUrl: image1 },
  { id: "b2", imageUrl: image2 },
  { id: "b3", imageUrl: image3 },
  { id: "b4", imageUrl: image4 },
];

const EXTRA_BLOG_POSTS = {
  en: [
    {
      title: "Timing Tea Breaks & Buffet Lines for Smooth Events",
      summary:
        "Practical pacing for guest arrival, warm dish replenishment, and service flow without bottlenecks.",
    },
    {
      title: "Pairing Kenyan Classics with Balanced Accompaniments",
      summary:
        "How staples like pilau, chapati, grilled meats, and fresh greens come together for varied guest tastes.",
    },
  ],
  sw: [
    {
      title: "Kupanga Muda wa Chai na Bafe Bila Msongamano",
      summary:
        "Mpangilio mzuri wa kuwasili kwa wageni, kuongeza chakula cha moto, na huduma ya haraka bila foleni ndefu.",
    },
    {
      title: "Kuunganisha Vyakula vya Kenya na Viambatanisho Bora",
      summary:
        "Jinsi pilau, chapati, nyama choma, na mboga vibichi zinavyokidhi ladha tofauti za wageni.",
    },
  ],
};

export default function BlogPage({ onBookInquiry, onNavigate }) {
  const { publicLang, tp } = usePublicLanguage();
  const [selectedPostIndex, setSelectedPostIndex] = useState(0);

  const heading = tp("blogTitle");
  const basePosts = Array.isArray(tp("blogPosts")) ? tp("blogPosts") : [];
  const extraPosts = EXTRA_BLOG_POSTS[publicLang] || EXTRA_BLOG_POSTS.en;
  const posts = [...basePosts, ...extraPosts];

  const activePost = posts[selectedPostIndex] || posts[0];

  function handleInquiryFromPost(topicTitle) {
    if (typeof onBookInquiry === "function") {
      onBookInquiry(topicTitle);
      return;
    }
    if (typeof onNavigate === "function") {
      onNavigate("contact");
    }
  }

  return (
    <main
      className="gk-page w-full min-w-0 max-w-full overflow-x-clip px-4 py-8 sm:px-8 sm:py-10"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="min-w-0 max-w-full space-y-2 text-center">
          <h1 className="gk-page-title w-full min-w-0 max-w-full break-words">
            {heading && heading !== "blogTitle"
              ? heading
              : "Planning Tips & Catering Stories"}
          </h1>
        </header>

        <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {posts.map((post, idx) => {
            const media = BLOG_MEDIA[idx % BLOG_MEDIA.length];
            const isSelected = idx === selectedPostIndex;

            return (
              <article
                key={`${media.id}-${idx}`}
                className="flex h-full min-w-0 max-w-full flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <EventCard
                    id={media.id}
                    variant="event"
                    title={post.title}
                    caption={post.summary}
                    imageUrl={media.imageUrl}
                    videoUrl={media.videoUrl}
                  />

                  <div className="gk-surface-card min-w-0 max-w-full space-y-2 p-5">
                    <h2 className="text-lg font-bold leading-snug break-words">
                      {post.title}
                    </h2>
                    <p className="text-sm leading-relaxed break-words">
                      {post.summary}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedPostIndex(idx)}
                    className={`gk-btn ${isSelected ? "gk-btn-red" : ""}`}
                  >
                    {publicLang === "sw" ? "Soma Zaidi" : "Read Note"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInquiryFromPost(post.title)}
                    className="gk-btn gk-btn-red"
                  >
                    {tp("homeRequestQuote") !== "homeRequestQuote"
                      ? tp("homeRequestQuote")
                      : "Request Quote"}
                  </button>
                </div>
              </article>
            );
          })}
        </section>

        {activePost && (
          <section className="gk-surface-card min-w-0 max-w-full space-y-3 p-6">
            <h2 className="text-xl font-bold break-words">
              {activePost.title}
            </h2>
            <p className="text-sm leading-relaxed break-words">
              {activePost.summary}
            </p>
            <div>
              <button
                type="button"
                onClick={() => handleInquiryFromPost(activePost.title)}
                className="gk-btn gk-btn-red"
              >
                {tp("homeBookCta") !== "homeBookCta"
                  ? tp("homeBookCta")
                  : "Book Your Event"}
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}