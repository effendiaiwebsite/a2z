import { useState, useEffect } from 'react';
import { collection, query, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { Phone, Calendar, Clock, User } from 'lucide-react';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';

const AdminActivity = () => {
  const navigate = useNavigate();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, calls, meetings

  useEffect(() => {
    fetchActivities();
  }, [filter]);

  const fetchActivities = async () => {
    try {
      const activitiesList = [];

      if (filter === 'all' || filter === 'calls') {
        const callsRef = collection(db, 'calls');
        const callsQuery = query(callsRef, orderBy('timestamp', 'desc'), limit(100));
        const callsSnapshot = await getDocs(callsQuery);
        callsSnapshot.docs.forEach(doc => {
          activitiesList.push({
            id: doc.id,
            type: 'call',
            ...doc.data()
          });
        });
      }

      if (filter === 'all' || filter === 'meetings') {
        const meetingsRef = collection(db, 'meetings');
        const meetingsQuery = query(meetingsRef, orderBy('createdAt', 'desc'), limit(100));
        const meetingsSnapshot = await getDocs(meetingsQuery);
        meetingsSnapshot.docs.forEach(doc => {
          activitiesList.push({
            id: doc.id,
            type: 'meeting',
            ...doc.data()
          });
        });
      }

      // Sort by timestamp
      activitiesList.sort((a, b) => {
        const timeA = a.timestamp?.toDate() || a.createdAt?.toDate() || new Date(0);
        const timeB = b.timestamp?.toDate() || b.createdAt?.toDate() || new Date(0);
        return timeB - timeA;
      });

      setActivities(activitiesList.slice(0, 100));
    } catch (error) {
      console.error('Error fetching activities:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Activity Log</h1>
        <p className="text-gray-600">View all sales team activities</p>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Filter Activity
        </label>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">All Activities</option>
          <option value="calls">Calls Only</option>
          <option value="meetings">Meetings Only</option>
        </select>
      </div>

      {/* Activities List */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Recent Activities</h2>
        {loading ? (
          <div className="text-center py-8">Loading activities...</div>
        ) : activities.length === 0 ? (
          <div className="text-center py-8 text-gray-600">
            No activities found
          </div>
        ) : (
          <div className="space-y-4">
            {activities.map((activity) => (
              <div
                key={activity.id}
                className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => activity.leadId && navigate(`/admin/leads/${activity.leadId}`)}
              >
                <div className="flex items-start space-x-4">
                  <div className={`p-2 rounded-lg ${
                    activity.type === 'call' ? 'bg-blue-100' : 'bg-green-100'
                  }`}>
                    {activity.type === 'call' ? (
                      <Phone className={activity.type === 'call' ? 'text-blue-600' : 'text-green-600'} size={20} />
                    ) : (
                      <Calendar className="text-green-600" size={20} />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold">
                        {activity.type === 'call' ? 'Call' : 'Meeting'}: {activity.leadName || 'Unknown'}
                      </h3>
                      <span className="text-sm text-gray-500">
                        {format(
                          (activity.timestamp || activity.createdAt)?.toDate() || new Date(),
                          'MMM d, yyyy h:mm a'
                        )}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p className="flex items-center space-x-1">
                        <User size={14} className="text-gray-500" />
                        <span>
                          <strong>User:</strong>{' '}
                          {activity.userEmail || (activity.userId ? activity.userId.substring(0, 10) + '...' : 'Unknown')}
                        </span>
                      </p>
                      {activity.type === 'call' ? (
                        <>
                          <p><strong>Phone:</strong> {activity.leadPhone || 'N/A'}</p>
                          <p><strong>Response:</strong> 
                            <span className={`ml-2 px-2 py-1 rounded text-xs ${
                              activity.response === 'positive' ? 'bg-green-100 text-green-700' :
                              activity.response === 'negative' ? 'bg-red-100 text-red-700' :
                              'bg-yellow-100 text-yellow-700'
                            }`}>
                              {activity.response === 'positive' ? 'Positive' :
                               activity.response === 'negative' ? 'Negative' : 'No Response'}
                            </span>
                          </p>
                          {activity.note && (
                            <p><strong>Note:</strong> {activity.note}</p>
                          )}
                        </>
                      ) : (
                        <>
                          <p><strong>Date & Time:</strong> {format(activity.date?.toDate() || new Date(), 'MMM d, yyyy h:mm a')}</p>
                          {activity.location && (
                            <p><strong>Location:</strong> {activity.location}</p>
                          )}
                          <p><strong>Status:</strong> 
                            <span className={`ml-2 px-2 py-1 rounded text-xs ${
                              activity.status === 'completed' ? 'bg-green-100 text-green-700' :
                              activity.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                              'bg-blue-100 text-blue-700'
                            }`}>
                              {activity.status}
                            </span>
                          </p>
                          {activity.notes && (
                            <p><strong>Notes:</strong> {activity.notes}</p>
                          )}
                        </>
                      )}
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

export default AdminActivity;

