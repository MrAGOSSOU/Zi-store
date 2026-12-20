'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus } from 'lucide-react';

interface FaqItem {
  id: number;
  question: string;
  answer: string;
}

export function FaqSection() {
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [openId, setOpenId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetch('/api/faqs')
      .then((res) => (res.ok ? res.json() : { faqs: [] }))
      .then((data) => {
        if (mounted && Array.isArray(data.faqs)) {
          setFaqs(data.faqs);
          if (data.faqs.length > 0) {
            setOpenId(data.faqs[0].id);
          }
        }
      })
      .catch(() => {
        if (mounted) setFaqs([]);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section id="faq" className="py-24 sm:py-28 bg-surface border-t border-beige/70">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="inline-flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-forest/65 mb-3">
            <span className="w-5 h-px bg-forest/35" aria-hidden="true" />
            <span>Questions fréquentes</span>
            <span className="w-5 h-px bg-forest/35" aria-hidden="true" />
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-medium text-forest leading-[1.08]">
            Tout savoir avant de commander
          </h2>
          <p className="mt-3 text-sm sm:text-base text-forest/70">
            Retrouvez les réponses claires sur nos kits, le paiement à la livraison et l’expédition
            au Bénin.
          </p>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-16 rounded-xl bg-ivory/75 border border-beige/60 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="border-t border-b border-beige divide-y divide-beige/85">
            {faqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    className="w-full py-6 flex items-center justify-between gap-6 text-left group"
                  >
                    <span className="font-serif text-xl sm:text-2xl font-medium text-forest group-hover:text-natural transition-colors">
                      {faq.question}
                    </span>
                    <span className="w-8 h-8 rounded-full border border-beige flex items-center justify-center text-forest shrink-0 group-hover:border-forest/40 transition-colors">
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <div className="pb-6 pr-10 text-sm sm:text-[15px] text-forest/75 leading-relaxed">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
