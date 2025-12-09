import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, addDoc, updateDoc, doc } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useAuth } from '../../contexts/AuthContext';
import { Calendar, Plus, CheckCircle, Clock, MapPin } from 'lucide-react';
import { format, startOfDay, isSameDay } from 'date-fns';
import { useDailyProgress } from '../../hooks/useDailyProgress';

const SalesMeetings = () => {
  const { user } = useAuth();
  const { progress, setProgress } = useDailyProgress();
  const [meetings, setMeetings] = useState([]);
  const [positiveLeads, setPositiveLeads] = useState([]);
  const [showNewMeeting, setShowNewMeeting] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [meetingDate, setMeetingDate] = useState('');
  const [meetingTime, setMeetingTime] = useState('');
  const [meetingLocation, setMeetingLocation] = useState('');
  const [meetingNotes, setMeetingNotes] = useState('');
  const [meetingStatus, setMeetingStatus] = useState('scheduled');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchMeetings();
    fetchPositiveLeads();
  }, []);

  const fetchMeetings = async () => {
    try {
      const meetingsRef = collection(db, 'meetings');
      const q = query(
        meetingsRef,
        where('userId', '==', user.uid)
      );
      const snapshot = await getDocs(q);
      const meetingsData = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .sort((a, b) => {
          const dateA = a.date?.toDate() || new Date();
          const dateB = b.date?.toDate() || new Date();
          return dateA - dateB;
        });
      setMeetings(meetingsData);
    } catch (error) {
      console.error('Error fetching meetings:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPositiveLeads = async () => {
    try {
      const leadsRef = collection(db, 'leads');
      const callsRef = collection(db, 'calls');
      
      const leadsSnapshot = await getDocs(leadsRef);
      const callsSnapshot = await getDocs(query(callsRef, where('userId', '==', user.uid)));
      
      const callsByLead = {};
      callsSnapshot.docs.forEach(doc => {
        const call = doc.data();
        if (call.leadId && call.response === 'positive') {
          if (!callsByLead[call.leadId] || call.timestamp > callsByLead[call.leadId].timestamp) {
            callsByLead[call.leadId] = call;
          }
        }
      });

      const positive = leadsSnapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(lead => callsByLead[lead.id])
        .map(lead => ({
          ...lead,
          lastPositiveCall: callsByLead[lead.id]
        }));

      setPositiveLeads(positive);
    } catch (error) {
      console.error('Error fetching positive leads:', error);
    }
  };

  const handleCreateMeeting = async () => {
    if (!selectedLead || !meetingDate || !meetingTime) {
      alert('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    try {
      const meetingDateTime = new Date(`${meetingDate}T${meetingTime}`);
      
      const meetingData = {
        userId: user.uid,
        userEmail: user.email || '',
        leadId: selectedLead.id,
        leadName: selectedLead.name,
        leadPhone: selectedLead.number,
        date: meetingDateTime,
        location: meetingLocation,
        notes: meetingNotes,
        status: meetingStatus,
        createdAt: new Date()
      };

      await addDoc(collection(db, 'meetings'), meetingData);

      // Update progress if meeting is completed
      if (meetingStatus === 'completed') {
        setProgress({
          ...progress,
          meetings: progress.meetings + 1
        });
      }

      // Reset form
      setShowNewMeeting(false);
      setSelectedLead(null);
      setMeetingDate('');
      setMeetingTime('');
      setMeetingLocation('');
      setMeetingNotes('');
      setMeetingStatus('scheduled');

      await fetchMeetings();
      await fetchPositiveLeads();

      if (progress.meetings + 1 >= progress.meetingsTarget) {
        alert('🎉 Congratulations! You\'ve reached your daily meeting target!');
      }
    } catch (error) {
      console.error('Error creating meeting:', error);
      alert('Error creating meeting. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateMeetingStatus = async (meetingId, newStatus) => {
    try {
      await updateDoc(doc(db, 'meetings', meetingId), {
        status: newStatus
      });

      if (newStatus === 'completed') {
        setProgress({
          ...progress,
          meetings: progress.meetings + 1
        });
      }

      await fetchMeetings();
    } catch (error) {
      console.error('Error updating meeting:', error);
    }
  };

  const meetingsRemaining = Math.max(0, progress.meetingsTarget - progress.meetings);

  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">Meetings</h1>
            <p className="text-gray-600">Schedule and track your meetings</p>
          </div>
          <button
            onClick={() => setShowNewMeeting(!showNewMeeting)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
          >
            <Plus size={18} />
            <span>New Meeting</span>
          </button>
        </div>
        <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <span className="text-green-700 font-semibold">
              {progress.meetings} / {progress.meetingsTarget} meetings today
            </span>
            {meetingsRemaining > 0 && (
              <span className="text-green-600">
                {meetingsRemaining} meetings remaining
              </span>
            )}
            {meetingsRemaining === 0 && (
              <span className="text-green-600 font-semibold">
                🎉 Target achieved!
              </span>
            )}
          </div>
        </div>
      </div>

      {showNewMeeting && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-semibold mb-4">Schedule New Meeting</h2>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Lead (Positive Responses Only) *
            </label>
            <select
              value={selectedLead?.id || ''}
              onChange={(e) => {
                const lead = positiveLeads.find(l => l.id === e.target.value);
                setSelectedLead(lead);
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="">Select a lead...</option>
              {positiveLeads.map(lead => (
                <option key={lead.id} value={lead.id}>
                  {lead.name} - {lead.number || 'No phone'}
                </option>
              ))}
            </select>
            {positiveLeads.length === 0 && (
              <p className="text-sm text-gray-500 mt-2">
                No leads with positive responses. Make some calls first!
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date *
              </label>
              <input
                type="date"
                value={meetingDate}
                onChange={(e) => setMeetingDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Time *
              </label>
              <input
                type="time"
                value={meetingTime}
                onChange={(e) => setMeetingTime(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Location
            </label>
            <input
              type="text"
              value={meetingLocation}
              onChange={(e) => setMeetingLocation(e.target.value)}
              placeholder="Meeting location or address"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes
            </label>
            <textarea
              value={meetingNotes}
              onChange={(e) => setMeetingNotes(e.target.value)}
              rows="3"
              placeholder="Meeting notes or agenda..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              value={meetingStatus}
              onChange={(e) => setMeetingStatus(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="scheduled">Scheduled</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="flex space-x-4">
            <button
              onClick={handleCreateMeeting}
              disabled={submitting || !selectedLead || !meetingDate || !meetingTime}
              className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Creating...' : 'Create Meeting'}
            </button>
            <button
              onClick={() => {
                setShowNewMeeting(false);
                setSelectedLead(null);
                setMeetingDate('');
                setMeetingTime('');
                setMeetingLocation('');
                setMeetingNotes('');
                setMeetingStatus('scheduled');
              }}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* All Meetings (chronological) */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">All Meetings</h2>
        {loading ? (
          <div className="text-center py-8">Loading meetings...</div>
        ) : meetings.length === 0 ? (
          <div className="text-center py-8 text-gray-600">
            No meetings scheduled yet. Schedule a meeting with a lead who gave a positive response!
          </div>
        ) : (
          <div className="space-y-4">
            {meetings.map((meeting) => (
              <div
                key={meeting.id}
                className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <Calendar className="text-green-600" size={20} />
                      <h3 className="text-lg font-semibold">{meeting.leadName}</h3>
                      <span className={`px-2 py-1 rounded text-xs ${
                        meeting.status === 'completed' ? 'bg-green-100 text-green-700' :
                        meeting.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {meeting.status}
                      </span>
                    </div>
                    <div className="ml-8 space-y-1 text-sm text-gray-600">
                      <p><strong>Phone:</strong> {meeting.leadPhone || 'N/A'}</p>
                      <p><strong>Time:</strong> {format(meeting.date?.toDate(), 'MMM d, yyyy h:mm a')}</p>
                      {meeting.location && (
                        <p className="flex items-center">
                          <MapPin size={14} className="mr-1" />
                          <strong>Location:</strong> {meeting.location}
                        </p>
                      )}
                      {meeting.notes && (
                        <p><strong>Notes:</strong> {meeting.notes}</p>
                      )}
                    </div>
                  </div>
                  {meeting.status === 'scheduled' && (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleUpdateMeetingStatus(meeting.id, 'completed')}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                      >
                        Mark Complete
                      </button>
                      <button
                        onClick={() => handleUpdateMeetingStatus(meeting.id, 'cancelled')}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Positive Leads for Cold Visits */}
      {progress.calls >= progress.callsTarget && positiveLeads.length > 0 && (
        <div className="mt-6 bg-blue-50 border-2 border-blue-200 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Hot Leads for Cold Visits</h2>
          <p className="text-gray-600 mb-4">
            You've completed your calls! Here are leads with positive responses you can visit:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {positiveLeads.slice(0, 6).map((lead) => (
              <div key={lead.id} className="bg-white rounded-lg p-4 border border-blue-200">
                <h3 className="font-semibold">{lead.name}</h3>
                <p className="text-sm text-gray-600">{lead.number || 'No phone'}</p>
                <button
                  onClick={() => {
                    setSelectedLead(lead);
                    setShowNewMeeting(true);
                  }}
                  className="mt-2 w-full px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition-colors"
                >
                  Schedule Meeting
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesMeetings;

