import { useState, useEffect } from 'react';
import { X, ArrowRight, CheckCircle } from 'lucide-react';

const Tutorial = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isOpen, setIsOpen] = useState(true);

  const steps = [
    {
      title: 'Welcome to A2Z Pallets CRM! 🎮',
      content: 'This is your game-like sales journey. Your mission: Make 50 calls and book 5 meetings today!',
      target: null
    },
    {
      title: 'Daily Targets',
      content: 'Track your progress on the dashboard. Green means you\'ve hit your target! 🎯',
      target: 'dashboard'
    },
    {
      title: 'Making Calls',
      content: 'Click "Call" on any lead to open the call interface. Use the script guide for help! 📞',
      target: 'calls'
    },
    {
      title: 'Call Responses',
      content: 'Mark each call as Positive (interested), Negative (not interested), or No Response. Add notes to track details! 📝',
      target: 'calls'
    },
    {
      title: 'Positive Leads',
      content: 'When you get positive responses, those leads are ready for meetings! Schedule them after completing your calls. 📅',
      target: 'meetings'
    },
    {
      title: 'Celebrations! 🎉',
      content: 'Hit your targets and watch the confetti! You\'ll get achievements and celebrations for your progress.',
      target: null
    }
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setIsOpen(false);
      if (onComplete) onComplete();
      // Save tutorial completion to localStorage
      localStorage.setItem('tutorial_completed', 'true');
    }
  };

  const handleSkip = () => {
    setIsOpen(false);
    if (onComplete) onComplete();
    localStorage.setItem('tutorial_completed', 'true');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[95vh] overflow-y-auto">
        <div className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-sm font-semibold">
                Step {currentStep + 1} of {steps.length}
              </span>
            </div>
            <button
              onClick={handleSkip}
              className="text-gray-400 hover:text-gray-600"
            >
              <X size={20} />
            </button>
          </div>

          <div className="mb-6">
            <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all"
                style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
              />
            </div>
            <h2 className="text-2xl font-bold mb-3">{steps[currentStep].title}</h2>
            <p className="text-gray-700 text-lg leading-relaxed">{steps[currentStep].content}</p>
          </div>

          <div className="flex justify-between items-center">
            <button
              onClick={handleSkip}
              className="text-gray-600 hover:text-gray-800"
            >
              Skip Tutorial
            </button>
            <button
              onClick={handleNext}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <span>{currentStep === steps.length - 1 ? 'Get Started!' : 'Next'}</span>
              {currentStep === steps.length - 1 ? (
                <CheckCircle size={20} />
              ) : (
                <ArrowRight size={20} />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Tutorial;

