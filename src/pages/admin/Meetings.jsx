import { useEffect, useState } from 'react';
import { collection, query, getDocs, where, orderBy } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { Calendar, User, Phone, MapPin } from 'lucide-react';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';

const AdminMeetings = () => {
  const navigate = useNavigate();
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMeetings();
  }, []);

  const fetchMeetings = async () => {
    try {
      const meetingsRef = collection(db, 'meetings');
      const meetingsQuery = query(meetingsRef, orderBy('date', 'desc'));
      const snapshot = await getDocs(meetingsQuery);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMeetings(data);
    } catch (error) {
      console.error('Error fetching meetings:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Meetings</h1>
        <p className="text-gray-600">All meetings, sorted by date</p>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        {loading ? (
          <div className="text-center py-8">Loading meetings...</div>
        ) : meetings.length === 0 ? (
          <div className="text-center py-8 text-gray-600">No meetings found.</div>
        ) : (
          <div className="space-y-4">
            {meetings.map((meeting) => (
              <div
                key={meeting.id}
                className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => meeting.leadId && navigate(`/admin/leads/${meeting.leadId}`)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center space-x-2">
                      <Calendar className="text-purple-600" size={18} />
                      <span className="font-semibold">
                        {format(meeting.date?.toDate() || new Date(), 'MMM d, yyyy h:mm a')}
                      </span>
                    </div>
                    <div className="text-sm text-gray-700 space-y-1">
                      <p className="flex items-center space-x-2">
                        <User size={14} className="text-gray-500" />
                        <span><strong>Lead:</strong> {meeting.leadName || 'Unknown'}</span>
                      </p>
                      <p className="flex items-center space-x-2">
                        <Phone size={14} className="text-gray-500" />
                        <span><strong>Phone:</strong> {meeting.leadPhone || 'N/A'}</span>
                      </p>
                      <p className="flex items-center space-x-2">
                        <User size={14} className="text-gray-500" />
                        <span>
                          <strong>Salesperson:</strong>{' '}
                          {meeting.userEmail || (meeting.userId ? meeting.userId.substring(0, 10) + '...' : 'Unknown')}
                        </span>
                      </p>
                      {meeting.location && (
                        <p className="flex items-center space-x-2">
                          <MapPin size={14} className="text-gray-500" />
                          <span><strong>Location:</strong> {meeting.location}</span>
                        </p>
                      )}
                      <p>
                        <strong>Status:</strong>{' '}
                        <span className={`px-2 py-1 rounded text-xs ${
                          meeting.status === 'completed' ? 'bg-green-100 text-green-700' :
                          meeting.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                          'bg-blue-100 text-blue-700'
                        }`}>
                          {meeting.status || 'scheduled'}
                        </span>
                      </p>
                      {meeting.notes && (
                        <p><strong>Notes:</strong> {meeting.notes}</p>
                      )}
                      <p className="text-xs text-gray-500">
                        User ID: {meeting.userId ? meeting.userId.substring(0, 10) + '...' : 'Unknown'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminMeetings;

