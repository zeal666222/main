'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

// From Uiverse.io by Tiagoadag - https://uiverse.io/Tiagoadag/cuddly-catfish-6
// MIT License, Copyright (c) Tiagoadag

const REVIEW_IMAGES = Array.from({ length: 13 }, (_, i) => `/images/reviews/cr=w_70,h_70,a_cc%20(${i + 1}).webp`);

export default function ReviewsSlideshow() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % REVIEW_IMAGES.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="section" style={{ overflow: 'hidden' }}>
      <div className="container">
        <div className="section-header">
          <span className="eyebrow center">Client Voices</span>
          <h2 className="display">Real reviews, <em>real relief</em></h2>
        </div>
        <div className="reviews-slideshow" style={{ position: 'relative', height: '320px', marginTop: '2rem' }}>
          {REVIEW_IMAGES.map((src, i) => {
            const offset = (i - active + REVIEW_IMAGES.length) % REVIEW_IMAGES.length;
            const isActive = offset === 0;
            const isNear = offset === 1 || offset === REVIEW_IMAGES.length - 1;
            return (
              <div
                key={i}
                className="review-card-uiverse"
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  transform: `translate(-50%, -50%) translateX(${(offset <= REVIEW_IMAGES.length / 2 ? offset : offset - REVIEW_IMAGES.length) * 220}px) scale(${isActive ? 1.1 : 0.85})`,
                  filter: isActive ? 'blur(0px)' : 'blur(4px)',
                  opacity: isActive ? 1 : isNear ? 0.5 : 0.2,
                  zIndex: isActive ? 10 : 1,
                  transition: 'all 0.6s ease'
                }}
              >
                <div className="card">
                  <div className="card2">
                    <Image src={src} alt={`Review ${i + 1}`} width={190} height={254} style={{ objectFit: 'cover', borderRadius: '20px' }} unoptimized />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <style jsx>{`
        .card {
          width: 190px;
          height: 254px;
          background-image: linear-gradient(163deg, #00ff75 0%, #3700ff 100%);
          border-radius: 20px;
          transition: all .3s;
        }
        .card2 {
          width: 190px;
          height: 254px;
          background-color: #1a1a1a;
          border-radius: 20px;
          transition: all .2s;
          overflow: hidden;
        }
        .card2:hover {
          transform: scale(0.98);
          border-radius: 20px;
        }
        .card:hover {
          box-shadow: 0px 0px 30px 1px rgba(0, 255, 117, 0.30);
        }
      `}</style>
    </section>
  );
}
