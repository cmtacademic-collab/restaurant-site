import { menu } from "@/data/menu";
import ProductCard from "./ProductCard";

export default function MenuSection() {
  return (
    <section id="menu" className="scroll-mt-20">
      {/* نوار دسته‌بندی؛ هنگام اسکرول بالای صفحه می‌چسبد */}
      <nav
        aria-label="دسته‌بندی منو"
        className="sticky top-16 z-20 border-b border-border bg-white/95 backdrop-blur"
      >
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-3">
          {menu.map((cat) => (
            <a
              key={cat.id}
              href={`#cat-${cat.id}`}
              className="shrink-0 rounded-full border border-border px-4 py-1.5 text-sm font-medium transition hover:border-brand hover:text-brand"
            >
              {cat.title}
            </a>
          ))}
        </div>
      </nav>

      <div className="mx-auto max-w-6xl space-y-10 px-4 py-8">
        {menu.map((cat) => (
          <div key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-36">
            <h2 className="mb-4 text-xl font-extrabold">{cat.title}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {cat.items.map((item) => (
                <ProductCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
