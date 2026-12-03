import { useState, useEffect, useCallback } from "react";
import { X, ChevronLeft, ChevronRight, ArrowLeft, Image as ImageIcon } from "lucide-react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { SEO } from "./SEO";
import {
  getPublishedAlbumsWithImages,
  getPublishedGalleryImages,
  type AlbumWithImages,
} from "../services/gallery";
import type { GalleryImage } from "../types/supabase";
import { GALLERY_ITEMS } from "../data/gallery";
import type { GalleryItem } from "../types";

function staticToGalleryImage(s: GalleryItem): GalleryImage {
  return {
    id: s.id,
    album_id: null,
    image_url: s.image,
    storage_path: null,
    title: s.title,
    caption: s.caption ?? null,
    category: s.category,
    date: s.date,
    featured: false,
    sort_order: 0,
    created_at: "",
  };
}

function normalizeGalleryImage(img: GalleryImage): GalleryImage {
  if (img.image_url && img.image_url.trim() !== "") return img;
  const match = GALLERY_ITEMS.find(
    (g) => g.id === img.id || g.title?.toLowerCase().trim() === img.title?.toLowerCase().trim()
  );
  return {
    ...img,
    image_url: match?.image || "/assets/events/the-one.jpg",
  };
}

interface LightboxProps {
  images: GalleryImage[];
  initialIndex: number;
  onClose: () => void;
}

