"use client";

import { useEffect, useRef, useState } from "react";
import { useMenu } from "@/lib/menu-context";
import { matchesQuery } from "@/lib/search";
import MenuSearch from "./MenuSearch";
import ProductCard from "./ProductCard";

export default function MenuSection() {
  // منو یک‌بار در layout از دیتابیس خوانده می‌شود و از طریق context به اینجا می‌رسد
  const { categories } = useMenu();
  // دسته‌های خالی به مشتری نشان داده نمی‌شوند
  const menu = categories.filter((c) => c.items.length > 0);

  const [query, setQuery] = useState("");
  const searching = query.trim() !== "";
  const results = searching
    ? menu.flatMap((c) =>
        c.items.filter((i) => matchesQuery(`${i.name} ${i.description}`, query)),
      )
    : [];

  const [active, setActive] = useState<string | null>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({
    isDown: false,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  });

  // دستهٔ فعال را بر اساس نزدیک‌ترین بخش به ابتدای ناحیهٔ قابل‌مشاهده تعیین می‌کنیم.
  // این روش برخلاف IntersectionObserver هنگام عبور سریع از بخش‌ها، دسته‌ای را جا نمی‌اندازد.
  useEffect(() => {
    if (menu.length === 0 || searching) return;

    const updateActiveCategory = () => {
      const sections = Array.from(
        document.querySelectorAll<HTMLElement>("[data-cat]"),
      );
      if (sections.length === 0) return;

      const activationLine = Math.min(Math.max(window.innerHeight * 0.6, 240), 520);
      let current = sections[0];

      for (const section of sections) {
        if (section.getBoundingClientRect().top <= activationLine) {
          current = section;
        } else {
          break;
        }
      }

      const id = current.getAttribute("data-cat");
      if (id) setActive(id);
    };

    updateActiveCategory();
    window.addEventListener("scroll", updateActiveCategory, { passive: true });
    window.addEventListener("resize", updateActiveCategory);
    return () => {
      window.removeEventListener("scroll", updateActiveCategory);
      window.removeEventListener("resize", updateActiveCategory);
    };
  }, [menu.length, searching]);

  // چیپ فعال را داخل نوار افقی در دید نگه می‌دارد
  useEffect(() => {
    const nav = navRef.current;
    if (!nav || !active) return;
    const chip = nav.querySelector<HTMLElement>(`[data-chip="${active}"]`);
    if (!chip) return;
    const target = chip.offsetLeft - nav.clientWidth / 2 + chip.clientWidth / 2;
    nav.scrollTo({ left: target, behavior: "smooth" });
  }, [active]);

  // جابه‌جایی با موس؛ در موبایل اسکرول لمسی خود مرورگر فعال می‌ماند
  const handleMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const nav = navRef.current;
    if (!nav) return;
    dragRef.current = {
      isDown: true,
      startX: event.clientX,
      startScrollLeft: nav.scrollLeft,
      moved: false,
    };
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const nav = navRef.current;
    if (!drag.isDown || !nav) return;
    const distance = event.clientX - drag.startX;
    if (Math.abs(distance) > 4) drag.moved = true;
    if (drag.moved) {
      event.preventDefault();
      nav.scrollLeft = drag.startScrollLeft - distance;
    }
  };

  const stopDragging = () => {
    dragRef.current.isDown = false;
  };

  const preventDragClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!dragRef.current.moved) return;
    event.preventDefault();
    event.stopPropagation();
    dragRef.current.moved = false;
  };

  return (
    <section id="menu" className="scroll-mt-20">
      <div className="px-4 pb-3 pt-5">
        <MenuSearch value={query} onChange={setQuery} />
      </div>


      {searching && (
        <div className="px-4 pb-10 pt-2">
          <p className="mb-3 text-sm text-muted">
            {results.length > 0
              ? `${results.length.toLocaleString("fa-IR")} نتیجه`
              : "غذایی با این نام پیدا نشد."}
          </p>
          <div className="grid gap-3">
            {results.map((item) => (
              <ProductCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      )}

      {/* نوار دسته‌بندی؛ بدون نوار اسکرول و قابل کشیدن با موس یا لمس */}
      {!searching && (
        <>
          <nav
            aria-label="دسته‌بندی منو"
            className="sticky top-16 z-20 border-b border-white/70 bg-white/85 shadow-[0_8px_24px_rgba(20,20,20,0.07)] backdrop-blur-xl"
          >
            <div
              ref={navRef}
              className="category-nav-track scrollbar-hidden flex cursor-grab select-none touch-pan-x gap-2 overflow-x-auto overscroll-x-contain px-4 py-3.5 active:cursor-grabbing"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={stopDragging}
              onMouseLeave={stopDragging}
              onClickCapture={preventDragClick}
              onDragStart={(event) => event.preventDefault()}
            >
              {menu.map((cat) => {
                const on = active === cat.id;
                return (
                  <a
                    key={cat.id}
                    href={`#cat-${cat.id}`}
                    data-chip={cat.id}
                    aria-current={on ? "true" : undefined}
                    draggable={false}
                    className={`shrink-0 rounded-full border px-4 py-2.5 text-sm font-bold transition-[transform,background-color,border-color,box-shadow] duration-300 ease-out ${
                      on
                        ? "border-brand bg-gradient-to-br from-brand to-brand-dark text-on-brand shadow-[0_5px_16px_rgba(214,64,43,0.28)] ring-2 ring-brand/10 -translate-y-0.5"
                        : "border-transparent bg-white text-foreground shadow-[0_2px_9px_rgba(20,20,20,0.06)] hover:-translate-y-0.5 hover:border-brand/20 hover:bg-brand-soft hover:shadow-md"
                    }`}
                  >
                    {cat.title}
                  </a>
                );
              })}
            </div>
          </nav>

          <div className="space-y-9 px-4 pb-10 pt-6">
            {menu.map((cat) => (
              <div
                key={cat.id}
                id={`cat-${cat.id}`}
                data-cat={cat.id}
                className="scroll-mt-36"
              >
                <div className="mb-3 flex items-center gap-2">
                  <span aria-hidden className="h-5 w-1.5 rounded-full bg-brand" />
                  <h2 className="text-xl font-extrabold">{cat.title}</h2>
                </div>
                <div className="grid gap-3">
                  {cat.items.map((item) => (
                    <ProductCard key={item.id} item={item} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
