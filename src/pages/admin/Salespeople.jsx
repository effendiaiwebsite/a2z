import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { Users, Phone, Calendar, Trophy } from 'lucide-react';

const AdminSalespeople = () => {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [callsSnapshot, meetingsSnapshot] = await Promise.all([
        getDocs(collection(db, 'calls')),
        getDocs(collection(db, 'meetings'))
      ]);

      const calls = callsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const meetings = meetingsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      const users = {};
      calls.forEach(call => {
        if (!users[call.userId]) users[call.userId] = { calls: 0, meetings: 0, email: call.userEmail || 'Unknown' };
        users[call.userId].calls += 1;
        if (call.userEmail && users[call.userId].email === 'Unknown') users[call.userId].email = call.userEmail;
      });
      meetings.forEach(meeting => {
        if (!users[meeting.userId]) users[meeting.userId] = { calls: 0, meetings: 0, email: meeting.userEmail || 'Unknown' };
        users[meeting.userId].meetings += 1;
        if (meeting.userEmail && users[meeting.userId].email === 'Unknown') users[meeting.userId].email = meeting.userEmail;
      });

      const data = Object.entries(users).map(([userId, val]) => ({
        userId,
        email: val.email,
        calls: val.calls,
        meetings: val.meetings
      }));

      // sort by calls then meetings
      data.sort((a, b) => b.calls - a.calls || b.meetings - a.meetings);
      setStats(data);
    } catch (error) {
      console.error('Error fetching salespeople stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Sales People</h1>
        <p className="text-gray-600">Performance overview</p>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        {loading ? (
          <div className="text-center py-8">Loading sales data...</div>
        ) : stats.length === 0 ? (
          <div className="text-center py-8 text-gray-600">No sales data yet.</div>
        ) : (
          <div className="space-y-4">
            {stats.map((user, idx) => (
              <div
                key={user.userId}
                className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors flex items-center justify-between"
              >
                <div className="flex items-center space-x-3">
                  <div className="bg-blue-100 text-blue-700 rounded-full h-10 w-10 flex items-center justify-center font-bold">
                    {idx + 1}
                  </div>
                  <div>
                    <p className="font-semibold">
                      {user.email !== 'Unknown' ? user.email : `User: ${user.userId.substring(0, 10)}...`}
                    </p>
                    <p className="text-sm text-gray-600">Calls & Meetings</p>
                  </div>
                </div>
                <div className="flex items-center space-x-6">
                  <div className="flex items-center space-x-2 text-blue-700">
                    <Phone size={18} />
                    <span className="font-semibold">{user.calls} calls</span>
                  </div>
                  <div className="flex items-center space-x-2 text-green-700">
                    <Calendar size={18} />
                    <span className="font-semibold">{user.meetings} meetings</span>
                  </div>
                  {idx === 0 && (
                    <div className="flex items-center space-x-2 text-yellow-600">
                      <Trophy size={18} />
                      <span className="font-semibold">Top Performer</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminSalespeople;

