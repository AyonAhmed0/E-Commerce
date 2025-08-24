export default function CategorySection() {
  const categories = [
    {
      name: "Electronics",
      image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      alt: "Modern electronics store interior with displays"
    },
    {
      name: "Fashion",
      image: "https://images.unsplash.com/photo-1445205170230-053b83016050?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      alt: "Fashion clothing rack with stylish garments"
    },
    {
      name: "Home & Decor",
      image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      alt: "Modern home interior with decorative items"
    }
  ];

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold text-center mb-12" data-testid="categories-title">
          Shop by Category
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {categories.map((category) => (
            <div
              key={category.name}
              className="group cursor-pointer"
              data-testid={`category-${category.name.toLowerCase().replace(' & ', '-')}`}
            >
              <div className="relative overflow-hidden rounded-lg">
                <img
                  src={category.image}
                  alt={category.alt}
                  className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <h3 className="text-xl font-semibold mt-4 text-center" data-testid={`category-name-${category.name.toLowerCase().replace(' & ', '-')}`}>
                {category.name}
              </h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
