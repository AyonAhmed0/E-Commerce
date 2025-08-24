import { Button } from "@/components/ui/button";

export default function HeroSection() {
  return (
    <section className="gradient-primary text-white py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="hero-title">
            Discover Amazing Products
          </h1>
          <p className="text-xl md:text-2xl mb-8 opacity-90" data-testid="hero-subtitle">
            Quality items for your lifestyle
          </p>
          <Button
            size="lg"
            className="bg-white text-primary hover:bg-gray-100 font-semibold px-8 py-3"
            data-testid="hero-cta"
            onClick={() => {
              document.getElementById("featured-products")?.scrollIntoView({
                behavior: "smooth"
              });
            }}
          >
            Shop Now
          </Button>
        </div>
      </div>
    </section>
  );
}
