import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, addDoc, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../contexts/AuthContext';
import { format, startOfDay, isSameDay } from 'date-fns';

export const useDailyProgress = () => {
  const { user } = useAuth();
  const [progress, setProgress] = useState({
    calls: 0,
    meetings: 0,
    callsTarget: 50,
    meetingsTarget: 5
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchTodayProgress = async () => {
      try {
        const today = startOfDay(new Date());
        // Query by userId only (avoid composite index requirement), then filter client-side by date
        const callsQuery = query(collection(db, 'calls'), where('userId', '==', user.uid));
        const meetingsQuery = query(collection(db, 'meetings'), where('userId', '==', user.uid));

        const [callsSnapshot, meetingsSnapshot] = await Promise.all([
          getDocs(callsQuery),
          getDocs(meetingsQuery)
        ]);

        const todayCalls = callsSnapshot.docs.filter(doc => {
          const callDate = doc.data().date?.toDate();
          return callDate && isSameDay(callDate, today);
        });

        const todayMeetings = meetingsSnapshot.docs.filter(doc => {
          const meetingDate = doc.data().date?.toDate();
          return meetingDate && isSameDay(meetingDate, today);
        });

        setProgress({
          calls: todayCalls.length,
          meetings: todayMeetings.length,
          callsTarget: 50,
          meetingsTarget: 5
        });
      } catch (error) {
        console.error('Error fetching progress:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTodayProgress();
  }, [user]);

  return { progress, loading, setProgress };
};

