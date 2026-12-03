'use client';

import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import type { Swiper as SwiperInstance } from 'swiper';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { BookCard } from './BookCard';
import type { Book } from '@/lib/types';

interface FeaturedSwiperProps {
  books: Book[];
}

export function FeaturedSwiper({ books }: FeaturedSwiperProps) {
  const swiperRef = useRef<SwiperInstance | null>(null);

  if (!books.length) {
    return null;
  }

  return (
    <div className="relative">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-accent">
            Curated Showcase
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-base-content headline-balance">
            Featured Volumes
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => swiperRef.current?.slidePrev()}
            aria-label="Previous featured books"
            className="btn btn-sm btn-outline border-base-300 text-base-content hover:border-primary hover:bg-primary hover:text-primary-content"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => swiperRef.current?.slideNext()}
            aria-label="Next featured books"
            className="btn btn-sm btn-outline border-base-300 text-base-content hover:border-primary hover:bg-primary hover:text-primary-content"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <Swiper
        modules={[Navigation, Pagination, Autoplay]}
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
        }}
        spaceBetween={24}
        slidesPerView={1}
        pagination={{ clickable: true }}
        autoplay={{ delay: 5500, disableOnInteraction: true }}
        breakpoints={{
          640: { slidesPerView: 2 },
          1024: { slidesPerView: 3 },
        }}
        className="booknook-swiper pb-12"
      >
        {books.map((book) => (
          <SwiperSlide key={book._id} className="h-auto">
            <BookCard book={book} />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
