"use client";

import { motion } from "framer-motion";
import { ArrowRight, ShoppingBasket } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Autoplay, EffectFade, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/pagination";

const slides = [
  {
    subtitle: "FRESHNESS DELIVERED",
    title: "Fresh Groceries,",
    highlight: "Happy Living.",
    description:
      "Discover fresh fruits, vegetables, and everyday essentials delivered straight to your doorstep.",
    image: "/images/hero/hero-1.png",
    button: "Shop Now",
  },
  {
    subtitle: "HEALTHY FOOD, HEALTHY LIFE",
    title: "Eat Fresh,",
    highlight: "Live Better.",
    description:
      "Choose from quality groceries and farm-fresh products at prices you'll love.",
    image: "/images/hero/hero-2.png",
    button: "Explore Products",
  },
  {
    subtitle: "GROCERY SHOPPING MADE EASY",
    title: "Your Daily Needs,",
    highlight: "One Basket.",
    description:
      "Shop your favorite groceries online and enjoy convenient, reliable home delivery.",
    image: "/images/hero/hero-3.png",
    button: "Start Shopping",
  },
];

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function HeroSection() {
  const isMounted = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

  return (
    <section
      id="hero"
      className="relative scroll-mt-2 overflow-hidden bg-green-50/80 dark:bg-green-950/10">
      {isMounted ? (
        <Swiper
          modules={[Autoplay, EffectFade, Pagination]}
          effect="fade"
          autoplay={{
            delay: 5000,
            disableOnInteraction: false,
          }}
          pagination={{ clickable: true }}
          loop
          className="hero-swiper">
          {slides.map((slide, index) => (
            <SwiperSlide key={slide.title}>
              <div className="relative min-h-[560px] md:min-h-[640px]">
                <Image
                  src={slide.image}
                  alt="Fresh groceries"
                  fill
                  priority={index === 0}
                  className="object-cover"
                  sizes="100vw"
                />

                <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/50 to-black/10" />

                <div className="relative z-10 mx-auto flex min-h-[560px] max-w-7xl items-center px-5 py-10 sm:px-8 md:min-h-[620px]">
                  <motion.div
                    key={slide.title}
                    initial={{ opacity: 0, y: 35 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="max-w-2xl text-white">
                    <span className="mb-5 inline-block rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold tracking-[0.2em] backdrop-blur-sm">
                      {slide.subtitle}
                    </span>

                    <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl md:text-6xl lg:text-7xl">
                      {slide.title}
                      <span className="block text-green-400">
                        {slide.highlight}
                      </span>
                    </h1>

                    <p className="mt-6 max-w-xl text-base leading-7 text-white/85 sm:text-lg">
                      {slide.description}
                    </p>

                    <Link
                      href="/shop"
                      className="mt-9 inline-flex items-center gap-3 rounded-full bg-green-600 px-7 py-4 font-semibold text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-green-700 hover:shadow-xl">
                      <ShoppingBasket size={20} />
                      {slide.button}
                      <ArrowRight size={18} />
                    </Link>
                  </motion.div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      ) : (
        <div className="min-h-[560px] md:min-h-[640px]" />
      )}
    </section>
  );
}
