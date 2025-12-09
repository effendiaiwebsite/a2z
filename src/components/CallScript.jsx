import { useState } from 'react';
import { BookOpen, X, ChevronRight, ChevronLeft } from 'lucide-react';

const CallScript = ({ isFollowUp = false, leadName = '', onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isOpen, setIsOpen] = useState(true);

  const handleClose = () => {
    setIsOpen(false);
    if (onClose) onClose();
  };

  const initialScript = [
    {
      title: "Opening the Call",
      content: `"Hi ${leadName || '[Prospect\'s Name]'}, this is [Your Name] from A2Z Pallets. How are you doing today?"`,
      tip: "Start with a friendly, professional greeting. Build rapport before diving into business."
    },
    {
      title: "Identifying the Need",
      content: `"Are you currently using pallets in your business operations?"`,
      tip: "Listen carefully to their response - it will guide your next steps."
    },
    {
      title: "If They're Interested",
      content: `"That's great to hear! What type of pallets are you using currently, and do you face any specific challenges with them?"`,
      tip: "Show genuine interest in their current situation. This builds trust."
    },
    {
      title: "If They're Hesitant",
      content: `"I understand. What do you value the most in your current supplier?"`,
      tip: "Find out what matters to them, then align our strengths with their values."
    },
    {
      title: "Product Introduction",
      content: `"Based on what you've mentioned, our pallets could be a great fit. We offer:\n• 48×40 pallets - Standard size, up to 2,500 lbs capacity\n• 48×48 pallets - Heavy-duty, up to 3,000 lbs capacity\n• Euro Pallets - International standards, up to 2,200 lbs\n• New and used options available"`,
      tip: "Tailor your product pitch based on their specific needs mentioned earlier."
    },
    {
      title: "Handling Budget Concerns",
      content: `"We understand budget constraints and offer competitive pricing. Plus, our pallets' longevity means you save money in the long run due to fewer replacements. Can I prepare a custom quote that fits within your budget?"`,
      tip: "Emphasize value and long-term savings, not just price."
    },
    {
      title: "Handling Delivery Concerns",
      content: `"Timely delivery is a cornerstone of our service. We offer:\n• Standard delivery within 2 days\n• Free delivery for orders over 1000 pallets/month\n• Same-day delivery available for urgent needs"`,
      tip: "Address concerns directly with specific solutions."
    },
    {
      title: "Closing the Call",
      content: `"I'm glad to hear you're interested! Would it be okay for me to send over some detailed information about our pallet options, along with a no-obligation quote?"`,
      tip: "Always end with a clear next step, even if they're not ready to commit."
    }
  ];

  const followUpScript = [
    {
      title: "Opening the Follow-Up",
      content: `"Hi ${leadName || '[Prospect\'s Name]'}, this is [Your Name] from A2Z Pallets. We spoke a few weeks ago about your pallet needs. How are you today?"`,
      tip: "Re-establish the connection and remind them of your previous conversation."
    },
    {
      title: "Re-establishing Connection",
      content: `"Last time we talked, you mentioned [refer to a specific point from the last call]. I wanted to follow up and see if you've had a chance to consider our pallet solutions."`,
      tip: "Reference specific points from your last conversation to show you were listening."
    },
    {
      title: "Addressing Previous Concerns",
      content: `"You mentioned concerns about [their concern]. I've looked into this, and here's what we can offer..."`,
      tip: "Show that you've taken action on their concerns. This demonstrates commitment."
    },
    {
      title: "Introducing New Information",
      content: `"Also, I wanted to let you know about [any new products, offers, or relevant information]. I believe this could be particularly beneficial for your operations."`,
      tip: "Provide value even if they're not ready to buy yet."
    },
    {
      title: "Encouraging Decision",
      content: `"Based on our discussions and your needs, I think [specific product] would be the perfect fit for you. Would you like to proceed with an order, or is there any other information you need?"`,
      tip: "Be direct but not pushy. Give them options."
    },
    {
      title: "Handling Continued Hesitation",
      content: `"I understand it's a big decision. Perhaps I can arrange for a trial order, or would you like to revisit some of the specifics to ensure it aligns with what you need?"`,
      tip: "Offer alternatives and show flexibility."
    },
    {
      title: "Closing the Follow-Up",
      content: `"Thank you for considering A2Z Pallets again. I'll send over the details we discussed. Please feel free to reach out if you have any questions. We're here to ensure you get the best solution for your needs."`,
      tip: "Always leave the door open for future contact."
    }
  ];

  const script = isFollowUp ? followUpScript : initialScript;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <BookOpen className="text-blue-600" size={24} />
            <h2 className="text-xl font-bold">Call Script Guide</h2>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-4 sm:p-6">
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">
                Step {currentStep + 1} of {script.length}
              </span>
              <div className="flex space-x-2">
                <button
                  onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                  disabled={currentStep === 0}
                  className="p-2 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={() => setCurrentStep(Math.min(script.length - 1, currentStep + 1))}
                  disabled={currentStep === script.length - 1}
                  className="p-2 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all"
                style={{ width: `${((currentStep + 1) / script.length) * 100}%` }}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                {script[currentStep].title}
              </h3>
              <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                <p className="text-gray-700 whitespace-pre-line leading-relaxed">
                  {script[currentStep].content}
                </p>
              </div>
            </div>

            <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded">
              <p className="text-sm text-gray-700">
                <strong>💡 Tip:</strong> {script[currentStep].tip}
              </p>
            </div>
          </div>

          <div className="mt-6 flex justify-between">
            <button
              onClick={handleClose}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Close Script
            </button>
            <div className="flex space-x-2">
              {currentStep > 0 && (
                <button
                  onClick={() => setCurrentStep(currentStep - 1)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                >
                  Previous
                </button>
              )}
              {currentStep < script.length - 1 && (
                <button
                  onClick={() => setCurrentStep(currentStep + 1)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Next Step
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CallScript;

