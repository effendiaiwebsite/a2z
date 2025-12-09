import { useEffect, useState, useMemo } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { Phone, User, Edit3, Clock, Filter } from 'lucide-react';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';

const AdminCalls = () => {
  const navigate = useNavigate();
  const [calls, setCalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all | positive | negative | no_response

  useEffect(() => {
    fetchCalls();
  }, []);

  const fetchCalls = async () => {
    try {
      const callsRef = collection(db, 'calls');
      const callsQuery = query(callsRef, orderBy('date', 'desc'));
      const snapshot = await getDocs(callsQuery);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCalls(data);
    } catch (error) {
      console.error('Error fetching calls:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCalls = useMemo(() => {
    if (filter === 'all') return calls;
    return calls.filter(call => call.response === filter);
  }, [calls, filter]);

  const groupedByDay = useMemo(() => {
    const groups = {};
    filteredCalls.forEach(call => {
      const d = call.date?.toDate ? call.date.toDate() : new Date();
      const dayKey = format(d, 'MMMM d, yyyy');
      if (!groups[dayKey]) groups[dayKey] = [];
      groups[dayKey].push(call);
    });
    // sort day keys by actual date desc
    return Object.entries(groups).sort((a, b) => {
      const ad = new Date(a[0]);
      const bd = new Date(b[0]);
      return bd - ad;
    });
  }, [filteredCalls]);

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Calls</h1>
          <p className="text-gray-600">Chronological call log (newest first)</p>
        </div>
        <div className="flex items-center space-x-2">
          <Filter size={18} className="text-gray-500" />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          >
            <option value="all">All responses</option>
            <option value="positive">Positive</option>
            <option value="negative">Negative</option>
            <option value="no_response">No Response</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        {loading ? (
          <div className="text-center py-8">Loading calls...</div>
        ) : filteredCalls.length === 0 ? (
          <div className="text-center py-8 text-gray-600">No calls found.</div>
        ) : (
          <div className="space-y-6">
            {groupedByDay.map(([day, items]) => (
              <div key={day} className="space-y-3">
                <h3 className="text-lg font-semibold text-gray-800">{day}</h3>
                <div className="space-y-3">
                  {items.map((call) => (
                    <div
                      key={call.id}
                      className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => call.leadId && navigate(`/admin/leads/${call.leadId}`)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center space-x-2">
                            <Phone className="text-blue-600" size={18} />
                            <span className="font-semibold">{call.leadName || 'Unknown lead'}</span>
                            <span className="text-xs text-gray-500">
                              {call.leadPhone || 'N/A'}
                            </span>
                          </div>
                          <div className="text-sm text-gray-700 space-y-1">
                            <p className="flex items-center space-x-2">
                              <User size={14} className="text-gray-500" />
                            <span>
                              <strong>User:</strong>{' '}
                              {call.userEmail || (call.userId ? call.userId.substring(0, 10) + '...' : 'Unknown')}
                            </span>
                            </p>
                            <p className="flex items-center space-x-2">
                              <Clock size={14} className="text-gray-500" />
                              <span>
                                {call.date?.toDate
                                  ? format(call.date.toDate(), 'h:mm a')
                                  : 'Time unknown'}
                              </span>
                            </p>
                            <p>
                              <strong>Response:</strong>{' '}
                              <span className={`px-2 py-1 rounded text-xs ${
                                call.response === 'positive' ? 'bg-green-100 text-green-700' :
                                call.response === 'negative' ? 'bg-red-100 text-red-700' :
                                'bg-yellow-100 text-yellow-700'
                              }`}>
                                {call.response || 'N/A'}
                              </span>
                            </p>
                            {call.note && (
                              <p className="flex items-start space-x-2">
                                <Edit3 size={14} className="text-gray-500 mt-0.5" />
                                <span>{call.note}</span>
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminCalls;

