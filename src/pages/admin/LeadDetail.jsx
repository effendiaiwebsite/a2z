import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { ArrowLeft, Phone, Calendar, FileText } from 'lucide-react';

const AdminLeadDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);
  const [calls, setCalls] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const leadSnap = await getDoc(doc(db, 'leads', id));
        if (leadSnap.exists()) {
          setLead({ id: leadSnap.id, ...leadSnap.data() });
        }

        const callsQuery = query(
          collection(db, 'calls'),
          where('leadId', '==', id)
        );
        const callsSnap = await getDocs(callsQuery);
        const callList = callsSnap.docs.map(d => ({ id: d.id, ...d.data() }));
        callList.sort((a, b) => {
          const ad = a.date?.toDate() || new Date(0);
          const bd = b.date?.toDate() || new Date(0);
          return bd - ad;
        });
        setCalls(callList);

        const meetingsQuery = query(
          collection(db, 'meetings'),
          where('leadId', '==', id)
        );
        const meetingsSnap = await getDocs(meetingsQuery);
        const meetingList = meetingsSnap.docs.map(d => ({ id: d.id, ...d.data() }));
        meetingList.sort((a, b) => {
          const ad = a.date?.toDate() || new Date(0);
          const bd = b.date?.toDate() || new Date(0);
          return bd - ad;
        });
        setMeetings(meetingList);
      } catch (error) {
        console.error('Error loading lead detail:', error);
        setError('Unable to load lead details. Please check Firestore rules/permissions.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return <div className="py-12 text-center">Loading lead...</div>;
  if (error) return <div className="py-12 text-center text-red-600">{error}</div>;
  if (!lead) return <div className="py-12 text-center">Lead not found.</div>;

  return (
    <div className="space-y-6">
      {/* Header + Back */}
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
      </div>

      {/* Primary card with key info */}
      <div className="bg-white shadow-xl rounded-xl p-6 border border-slate-100">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-1">
            <p className="text-xs uppercase text-slate-500 font-semibold">Name</p>
            <p className="text-lg font-semibold text-slate-800">{lead.name || 'N/A'}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs uppercase text-slate-500 font-semibold">Phone</p>
            <p className="text-lg text-slate-800">{lead.number || 'No phone on file'}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs uppercase text-slate-500 font-semibold">Description</p>
            <p className="text-sm text-slate-700">{lead.description || 'No description'}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs uppercase text-slate-500 font-semibold">Last Call</p>
            <p className="text-sm text-slate-700">
              {lead.lastCallDate ? lead.lastCallDate.toDate().toLocaleString() : 'Never'}
            </p>
          </div>
        </div>
      </div>

      {/* Calls & Notes + Meetings in colored cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-50 border border-slate-200 rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Phone className="text-blue-600" size={20} />
            <h2 className="text-xl font-semibold">Calls & Notes</h2>
          </div>
          {calls.length === 0 ? (
            <p className="text-slate-600">No calls yet.</p>
          ) : (
            <div className="space-y-3">
              {calls.map(call => (
                <div key={call.id} className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-slate-500">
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
                  <p className="text-slate-800 whitespace-pre-line">{call.note || 'No notes'}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-indigo-50 border border-indigo-100 rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Calendar className="text-indigo-600" size={20} />
            <h2 className="text-xl font-semibold">Meetings</h2>
          </div>
          {meetings.length === 0 ? (
            <p className="text-indigo-800">No meetings scheduled yet.</p>
          ) : (
            <div className="space-y-3">
              {meetings.map(meeting => (
                <div key={meeting.id} className="bg-white border border-indigo-100 rounded-lg p-4 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-slate-500">
                      {meeting.date?.toDate().toLocaleString() || 'No date'}
                    </span>
                    <span className="text-sm font-medium text-slate-700">
                      {meeting.status || 'Scheduled'}
                    </span>
                  </div>
                  <p className="text-slate-800 whitespace-pre-line">{meeting.notes || 'No notes'}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminLeadDetail;

