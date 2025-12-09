import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, addDoc, updateDoc, doc } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useAuth } from '../../contexts/AuthContext';
import { Phone, CheckCircle, Trophy, Target, Sparkles, ArrowRight } from 'lucide-react';
import { format, startOfDay, isSameDay } from 'date-fns';
import { useDailyProgress } from '../../hooks/useDailyProgress';
import CallModal from '../../components/CallModal';
import ConfettiCelebration from '../../components/ConfettiCelebration';

const SalesCalls = () => {
  const { user } = useAuth();
  const { progress, setProgress } = useDailyProgress();
  const [leads, setLeads] = useState([]);
  const [selectedLead, setSelectedLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [todayCalls, setTodayCalls] = useState([]);
  const [showConfetti, setShowConfetti] = useState(false);
  const [confettiMessage, setConfettiMessage] = useState('');
  const [achievements, setAchievements] = useState([]);

  const positiveLeads = leads.filter(lead => lead.lastCallResponse === 'positive');

  useEffect(() => {
    fetchLeads();
    fetchTodayCalls();
  }, []);

  useEffect(() => {
    // Check for achievements
    const newAchievements = [];
    if (progress.calls === 10) {
      newAchievements.push('🎯 First 10 calls completed!');
    }
    if (progress.calls === 25) {
      newAchievements.push('🔥 Halfway there! 25 calls done!');
    }
    if (progress.calls === 50) {
      newAchievements.push('🏆 CALL CHAMPION! 50 calls completed!');
      setShowConfetti(true);
      setConfettiMessage('🎉 AMAZING! You\'ve completed all 50 calls! You\'re a call champion! 🎉');
    }
    if (progress.calls % 5 === 0 && progress.calls > 0) {
      newAchievements.push(`✨ ${progress.calls} calls milestone reached!`);
    }
    if (newAchievements.length > 0) {
      setAchievements(newAchievements);
      setTimeout(() => setAchievements([]), 5000);
    }
  }, [progress.calls]);

  const fetchLeads = async () => {
    try {
      const leadsRef = collection(db, 'leads');
      const q = query(leadsRef);
      const snapshot = await getDocs(q);
      const leadsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setLeads(leadsData);
    } catch (error) {
      console.error('Error fetching leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTodayCalls = async () => {
    try {
      const today = startOfDay(new Date());
      const callsRef = collection(db, 'calls');
      const q = query(
        callsRef,
        where('userId', '==', user.uid)
      );
      const snapshot = await getDocs(q);
      const calls = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(call => {
          const callDate = call.date?.toDate();
          return callDate && isSameDay(callDate, today);
        });
      setTodayCalls(calls);
    } catch (error) {
      console.error('Error fetching calls:', error);
    }
  };

  const handleStartCall = (lead) => {
    setSelectedLead(lead);
  };

  const handleSubmitCall = async (callData) => {
    if (!selectedLead || !callData.response) {
      return;
    }

    setSubmitting(true);
    try {
      const callDoc = {
        userId: user.uid,
        userEmail: user.email || '',
        leadId: selectedLead.id,
        leadName: selectedLead.name,
        leadPhone: selectedLead.number,
        response: callData.response,
        note: callData.note,
        date: new Date(),
        timestamp: new Date()
      };

      await addDoc(collection(db, 'calls'), callDoc);

      // Update lead with last call info
      if (selectedLead.id) {
        await updateDoc(doc(db, 'leads', selectedLead.id), {
          lastCallDate: new Date(),
          lastCallResponse: callData.response,
          lastCallNote: callData.note
        });
      }

      // Update progress
      const newCallCount = progress.calls + 1;
      setProgress({
        ...progress,
        calls: newCallCount
      });

      // Show celebration for milestones
      if (newCallCount === 50) {
        setShowConfetti(true);
        setConfettiMessage('🎉 INCREDIBLE! You\'ve hit 50 calls! Time to schedule those meetings! 🎉');
      } else if (newCallCount % 10 === 0) {
        setShowConfetti(true);
        setConfettiMessage(`🎉 Great job! ${newCallCount} calls completed! Keep going! 🎉`);
      }

      // Refresh data
      await fetchTodayCalls();
      await fetchLeads();

      // Close modal
      setSelectedLead(null);
    } catch (error) {
      console.error('Error submitting call:', error);
      alert('Error submitting call. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateMeeting = async (meetingData) => {
    if (!selectedLead) return;
    if (!meetingData.date || !meetingData.time) {
      alert('Please select meeting date and time');
      return;
    }

    try {
      const meetingDateTime = new Date(`${meetingData.date}T${meetingData.time}`);
      const meetingDoc = {
        userId: user.uid,
        userEmail: user.email || '',
        leadId: selectedLead.id,
        leadName: selectedLead.name,
        leadPhone: selectedLead.number,
        date: meetingDateTime,
        location: meetingData.location,
        notes: meetingData.notes,
        status: meetingData.status || 'scheduled',
        createdAt: new Date()
      };

      await addDoc(collection(db, 'meetings'), meetingDoc);

      if (meetingDoc.status === 'completed') {
        setProgress({
          ...progress,
          meetings: progress.meetings + 1
        });
      }

      alert('Meeting saved from call!');
    } catch (error) {
      console.error('Error creating meeting:', error);
      alert('Could not create meeting. Please try again.');
    }
  };

  const callsRemaining = Math.max(0, progress.callsTarget - progress.calls);
  const callsPercentage = (progress.calls / progress.callsTarget) * 100;

  return (
    <div>
      {/* Achievement Notifications */}
      {achievements.length > 0 && (
        <div className="fixed top-4 right-4 z-50 space-y-2">
          {achievements.map((achievement, idx) => (
            <div
              key={idx}
              className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-6 py-4 rounded-lg shadow-lg animate-bounce"
            >
              <div className="flex items-center space-x-2">
                <Trophy size={24} />
                <span className="font-bold">{achievement}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfettiCelebration trigger={showConfetti} message={confettiMessage} />

      {/* Header with Progress */}
      <div className="mb-8 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-3xl font-bold mb-2">Make Calls 🎮</h1>
            <p className="text-gray-600">Your mission: Complete 50 calls today!</p>
          </div>
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-lg shadow-lg">
            <div className="text-center">
              <div className="text-2xl font-bold">{progress.calls} / {progress.callsTarget}</div>
              <div className="text-sm opacity-90">calls completed</div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Daily Progress</span>
            <span className="text-sm font-bold text-blue-600">{Math.round(callsPercentage)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-6 overflow-hidden">
            <div
              className={`h-6 rounded-full transition-all duration-500 ${
                callsPercentage >= 100
                  ? 'bg-gradient-to-r from-green-400 to-green-600'
                  : 'bg-gradient-to-r from-blue-400 to-blue-600'
              }`}
              style={{ width: `${Math.min(callsPercentage, 100)}%` }}
            />
          </div>
          {callsRemaining > 0 ? (
            <p className="text-sm text-gray-600 mt-2">
              {callsRemaining} more call{callsRemaining === 1 ? '' : 's'} to reach your target! 💪
            </p>
          ) : (
            <p className="text-sm text-green-600 font-semibold mt-2 flex items-center">
              <CheckCircle size={16} className="mr-2" />
              Target achieved! Time to schedule meetings! 🎉
            </p>
          )}
        </div>

        {/* Game-like Journey Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className={`p-6 rounded-lg border-2 transition-all ${
            progress.calls > 0
              ? 'border-green-400 bg-gradient-to-br from-green-50 to-green-100 shadow-lg'
              : 'border-gray-200 bg-white'
          }`}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <Target className={progress.calls > 0 ? 'text-green-600' : 'text-gray-400'} size={24} />
                <div>
                  <p className="text-sm text-gray-600 font-medium">Step 1</p>
                  <h3 className="text-lg font-bold">Make 50 Calls</h3>
                </div>
              </div>
              {progress.calls >= progress.callsTarget && (
                <CheckCircle className="text-green-500" size={28} />
              )}
            </div>
            <div className="space-y-2">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-blue-600 transition-all"
                  style={{ width: `${Math.min((progress.calls / progress.callsTarget) * 100, 100)}%` }}
                />
              </div>
              <p className="text-sm text-gray-600">
                {callsRemaining > 0 ? `${callsRemaining} calls to go` : '✅ Complete!'}
              </p>
            </div>
          </div>

          <div className={`p-6 rounded-lg border-2 transition-all ${
            positiveLeads.length > 0
              ? 'border-purple-400 bg-gradient-to-br from-purple-50 to-purple-100 shadow-lg'
              : 'border-gray-200 bg-white'
          }`}>
            <div className="flex items-center space-x-2 mb-3">
              <Sparkles className={positiveLeads.length > 0 ? 'text-purple-600' : 'text-gray-400'} size={24} />
              <div>
                <p className="text-sm text-gray-600 font-medium">Step 2</p>
                <h3 className="text-lg font-bold">Mark Positives</h3>
              </div>
            </div>
            <p className="text-gray-700 font-semibold text-lg">
              {positiveLeads.length} positive lead{positiveLeads.length === 1 ? '' : 's'}
            </p>
            <p className="text-sm text-gray-600 mt-1">Ready for meetings!</p>
          </div>

          <div className="p-6 rounded-lg border-2 border-gray-200 bg-white">
            <div className="flex items-center space-x-2 mb-3">
              <Trophy className="text-gray-400" size={24} />
              <div>
                <p className="text-sm text-gray-600 font-medium">Step 3</p>
                <h3 className="text-lg font-bold">Book 5 Meetings</h3>
              </div>
            </div>
            <p className="text-gray-700 mt-2">Head to Meetings after calls to finish the day.</p>
            <div className="mt-3">
              <a
                href="/sales/meetings"
                className="text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center"
              >
                Go to Meetings <ArrowRight size={16} className="ml-1" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Positive Leads Banner */}
      {positiveLeads.length > 0 && progress.calls >= progress.callsTarget && (
        <div className="mb-6 p-4 bg-gradient-to-r from-green-400 to-green-600 text-white rounded-lg shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-lg mb-1">🎉 Great Work!</h3>
              <p>
                You have {positiveLeads.length} positive lead{positiveLeads.length === 1 ? '' : 's'} waiting to be scheduled.
                Head to Meetings to complete your day!
              </p>
            </div>
            <a
              href="/sales/meetings"
              className="px-6 py-2 bg-white text-green-600 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Schedule Now
            </a>
          </div>
        </div>
      )}

      {/* Leads List */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center">
          <Phone className="mr-2 text-blue-600" size={24} />
          Available Leads
        </h2>
        {loading ? (
          <div className="text-center py-8">Loading leads...</div>
        ) : leads.length === 0 ? (
          <div className="text-center py-8 text-gray-600">
            No leads available. Please upload leads via CSV.
          </div>
        ) : (
          <div className="space-y-3">
            {leads.map((lead) => {
              const leadCalls = todayCalls.filter(call => call.leadId === lead.id);
              const lastCall = leadCalls[leadCalls.length - 1];
              const isPositive = lead.lastCallResponse === 'positive';
              
              return (
                <div
                  key={lead.id}
                  className={`border-2 rounded-lg p-4 transition-all hover:shadow-md ${
                    isPositive
                      ? 'border-green-300 bg-green-50'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h3 className="font-semibold text-lg">{lead.name}</h3>
                        {isPositive && (
                          <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full font-semibold">
                            Positive ✓
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600 text-sm">{lead.number || 'No phone number'}</p>
                      {lead.description && (
                        <p className="text-gray-500 text-sm mt-1">{lead.description}</p>
                      )}
                      {lastCall && (
                        <div className="mt-2 flex items-center space-x-2">
                          <span className="text-xs text-gray-500">
                            Last call: {format(lastCall.date?.toDate(), 'MMM d, h:mm a')}
                          </span>
                          <span className={`text-xs px-2 py-1 rounded ${
                            lastCall.response === 'positive' ? 'bg-green-100 text-green-700' :
                            lastCall.response === 'negative' ? 'bg-red-100 text-red-700' :
                            'bg-yellow-100 text-yellow-700'
                          }`}>
                            {lastCall.response === 'positive' ? 'Positive' :
                             lastCall.response === 'negative' ? 'Negative' : 'No Response'}
                          </span>
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => handleStartCall(lead)}
                      className="ml-4 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 shadow-lg hover:shadow-xl transform hover:scale-105"
                    >
                      <Phone size={18} />
                      <span>Call</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Call Modal */}
      <CallModal
        lead={selectedLead}
        isOpen={!!selectedLead}
        onClose={() => setSelectedLead(null)}
        onSubmit={handleSubmitCall}
        onCreateMeeting={handleCreateMeeting}
        submitting={submitting}
      />
    </div>
  );
};

export default SalesCalls;
