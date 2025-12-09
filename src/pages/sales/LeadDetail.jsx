import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { ArrowLeft, Phone, Calendar, FileText } from 'lucide-react';

const LeadDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);
  const [calls, setCalls] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeadDetail = async () => {
      try {
        // Lead info
        const leadRef = doc(db, 'leads', id);
        const leadSnap = await getDoc(leadRef);
        if (leadSnap.exists()) {
          setLead({ id: leadSnap.id, ...leadSnap.data() });
        }

        // Call history for this lead (all users)
        const callsQuery = query(collection(db, 'calls'), where('leadId', '==', id));
        const callsSnap = await getDocs(callsQuery);
        const callData = callsSnap.docs.map(d => ({ id: d.id, ...d.data() }));
        // Sort newest first
        callData.sort((a, b) => (b.date?.toMillis?.() || 0) - (a.date?.toMillis?.() || 0));
        setCalls(callData);

        // Meetings for this lead
        const meetingsQuery = query(collection(db, 'meetings'), where('leadId', '==', id));
        const meetingsSnap = await getDocs(meetingsQuery);
        const meetingData = meetingsSnap.docs.map(d => ({ id: d.id, ...d.data() }));
        meetingData.sort((a, b) => (b.date?.toMillis?.() || 0) - (a.date?.toMillis?.() || 0));
        setMeetings(meetingData);
      } catch (error) {
        console.error('Error loading lead detail:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLeadDetail();
  }, [id]);

  if (loading) {
    return <div className="py-12 text-center">Loading lead...</div>;
  }

  if (!lead) {
    return (
      <div className="py-12 text-center">
        <p className="text-gray-600 mb-4">Lead not found.</p>
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-full hover:bg-gray-100"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-3xl font-bold">{lead.name || 'Lead'}</h1>
            <p className="text-gray-600">{lead.description || 'No description'}</p>
          </div>
        </div>
        <div className="flex space-x-3">
          {lead.website && (
            <a
              href={lead.website}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              Visit Website
            </a>
          )}
          <button
            onClick={() => navigate('/sales/calls')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Start Call
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white shadow-md rounded-lg p-4">
          <div className="flex items-center space-x-3 mb-2">
            <Phone className="text-blue-600" size={20} />
            <h3 className="font-semibold">Contact</h3>
          </div>
          <p className="text-gray-700">{lead.number || 'No phone on file'}</p>
          {lead.lastCallResponse && (
            <p className="text-sm text-gray-600 mt-2">
              Last response: {lead.lastCallResponse.replace('_', ' ')}
            </p>
          )}
        </div>

        <div className="bg-white shadow-md rounded-lg p-4">
          <div className="flex items-center space-x-3 mb-2">
            <FileText className="text-green-600" size={20} />
            <h3 className="font-semibold">Notes</h3>
          </div>
          <p className="text-gray-700">{lead.lastCallNote || 'No notes yet'}</p>
        </div>

        <div className="bg-white shadow-md rounded-lg p-4">
          <div className="flex items-center space-x-3 mb-2">
            <Calendar className="text-purple-600" size={20} />
            <h3 className="font-semibold">Status</h3>
          </div>
          <p className="text-gray-700">
            Last call: {lead.lastCallDate ? lead.lastCallDate.toDate().toLocaleString() : 'Never'}
          </p>
        </div>
      </div>

      <div className="bg-white shadow-md rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Call History</h2>
        {calls.length === 0 ? (
          <p className="text-gray-600">No calls yet.</p>
        ) : (
          <div className="space-y-3">
            {calls.map(call => (
              <div key={call.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-500">
                    {call.date?.toDate().toLocaleString() || 'No date'}
                  </span>
                  <span className={`px-2 py-1 rounded text-xs ${
                    call.response === 'positive' ? 'bg-green-100 text-green-700' :
                    call.response === 'negative' ? 'bg-red-100 text-red-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {call.response?.replace('_', ' ') || 'No response'}
                  </span>
                </div>
                <p className="text-gray-800 whitespace-pre-line">{call.note || 'No notes'}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white shadow-md rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Meetings</h2>
        {meetings.length === 0 ? (
          <p className="text-gray-600">No meetings scheduled yet.</p>
        ) : (
          <div className="space-y-3">
            {meetings.map(meeting => (
              <div key={meeting.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-500">
                    {meeting.date?.toDate().toLocaleString() || 'No date'}
                  </span>
                  <span className="text-sm font-medium text-gray-700">
                    {meeting.status || 'Scheduled'}
                  </span>
                </div>
                <p className="text-gray-800 whitespace-pre-line">{meeting.notes || 'No notes'}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LeadDetail;