const Lightbox: React.FC<LightboxProps> = ({ images, initialIndex, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  const prev = useCallback(() => {
    setCurrentIndex((i) => (i === 0 ? images.length - 1 : i - 1));
  }, [images.length]);

  const next = useCallback(() => {
    setCurrentIndex((i) => (i === images.length - 1 ? 0 : i + 1));
  }, [images.length]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, prev, next]);

  const photo = images[currentIndex];
  if (!photo) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#040812]/95">
      <button
        type="button"
        onClick={onClose}
        className="absolute top-4 right-4 z-20 p-2 border border-[rgba(245,241,232,0.12)] bg-[#07111F] text-[#F5F1E8] hover:border-[#C9A961] hover:text-[#C9A961] cursor-pointer"
        aria-label="Close lightbox"
      >
        <X className="w-5 h-5" />
      </button>

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            className="absolute left-3 sm:left-6 z-20 p-2.5 border border-[rgba(245,241,232,0.12)] bg-[#07111F] text-[#F5F1E8] hover:border-[#C9A961] hover:text-[#C9A961] cursor-pointer"
            aria-label="Previous photograph"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={next}
            className="absolute right-3 sm:right-6 z-20 p-2.5 border border-[rgba(245,241,232,0.12)] bg-[#07111F] text-[#F5F1E8] hover:border-[#C9A961] hover:text-[#C9A961] cursor-pointer"
            aria-label="Next photograph"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      <div className="max-w-4xl w-full flex flex-col items-center space-y-4">
        <div className="w-full max-h-[75vh] bg-[#040812] border border-[rgba(245,241,232,0.12)] flex items-center justify-center overflow-hidden">
          <img
            src={photo.image_url}
            alt={photo.title ?? "Gallery photo"}
            className="max-h-[75vh] w-auto max-w-full object-contain"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = "/assets/events/the-one.jpg";
            }}
          />
        </div>
        <div className="text-center space-y-1 max-w-xl px-4">
          <p className="font-nav text-[11px] uppercase tracking-[0.12em] text-[#C9A961]">
            {photo.category}
            {photo.date ? ` · ${photo.date}` : ""}
          </p>
          {photo.title && (
            <h3 className="font-display text-xl text-[#F5F1E8]">{photo.title}</h3>
          )}
          {photo.caption && (
            <p className="text-sm text-[#8E9DAE]">{photo.caption}</p>
          )}
          {images.length > 1 && (
            <p className="font-nav text-xs text-[#8E9DAE]">
              {currentIndex + 1} / {images.length}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

function buildFallbackAlbums(photos: GalleryImage[]): AlbumWithImages[] {
  const groups = new Map<string, GalleryImage[]>();
  for (const photo of photos) {
    const key = (photo.category || "CLUB ARCHIVE").trim().toUpperCase();
    const bucket = groups.get(key) || [];
    bucket.push(photo);
    groups.set(key, bucket);
  }
  return Array.from(groups.entries()).map(([category, images]) => ({
    id: `album-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    name: category.charAt(0) + category.slice(1).toLowerCase(),
    slug: category.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    description: `${images.length} archived photograph${images.length === 1 ? "" : "s"} from Rotaract LIA ${category.toLowerCase()}.`,
    cover_image_url: images[0]?.image_url ?? null,
    event_id: null,
    sort_order: 0,
    published: true,
    created_at: "",
    updated_at: "",
    images,
  }));
}

export const GalleryPage = () => {
  const [albums, setAlbums] = useState<AlbumWithImages[]>([]);
  const [allPhotos, setAllPhotos] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"all" | "albums">("albums");
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [lightboxPhotos, setLightboxPhotos] = useState<GalleryImage[]>([]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const [albumData, flatImages] = await Promise.all([
          getPublishedAlbumsWithImages(),
          getPublishedGalleryImages(),
        ]);
        if (!mounted) return;
        const normalizedAlbums = albumData.map((album) => ({
          ...album,
          images: album.images.map(normalizeGalleryImage),
        }));
        const normalizedFlat = flatImages.map(normalizeGalleryImage);
        const photos =
          normalizedFlat.length > 0
            ? normalizedFlat
            : GALLERY_ITEMS.map(staticToGalleryImage);
        setAllPhotos(photos);
        setAlbums(
          normalizedAlbums.length > 0 ? normalizedAlbums : buildFallbackAlbums(photos)
        );
      } catch {
        if (mounted) {
          const fallbackPhotos = GALLERY_ITEMS.map(staticToGalleryImage);
          setAllPhotos(fallbackPhotos);
          setAlbums(buildFallbackAlbums(fallbackPhotos));
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const allCategories = [
    "ALL",
    ...Array.from(new Set(allPhotos.map((p) => p.category).filter(Boolean))),
  ];
  const filteredAllPhotos =
    activeCategory === "ALL"
      ? allPhotos
      : allPhotos.filter((p) => p.category === activeCategory);

  const openLightbox = (photos: GalleryImage[], idx: number) => {
    setLightboxPhotos(photos);
    setLightboxIndex(idx);
  };

  return (
    <div className="min-h-screen bg-[#07111F] text-[#F5F1E8] flex flex-col">
      <SEO
        title="Gallery | Rotaract Club of Lead India Ahead"
        description="Photo archive of events, community service projects, and leadership moments of the Rotaract Club of Lead India Ahead."
        canonicalPath="/gallery"
      />

      <Navbar />

      <main id="main-content" className="flex-grow pt-24 sm:pt-28 pb-20">
        <section className="py-12 md:py-16 border-b border-[rgba(245,241,232,0.12)]">
          <div className="max-w-[1200px] mx-auto px-6 space-y-4">
            <p className="font-nav text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A961]">
              Visual Archive
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#F5F1E8]">
              Photo <em className="italic font-normal">gallery</em>
            </h1>
            <p className="max-w-2xl text-base text-[#8E9DAE] leading-relaxed">
              Moments from installations, grassroots sports championships, health drives, and
              fellowship gatherings.
            </p>

            {/* View Toggle */}
            <div className="pt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setViewMode("albums");
                  setSelectedAlbumId(null);
                }}
                className={`px-5 py-2.5 font-nav text-xs font-semibold uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
                  viewMode === "albums"
                    ? "bg-[#C9A961] text-[#07111F] border-[#C9A961]"
                    : "bg-[#152A4A] text-[#F5F1E8] border-[rgba(245,241,232,0.12)] hover:border-[#C9A961]"
                }`}
              >
                Albums ({albums.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewMode("all");
                  setSelectedAlbumId(null);
                }}
                className={`px-5 py-2.5 font-nav text-xs font-semibold uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
                  viewMode === "all"
                    ? "bg-[#C9A961] text-[#07111F] border-[#C9A961]"
                    : "bg-[#152A4A] text-[#F5F1E8] border-[rgba(245,241,232,0.12)] hover:border-[#C9A961]"
                }`}
              >
                All Photos ({allPhotos.length})
              </button>
            </div>
          </div>
        </section>

        <section className="py-16 md:py-24">
          <div className="max-w-[1200px] mx-auto px-6">
            {loading ? (
              <div className="py-16 text-center text-sm text-[#8E9DAE]">Loading gallery…</div>
            ) : viewMode === "albums" && !selectedAlbumId ? (
              albums.length === 0 ? (
                <div className="bg-[#0E1F38] border border-[rgba(245,241,232,0.12)] p-10 space-y-4">
                  <h2 className="font-display text-2xl font-semibold text-[#F5F1E8]">
                    No albums published yet
                  </h2>
                  <p className="text-sm text-[#8E9DAE] max-w-xl">
                    Albums curated in the admin CMS will appear here. Browse all archived club
                    photographs in the All Photos tab.
                  </p>
                  <button
                    type="button"
                    onClick={() => setViewMode("all")}
                    className="lia-btn-outline px-5 py-2.5 text-xs cursor-pointer"
                  >
                    View All Photos →
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {albums.map((album) => {
                    const cover =
                      album.cover_image_url ?? album.images[0]?.image_url ?? null;
                    return (
                      <article
                        key={album.id}
                        onClick={() => setSelectedAlbumId(album.id)}
                        className="group bg-[#152A4A] border border-[rgba(245,241,232,0.12)] hover:border-[#C9A961] transition-colors cursor-pointer flex flex-col justify-between"
                      >
                        <div className="aspect-[16/10] bg-[#040812] overflow-hidden border-b border-[rgba(245,241,232,0.12)]">
                          {cover ? (
                            <img
                              src={cover}
                              alt={album.name}
                              className="w-full h-full object-cover object-center"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <ImageIcon className="w-10 h-10 text-[#8E9DAE]" />
                            </div>
                          )}
                        </div>
                        <div className="p-5 space-y-2">
                          <span className="font-nav text-[11px] uppercase tracking-[0.1em] text-[#C9A961]">
                            {album.images.length} photo{album.images.length === 1 ? "" : "s"}
                          </span>
                          <h2 className="font-display text-xl font-semibold text-[#F5F1E8] group-hover:text-[#C9A961] transition-colors">
                            {album.name}
                          </h2>
                          {album.description && (
                            <p className="text-sm text-[#8E9DAE] line-clamp-2">
                              {album.description}
                            </p>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )
            ) : viewMode === "albums" && selectedAlbumId ? (
              (() => {
                const album = albums.find((a) => a.id === selectedAlbumId);
                if (!album) return null;
                return (
                  <div className="space-y-8">
                    <button
                      type="button"
                      onClick={() => setSelectedAlbumId(null)}
                      className="inline-flex items-center gap-2 font-nav text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A961] hover:text-[#A88842] cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>All Albums</span>
                    </button>

                    <div className="space-y-2">
                      <h2 className="font-display text-3xl font-semibold text-[#F5F1E8]">
                        {album.name}
                      </h2>
                      {album.description && (
                        <p className="text-sm text-[#8E9DAE] max-w-2xl">{album.description}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {album.images.map((photo, idx) => (
                        <div
                          key={photo.id}
                          onClick={() => openLightbox(album.images, idx)}
                          className="group bg-[#152A4A] border border-[rgba(245,241,232,0.12)] hover:border-[#C9A961] transition-colors cursor-pointer"
                        >
                          <div className="aspect-[16/10] bg-[#040812] overflow-hidden">
                            <img
                              src={photo.image_url}
                              alt={photo.title ?? album.name}
                              className="w-full h-full object-cover object-center"
                            />
                          </div>
                          {(photo.title || photo.date) && (
                            <div className="p-4 space-y-1">
                              {photo.date && (
                                <p className="font-nav text-[11px] uppercase tracking-[0.1em] text-[#C9A961]">
                                  {photo.date}
                                </p>
                              )}
                              {photo.title && (
                                <h3 className="font-display text-base font-semibold text-[#F5F1E8]">
                                  {photo.title}
                                </h3>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="space-y-8">
                {allCategories.length > 1 && (
                  <div className="flex flex-wrap gap-2">
                    {allCategories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setActiveCategory(cat)}
                        className={`px-4 py-2 font-nav text-xs font-semibold uppercase tracking-[0.1em] border transition-colors cursor-pointer ${
                          activeCategory === cat
                            ? "bg-[#C9A961] text-[#07111F] border-[#C9A961]"
                            : "bg-[#152A4A] text-[#F5F1E8] border-[rgba(245,241,232,0.12)] hover:border-[#C9A961]"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredAllPhotos.map((photo, idx) => (
                    <article
                      key={photo.id}
                      onClick={() => openLightbox(filteredAllPhotos, idx)}
                      className="group bg-[#152A4A] border border-[rgba(245,241,232,0.12)] hover:border-[#C9A961] transition-colors cursor-pointer"
                    >
                      <div className="aspect-[16/10] bg-[#040812] overflow-hidden border-b border-[rgba(245,241,232,0.12)]">
                        <img
                          src={photo.image_url}
                          alt={photo.title ?? "Gallery photo"}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = "/assets/events/the-one.jpg";
                          }}
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                      <div className="p-5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-nav text-[11px] font-semibold uppercase tracking-[0.1em] text-[#C9A961]">
                            {photo.category}
                          </span>
                          {photo.date && (
                            <span className="font-nav text-[11px] text-[#8E9DAE]">
                              {photo.date}
                            </span>
                          )}
                        </div>
                        {photo.title && (
                          <h2 className="font-display text-lg font-semibold text-[#F5F1E8] group-hover:text-[#C9A961] transition-colors">
                            {photo.title}
                          </h2>
                        )}
                        {photo.caption && (
                          <p className="text-xs text-[#8E9DAE] line-clamp-2">{photo.caption}</p>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />

      {lightboxIndex !== null && lightboxPhotos.length > 0 && (
        <Lightbox
          images={lightboxPhotos}
          initialIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </div>
  );
};
