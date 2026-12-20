'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, MessageCircle, Quote, Star } from 'lucide-react';
import { BRAND } from '@/data/products';

interface TestimonialItem {
  id: number;
  customer_name: string;
  city: string | null;
  rating: number | null;
  quote: string;
  photo_url: string | null;
}

export function TestimonialsSection() {
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetch('/api/testimonials')
      .then((res) => (res.ok ? res.json() : { testimonials: [] }))
      .then((data) => {
        if (mounted && Array.isArray(data.testimonials)) {
          setTestimonials(data.testimonials);
        }
      })
      .catch(() => {
        if (mounted) setTestimonials([]);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (paused || testimonials.length <= 1) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % testimonials.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, [paused, testimonials.length]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % testimonials.length);
  };

  const current = testimonials[activeIndex];

  return (
    <section id="temoignages" className="py-20 sm:py-24 bg-mineral border-t border-forest/10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-2 rounded-full bg-sagelight px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-forest mb-4">
            Retours authentiques
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest leading-tight">
            La parole à nos clientes
          </h2>
          <p className="mt-3 text-base text-forest/75">
            Nous publions exclusivement les avis authentiques et vérifiés partagés par notre
            communauté ZI STORE.
          </p>
        </div>

        {loading ? (
          <div className="rounded-2xl bg-surface border border-forest/10 p-10 text-center text-sm text-forest/60">
            Chargement des avis vérifiés...
          </div>
        ) : testimonials.length === 0 ? (
          /* Aucun faux témoignage : invitation transparente à partager un avis réel */
          <div className="rounded-2xl bg-surface border border-forest/10 p-8 sm:p-12 text-center shadow-botanical">
            <div className="w-14 h-14 rounded-full bg-sagelight text-forest mx-auto flex items-center justify-center mb-5">
              <Quote className="w-6 h-6 text-forest" />
            </div>
            <h3 className="font-serif text-2xl font-semibold text-forest">
              Vous utilisez déjà un kit ZI STORE ?
            </h3>
            <p className="mt-3 text-sm sm:text-base text-forest/75 max-w-xl mx-auto leading-relaxed">
              Par souci d’authenticité, nous n’affichons aucun avis fictif. Partagez votre retour
              réel avec notre équipe sur WhatsApp afin qu’il soit vérifié puis publié dans cet
              espace.
            </p>
            <div className="mt-7">
              <a
                href={`https://wa.me/${BRAND.whatsappWaMe}?text=${encodeURIComponent(
                  'Bonjour ZI STORE, je souhaite partager mon avis authentique sur mon kit :'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-forest text-ivory px-7 py-3.5 text-sm font-semibold hover:bg-deep transition-colors shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                Partager mon avis sur WhatsApp
              </a>
            </div>
          </div>
        ) : (
          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="relative rounded-2xl bg-surface border border-forest/10 p-8 sm:p-12 shadow-botanical"
          >
            <Quote className="w-10 h-10 text-sage/40 mb-4" aria-hidden="true" />

            <AnimatePresence mode="wait">
              {current && (
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  {typeof current.rating === 'number' && current.rating > 0 && (
                    <div
                      className="flex items-center gap-1 mb-4"
                      aria-label={`Note ${current.rating} sur 5`}
                    >
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < (current.rating ?? 0)
                              ? 'text-natural fill-natural'
                              : 'text-sage/40'
                          }`}
                        />
                      ))}
                    </div>
                  )}

                  <blockquote className="font-serif text-xl sm:text-2xl text-forest leading-relaxed">
                    « {current.quote} »
                  </blockquote>

                  <div className="mt-6 flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-forest text-white font-serif font-semibold flex items-center justify-center text-base">
                      {current.customer_name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-forest">{current.customer_name}</p>
                      <p className="text-xs text-forest/65">
                        {current.city ? `${current.city} · ` : ''}Avis vérifié ZI STORE
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {testimonials.length > 1 && (
              <div className="mt-8 pt-6 border-t border-sage/25 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {testimonials.map((t, idx) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Voir le témoignage ${idx + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === activeIndex ? 'w-7 bg-forest' : 'w-2 bg-sage/45 hover:bg-natural'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Témoignage précédent"
                    className="p-2.5 rounded-full bg-white border border-sage/35 text-forest hover:bg-forest hover:text-white transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Témoignage suivant"
                    className="p-2.5 rounded-full bg-white border border-sage/35 text-forest hover:bg-forest hover:text-white transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
