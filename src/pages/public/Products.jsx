const Products = () => {
  const products = [
    {
      id: 1,
      name: 'Standard 48x40 Pallets',
      description: 'Industry-standard pallets perfect for most shipping and storage needs. Made from high-quality hardwood.',
      image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&h=400&fit=crop',
      features: ['48" x 40" standard size', 'Hardwood construction', 'Weight capacity: 2,500 lbs', 'ISPM 15 compliant']
    },
    {
      id: 2,
      name: 'Custom Size Pallets',
      description: 'Pallets made to your exact specifications. Perfect for unique product dimensions or specialized requirements.',
      image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&h=400&fit=crop',
      features: ['Any size available', 'Custom design options', 'Various wood types', 'Quick turnaround']
    },
    {
      id: 3,
      name: 'Recycled Pallets',
      description: 'Eco-friendly recycled pallets that are inspected, repaired, and ready for reuse. Cost-effective and sustainable.',
      image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&h=400&fit=crop',
      features: ['Environmentally friendly', 'Cost-effective', 'Quality inspected', 'Various sizes available']
    },
    {
      id: 4,
      name: 'Export Pallets',
      description: 'ISPM 15 heat-treated pallets certified for international shipping. Meets all export requirements.',
      image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&h=400&fit=crop',
      features: ['ISPM 15 certified', 'Heat treated', 'Export ready', 'Documentation included']
    },
    {
      id: 5,
      name: 'Heavy-Duty Pallets',
      description: 'Extra-strength pallets designed for heavy loads. Ideal for industrial applications and heavy machinery.',
      image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&h=400&fit=crop',
      features: ['High weight capacity', 'Reinforced construction', 'Durable materials', 'Long-lasting']
    },
    {
      id: 6,
      name: 'Plastic Pallets',
      description: 'Hygienic, durable plastic pallets perfect for food industry and clean room environments.',
      image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&h=400&fit=crop',
      features: ['Easy to clean', 'Hygienic', 'Weather resistant', 'Reusable']
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Our Products</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          We offer a comprehensive range of pallet solutions to meet your business needs. 
          From standard sizes to custom designs, we have the perfect pallet for you.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {products.map((product) => (
          <div key={product.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-64 object-cover"
            />
            <div className="p-6">
              <h3 className="text-2xl font-semibold mb-3">{product.name}</h3>
              <p className="text-gray-600 mb-4">{product.description}</p>
              <ul className="space-y-2 mb-4">
                {product.features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-green-500 mr-2">✓</span>
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>
              <a
                href="/contact"
                className="inline-block w-full text-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Request Quote
              </a>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 bg-blue-50 rounded-lg p-8 text-center">
        <h2 className="text-2xl font-semibold mb-4">Need a Custom Solution?</h2>
        <p className="text-gray-700 mb-6">
          We specialize in creating custom pallets tailored to your specific requirements. 
          Contact us to discuss your needs and get a personalized quote.
        </p>
        <a
          href="/contact"
          className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
        >
          Contact Us Today
        </a>
      </div>
    </div>
  );
};

export default Products;

