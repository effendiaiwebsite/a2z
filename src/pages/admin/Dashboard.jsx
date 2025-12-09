import { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { Users, Phone, Calendar, TrendingUp, CheckCircle } from 'lucide-react';
import { startOfDay, isSameDay } from 'date-fns';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalLeads: 0,
    totalCalls: 0,
    totalMeetings: 0,
    activeSalesPeople: 0
  });
  const [todayStats, setTodayStats] = useState({
    calls: 0,
    meetings: 0,
    positiveResponses: 0
  });
  const [salesPeople, setSalesPeople] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const today = startOfDay(new Date());
      // Fetch all data (no users collection to avoid permission issues)
      const [leadsSnapshot, callsSnapshot, meetingsSnapshot] = await Promise.all([
        getDocs(collection(db, 'leads')),
        getDocs(collection(db, 'calls')),
        getDocs(collection(db, 'meetings'))
      ]);

      // Process leads
      const totalLeads = leadsSnapshot.size;

      // Process calls
      const allCalls = callsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const totalCalls = allCalls.length;
      const todayCalls = allCalls.filter(call => {
        const callDate = call.date?.toDate();
        return callDate && isSameDay(callDate, today);
      });
      const positiveResponses = todayCalls.filter(call => call.response === 'positive').length;

      // Process meetings
      const allMeetings = meetingsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const totalMeetings = allMeetings.length;
      const todayMeetings = allMeetings.filter(meeting => {
        const meetingDate = meeting.date?.toDate();
        return meetingDate && isSameDay(meetingDate, today);
      });

      // Process sales people (derive from calls/meetings)
      const userIds = new Set();
      allCalls.forEach(call => userIds.add(call.userId));
      allMeetings.forEach(meeting => userIds.add(meeting.userId));

      // Map userId -> first seen email (from calls/meetings)
      const userEmailMap = {};
      allCalls.forEach(call => {
        if (call.userId && !userEmailMap[call.userId] && call.userEmail) {
          userEmailMap[call.userId] = call.userEmail;
        }
      });
      allMeetings.forEach(meeting => {
        if (meeting.userId && !userEmailMap[meeting.userId] && meeting.userEmail) {
          userEmailMap[meeting.userId] = meeting.userEmail;
        }
      });

      // Get sales person stats
      const salesPeopleData = Array.from(userIds).map((userId) => {
        const userCalls = allCalls.filter(call => call.userId === userId);
        const userMeetings = allMeetings.filter(meeting => meeting.userId === userId);
        const todayUserCalls = userCalls.filter(call => {
          const callDate = call.date?.toDate();
          return callDate && isSameDay(callDate, today);
        });
        const todayUserMeetings = userMeetings.filter(meeting => {
          const meetingDate = meeting.date?.toDate();
          return meetingDate && isSameDay(meetingDate, today);
        });

        return {
          userId,
          userEmail: userEmailMap[userId] || 'Unknown',
          totalCalls: userCalls.length,
          totalMeetings: userMeetings.length,
          todayCalls: todayUserCalls.length,
          todayMeetings: todayUserMeetings.length,
          callsTarget: 50,
          meetingsTarget: 5
        };
      });

      setStats({
        totalLeads,
        totalCalls,
        totalMeetings,
        activeSalesPeople: userIds.size
      });

      setTodayStats({
        calls: todayCalls.length,
        meetings: todayMeetings.length,
        positiveResponses
      });

      setSalesPeople(salesPeopleData);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading dashboard...</div>;
  }

  return (
    <div>
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-sm sm:text-base text-gray-600">Overview of sales team performance</p>
      </div>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Total Leads</p>
              <p className="text-3xl font-bold">{stats.totalLeads}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <Users className="text-blue-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Total Calls</p>
              <p className="text-3xl font-bold">{stats.totalCalls}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <Phone className="text-green-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Total Meetings</p>
              <p className="text-3xl font-bold">{stats.totalMeetings}</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-lg">
              <Calendar className="text-purple-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Active Sales People</p>
              <p className="text-3xl font-bold">{stats.activeSalesPeople}</p>
            </div>
            <div className="bg-orange-100 p-3 rounded-lg">
              <TrendingUp className="text-orange-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Today's Stats */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4">Today's Activity</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">{todayStats.calls}</div>
            <div className="text-gray-600">Calls Made</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">{todayStats.meetings}</div>
            <div className="text-gray-600">Meetings Scheduled</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">{todayStats.positiveResponses}</div>
            <div className="text-gray-600">Positive Responses</div>
          </div>
        </div>
      </div>

      {/* Sales People Performance */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Sales Team Performance Today</h2>
        {salesPeople.length === 0 ? (
          <div className="text-center py-8 text-gray-600">
            No sales activity today
          </div>
        ) : (
          <div className="space-y-4">
            {salesPeople.map((person, index) => {
              const callsPercentage = (person.todayCalls / person.callsTarget) * 100;
              const meetingsPercentage = (person.todayMeetings / person.meetingsTarget) * 100;
              const callsComplete = person.todayCalls >= person.callsTarget;
              const meetingsComplete = person.todayMeetings >= person.meetingsTarget;

              return (
                <div key={person.userId || index} className="border border-gray-200 rounded-lg p-4">
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold">
                        {person.userEmail !== 'Unknown' ? person.userEmail : `User: ${person.userId.substring(0, 8)}...`}
                      </span>
                      <div className="flex items-center space-x-2">
                        {callsComplete && meetingsComplete && (
                          <CheckCircle className="text-green-600" size={20} />
                        )}
                        <span className={`text-sm px-2 py-1 rounded ${
                          callsComplete && meetingsComplete ? 'bg-green-100 text-green-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {callsComplete && meetingsComplete ? 'Targets Met' : 'In Progress'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-600">Calls</span>
                        <span className="text-sm font-semibold">
                          {person.todayCalls} / {person.callsTarget}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className={`h-3 rounded-full transition-all ${
                            callsComplete ? 'bg-green-500' : 'bg-blue-600'
                          }`}
                          style={{ width: `${Math.min(callsPercentage, 100)}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-600">Meetings</span>
                        <span className="text-sm font-semibold">
                          {person.todayMeetings} / {person.meetingsTarget}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className={`h-3 rounded-full transition-all ${
                            meetingsComplete ? 'bg-green-500' : 'bg-green-600'
                          }`}
                          style={{ width: `${Math.min(meetingsPercentage, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;

