import { useState, useEffect } from 'react';
import { useDailyProgress } from '../../hooks/useDailyProgress';
import { Phone, Calendar, CheckCircle, AlertCircle, Trophy, Sparkles, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import ConfettiCelebration from '../../components/ConfettiCelebration';
import Tutorial from '../../components/Tutorial';

const SalesDashboard = () => {
  const { progress, loading } = useDailyProgress();
  const [showConfetti, setShowConfetti] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);

  useEffect(() => {
    // Check if tutorial has been completed
    const tutorialCompleted = localStorage.getItem('tutorial_completed');
    if (!tutorialCompleted) {
      setShowTutorial(true);
    }
  }, []);

  useEffect(() => {
    // Show confetti when targets are reached
    if (progress.calls >= progress.callsTarget && progress.meetings >= progress.meetingsTarget) {
      setShowConfetti(true);
    }
  }, [progress.calls, progress.meetings, progress.callsTarget, progress.meetingsTarget]);

  const callsPercentage = (progress.calls / progress.callsTarget) * 100;
  const meetingsPercentage = (progress.meetings / progress.meetingsTarget) * 100;
  const callsRemaining = Math.max(0, progress.callsTarget - progress.calls);
  const meetingsRemaining = Math.max(0, progress.meetingsTarget - progress.meetings);

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  const allTargetsMet = progress.calls >= progress.callsTarget && progress.meetings >= progress.meetingsTarget;

  return (
    <div>
      {showTutorial && (
        <Tutorial onComplete={() => setShowTutorial(false)} />
      )}

      <ConfettiCelebration
        trigger={showConfetti && allTargetsMet}
        message="🎉 INCREDIBLE! You've completed ALL your daily targets! You're a sales superstar! 🎉"
      />

      <div className="mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mb-2">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">Sales Dashboard 🎮</h1>
            <p className="text-sm sm:text-base text-gray-600">Track your daily progress and stay on target</p>
          </div>
          <button
            onClick={() => setShowTutorial(true)}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 text-sm self-start sm:self-auto"
          >
            View Tutorial
          </button>
        </div>
      </div>

      {/* Achievement Banner */}
      {allTargetsMet && (
        <div className="mb-6 bg-gradient-to-r from-green-400 via-green-500 to-green-600 text-white rounded-lg p-6 shadow-lg">
          <div className="flex items-center justify-center space-x-3">
            <Trophy size={32} />
            <div className="text-center">
              <h2 className="text-2xl font-bold">🏆 Daily Mission Complete! 🏆</h2>
              <p className="text-lg mt-1">You've achieved all your targets today! Outstanding work!</p>
            </div>
            <Trophy size={32} />
          </div>
        </div>
      )}

      {/* Progress Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Calls Progress */}
        <div className={`bg-white rounded-lg shadow-md p-6 transition-all ${
          progress.calls >= progress.callsTarget ? 'ring-4 ring-green-400' : ''
        }`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className={`p-3 rounded-lg ${
                progress.calls >= progress.callsTarget ? 'bg-green-100' : 'bg-blue-100'
              }`}>
                <Phone className={progress.calls >= progress.callsTarget ? 'text-green-600' : 'text-blue-600'} size={24} />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Daily Calls</h3>
                <p className="text-sm text-gray-600">Target: {progress.callsTarget} calls</p>
              </div>
            </div>
            <div className="text-right">
              <div className={`text-3xl font-bold ${
                progress.calls >= progress.callsTarget ? 'text-green-600' : 'text-blue-600'
              }`}>
                {progress.calls}
              </div>
              <div className="text-sm text-gray-600">/ {progress.callsTarget}</div>
            </div>
          </div>
          <div className="mb-4">
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className={`h-4 rounded-full transition-all ${
                  callsPercentage >= 100 ? 'bg-gradient-to-r from-green-400 to-green-600' : 'bg-gradient-to-r from-blue-400 to-blue-600'
                }`}
                style={{ width: `${Math.min(callsPercentage, 100)}%` }}
              />
            </div>
          </div>
          {callsRemaining > 0 ? (
            <div className="flex items-center text-orange-600 mb-4">
              <AlertCircle size={16} className="mr-2" />
              <span className="text-sm">{callsRemaining} calls remaining</span>
            </div>
          ) : (
            <div className="flex items-center text-green-600 mb-4">
              <CheckCircle size={16} className="mr-2" />
              <span className="text-sm font-semibold">Target achieved! 🎉</span>
            </div>
          )}
          <Link
            to="/sales/calls"
            className={`block w-full text-center px-4 py-2 rounded-lg font-semibold transition-colors ${
              progress.calls >= progress.callsTarget
                ? 'bg-green-600 text-white hover:bg-green-700'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {progress.calls >= progress.callsTarget ? 'View Calls' : 'Start Making Calls'}
          </Link>
        </div>

        {/* Meetings Progress */}
        <div className={`bg-white rounded-lg shadow-md p-6 transition-all ${
          progress.meetings >= progress.meetingsTarget ? 'ring-4 ring-green-400' : ''
        }`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className={`p-3 rounded-lg ${
                progress.meetings >= progress.meetingsTarget ? 'bg-green-100' : 'bg-green-100'
              }`}>
                <Calendar className="text-green-600" size={24} />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Daily Meetings</h3>
                <p className="text-sm text-gray-600">Target: {progress.meetingsTarget} meetings</p>
              </div>
            </div>
            <div className="text-right">
              <div className={`text-3xl font-bold ${
                progress.meetings >= progress.meetingsTarget ? 'text-green-600' : 'text-green-600'
              }`}>
                {progress.meetings}
              </div>
              <div className="text-sm text-gray-600">/ {progress.meetingsTarget}</div>
            </div>
          </div>
          <div className="mb-4">
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className={`h-4 rounded-full transition-all ${
                  meetingsPercentage >= 100 ? 'bg-gradient-to-r from-green-400 to-green-600' : 'bg-gradient-to-r from-green-400 to-green-600'
                }`}
                style={{ width: `${Math.min(meetingsPercentage, 100)}%` }}
              />
            </div>
          </div>
          {meetingsRemaining > 0 ? (
            <div className="flex items-center text-orange-600 mb-4">
              <AlertCircle size={16} className="mr-2" />
              <span className="text-sm">{meetingsRemaining} meetings remaining</span>
            </div>
          ) : (
            <div className="flex items-center text-green-600 mb-4">
              <CheckCircle size={16} className="mr-2" />
              <span className="text-sm font-semibold">Target achieved! 🎉</span>
            </div>
          )}
          <Link
            to="/sales/meetings"
            className={`block w-full text-center px-4 py-2 rounded-lg font-semibold transition-colors ${
              progress.meetings >= progress.meetingsTarget
                ? 'bg-green-600 text-white hover:bg-green-700'
                : 'bg-green-600 text-white hover:bg-green-700'
            }`}
          >
            {progress.meetings >= progress.meetingsTarget ? 'View Meetings' : 'Schedule Meetings'}
          </Link>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center">
          <Target className="mr-2 text-blue-600" size={24} />
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/sales/leads"
            className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all transform hover:scale-105"
          >
            <h3 className="font-semibold mb-2">View Leads</h3>
            <p className="text-sm text-gray-600">Browse and manage your leads</p>
          </Link>
          <Link
            to="/sales/calls"
            className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all transform hover:scale-105"
          >
            <h3 className="font-semibold mb-2">Make Calls</h3>
            <p className="text-sm text-gray-600">Start calling prospects</p>
          </Link>
          <Link
            to="/sales/meetings"
            className="p-4 border-2 border-gray-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition-all transform hover:scale-105"
          >
            <h3 className="font-semibold mb-2">Schedule Meetings</h3>
            <p className="text-sm text-gray-600">Book and track meetings</p>
          </Link>
        </div>
      </div>

      {/* Achievement Status */}
      {allTargetsMet && (
        <div className="bg-gradient-to-r from-green-400 via-green-500 to-green-600 text-white rounded-lg p-8 text-center shadow-lg">
          <CheckCircle size={48} className="mx-auto mb-4" />
          <h2 className="text-3xl font-bold mb-2">Congratulations! 🎉</h2>
          <p className="text-xl">
            You've completed all your daily targets! Great work today!
          </p>
          <div className="mt-6 flex justify-center space-x-4">
            <Trophy size={32} />
            <Sparkles size={32} />
            <Trophy size={32} />
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesDashboard;
