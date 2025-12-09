const About = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white rounded-lg shadow-lg p-8 md:p-12">
        <h1 className="text-4xl font-bold mb-8">About A2Z Pallets</h1>
        
        <div className="prose max-w-none">
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Our Story</h2>
            <p className="text-gray-700 mb-4 leading-relaxed">
              A2Z Pallets has been a trusted name in the pallet manufacturing industry for over 
              two decades. We started with a simple mission: to provide businesses with high-quality, 
              reliable wooden pallets that meet the highest standards of durability and performance.
            </p>
            <p className="text-gray-700 mb-4 leading-relaxed">
              What began as a small family-owned operation has grown into a leading supplier of 
              pallet solutions, serving businesses across various industries including logistics, 
              manufacturing, retail, and distribution.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Our Mission</h2>
            <p className="text-gray-700 mb-4 leading-relaxed">
              At A2Z Pallets, we are committed to delivering exceptional value through:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 mb-4">
              <li>Premium quality materials and craftsmanship</li>
              <li>Custom solutions tailored to your specific needs</li>
              <li>Competitive pricing without compromising on quality</li>
              <li>Reliable service and on-time delivery</li>
              <li>Sustainable practices and environmental responsibility</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Why Choose Us</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-xl font-semibold mb-2">Quality Assurance</h3>
                <p className="text-gray-700">
                  Every pallet undergoes rigorous quality inspection to ensure it meets our 
                  high standards for strength, durability, and safety.
                </p>
              </div>
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-xl font-semibold mb-2">Expert Team</h3>
                <p className="text-gray-700">
                  Our experienced team understands the unique needs of different industries 
                  and can provide expert guidance on the best pallet solutions.
                </p>
              </div>
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-xl font-semibold mb-2">Customer Service</h3>
                <p className="text-gray-700">
                  We pride ourselves on building long-term relationships with our clients, 
                  providing personalized service and support every step of the way.
                </p>
              </div>
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-xl font-semibold mb-2">Sustainability</h3>
                <p className="text-gray-700">
                  We are committed to sustainable practices, using responsibly sourced wood 
                  and offering recycling programs for used pallets.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Our Values</h2>
            <p className="text-gray-700 mb-4 leading-relaxed">
              Integrity, quality, and customer satisfaction are at the core of everything we do. 
              We believe in building trust through consistent delivery of exceptional products and 
              services, and we're committed to helping our customers succeed.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default About;

