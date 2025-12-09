const Pricing = () => {
  const pricingTiers = [
    {
      name: 'Standard Pallets',
      price: '$12.50',
      unit: 'per pallet',
      description: 'Perfect for regular shipping needs',
      features: [
        '48" x 40" standard size',
        'Hardwood construction',
        '2,500 lbs capacity',
        'Bulk discounts available',
        'Minimum order: 50 pallets'
      ]
    },
    {
      name: 'Custom Pallets',
      price: 'Custom',
      unit: 'quote based',
      description: 'Made to your specifications',
      features: [
        'Any size or design',
        'Various wood types',
        'Custom weight capacity',
        'Quick turnaround',
        'Volume pricing'
      ]
    },
    {
      name: 'Recycled Pallets',
      price: '$8.00',
      unit: 'per pallet',
      description: 'Eco-friendly and cost-effective',
      features: [
        'Quality inspected',
        'Repaired and ready',
        'Various sizes',
        'Bulk pricing available',
        'Minimum order: 100 pallets'
      ]
    },
    {
      name: 'Export Pallets',
      price: '$18.00',
      unit: 'per pallet',
      description: 'ISPM 15 certified for international shipping',
      features: [
        'Heat treated',
        'ISPM 15 certified',
        'Export documentation',
        'Standard sizes available',
        'Custom sizes on request'
      ]
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Pricing</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Competitive pricing for quality pallets. Contact us for bulk order discounts 
          and custom pricing for your specific needs.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
        {pricingTiers.map((tier, index) => (
          <div
            key={index}
            className="bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition-shadow"
          >
            <h3 className="text-2xl font-semibold mb-2">{tier.name}</h3>
            <div className="mb-4">
              <span className="text-4xl font-bold text-blue-600">{tier.price}</span>
              {tier.unit && (
                <span className="text-gray-600 ml-2">{tier.unit}</span>
              )}
            </div>
            <p className="text-gray-600 mb-6">{tier.description}</p>
            <ul className="space-y-3 mb-6">
              {tier.features.map((feature, idx) => (
                <li key={idx} className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span className="text-gray-700">{feature}</span>
                </li>
              ))}
            </ul>
            <a
              href="/contact"
              className="block w-full text-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Get Quote
            </a>
          </div>
        ))}
      </div>

      <div className="bg-gray-50 rounded-lg p-8 mb-8">
        <h2 className="text-2xl font-semibold mb-4">Bulk Order Discounts</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">5%</div>
            <div className="text-gray-700">Orders of 500+ pallets</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">10%</div>
            <div className="text-gray-700">Orders of 1,000+ pallets</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">15%</div>
            <div className="text-gray-700">Orders of 2,500+ pallets</div>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 rounded-lg p-8 text-center">
        <h2 className="text-2xl font-semibold mb-4">Need a Custom Quote?</h2>
        <p className="text-gray-700 mb-6">
          Our pricing is flexible and depends on your specific requirements. 
          Contact us for a personalized quote tailored to your needs.
        </p>
        <a
          href="/contact"
          className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
        >
          Request Custom Quote
        </a>
      </div>
    </div>
  );
};

export default Pricing;

