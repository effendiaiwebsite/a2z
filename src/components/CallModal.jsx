import { useState } from 'react';
import { X, CheckCircle, XCircle, Clock, BookOpen, Phone, Calendar, MapPin, Edit3 } from 'lucide-react';
import CallScript from './CallScript';

const CallModal = ({ lead, isOpen, onClose, onSubmit, onCreateMeeting, submitting }) => {
  const [callNote, setCallNote] = useState('');
  const [callResponse, setCallResponse] = useState(null);
  const [showScript, setShowScript] = useState(false);
  const [showMeetingForm, setShowMeetingForm] = useState(false);
  const [meetingDate, setMeetingDate] = useState('');
  const [meetingTime, setMeetingTime] = useState('');
  const [meetingLocation, setMeetingLocation] = useState('');
  const [meetingNotes, setMeetingNotes] = useState('');
  const [meetingStatus, setMeetingStatus] = useState('scheduled');
  const isFollowUp = lead?.lastCallDate;

  if (!isOpen || !lead) return null;

  const handleSubmit = () => {
    if (!callResponse) {
      alert('Please select a response for this call');
      return;
    }
    onSubmit({
      response: callResponse,
      note: callNote
    });
    // Reset form
    setCallNote('');
    setCallResponse(null);
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between">
            <div className="flex items-center space-x-2 sm:space-x-3 flex-1 min-w-0">
              <div className="bg-blue-100 p-1.5 sm:p-2 rounded-lg flex-shrink-0">
                <Phone className="text-blue-600" size={20} />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-lg sm:text-2xl font-bold truncate">{lead.name}</h2>
                <p className="text-gray-600 text-xs sm:text-sm truncate">{lead.number || 'No phone number'}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {/* Content */}
          <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
            {/* Lead Info */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="space-y-2">
                {lead.description && (
                  <p className="text-gray-700">
                    <strong>Description:</strong> {lead.description}
                  </p>
                )}
                {lead.website && (
                  <p className="text-gray-700">
                    <strong>Website:</strong>{' '}
                    <a
                      href={lead.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      {lead.website}
                    </a>
                  </p>
                )}
                {lead.lastCallResponse && (
                  <p className="text-gray-700">
                    <strong>Last Response:</strong>{' '}
                    <span className={`px-2 py-1 rounded text-xs ${
                      lead.lastCallResponse === 'positive' ? 'bg-green-100 text-green-700' :
                      lead.lastCallResponse === 'negative' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {lead.lastCallResponse.replace('_', ' ')}
                    </span>
                  </p>
                )}
              </div>
            </div>

            {/* Script Button */}
            <div className="flex justify-center">
              <button
                onClick={() => setShowScript(true)}
                className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2"
              >
                <BookOpen size={20} />
                <span>View Call Script</span>
              </button>
            </div>

            {/* Call Response */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Call Response *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                <button
                  onClick={() => setCallResponse('positive')}
                  className={`p-6 border-2 rounded-lg transition-all transform hover:scale-105 ${
                    callResponse === 'positive'
                      ? 'border-green-500 bg-green-50 shadow-lg'
                      : 'border-gray-300 hover:border-green-300'
                  }`}
                >
                  <CheckCircle className="mx-auto mb-2 text-green-600" size={40} />
                  <span className="text-sm font-medium block">Positive</span>
                  <span className="text-xs text-gray-500 mt-1">Interested!</span>
                </button>
                <button
                  onClick={() => setCallResponse('negative')}
                  className={`p-6 border-2 rounded-lg transition-all transform hover:scale-105 ${
                    callResponse === 'negative'
                      ? 'border-red-500 bg-red-50 shadow-lg'
                      : 'border-gray-300 hover:border-red-300'
                  }`}
                >
                  <XCircle className="mx-auto mb-2 text-red-600" size={40} />
                  <span className="text-sm font-medium block">Negative</span>
                  <span className="text-xs text-gray-500 mt-1">Not interested</span>
                </button>
                <button
                  onClick={() => setCallResponse('no_response')}
                  className={`p-6 border-2 rounded-lg transition-all transform hover:scale-105 ${
                    callResponse === 'no_response'
                      ? 'border-yellow-500 bg-yellow-50 shadow-lg'
                      : 'border-gray-300 hover:border-yellow-300'
                  }`}
                >
                  <Clock className="mx-auto mb-2 text-yellow-600" size={40} />
                  <span className="text-sm font-medium block">No Response</span>
                  <span className="text-xs text-gray-500 mt-1">Didn't answer</span>
                </button>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes
              </label>
              <textarea
                value={callNote}
                onChange={(e) => setCallNote(e.target.value)}
                rows="5"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Add notes about the call, what was discussed, next steps, etc..."
              />
            </div>

            {/* Meeting booking toggle */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowMeetingForm(!showMeetingForm)}
                className="w-full px-4 py-3 border border-purple-300 text-purple-700 rounded-lg font-semibold hover:bg-purple-50 transition-colors flex items-center justify-center space-x-2"
              >
                <Calendar size={18} />
                <span>{showMeetingForm ? 'Hide Meeting Form' : 'Book Meeting from this call'}</span>
              </button>
            </div>

            {/* Meeting Form */}
            {showMeetingForm && (
              <div className="mt-4 border border-purple-100 rounded-lg p-4 bg-purple-50">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Meeting Date *
                    </label>
                    <input
                      type="date"
                      value={meetingDate}
                      onChange={(e) => setMeetingDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Meeting Time *
                    </label>
                    <input
                      type="time"
                      value={meetingTime}
                      onChange={(e) => setMeetingTime(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="mt-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Location
                  </label>
                  <div className="flex items-center space-x-2">
                    <MapPin size={16} className="text-purple-500" />
                    <input
                      type="text"
                      value={meetingLocation}
                      onChange={(e) => setMeetingLocation(e.target.value)}
                      placeholder="Meeting location or address"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="mt-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes
                  </label>
                  <div className="flex items-start space-x-2">
                    <Edit3 size={16} className="text-purple-500 mt-1" />
                    <textarea
                      value={meetingNotes}
                      onChange={(e) => setMeetingNotes(e.target.value)}
                      rows="3"
                      placeholder="Agenda, location details, visitor instructions..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="mt-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    value={meetingStatus}
                    onChange={(e) => setMeetingStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="scheduled">Scheduled</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="mt-4 flex space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (!meetingDate || !meetingTime) {
                        alert('Please set meeting date and time');
                        return;
                      }
                      if (onCreateMeeting) {
                        onCreateMeeting({
                          date: meetingDate,
                          time: meetingTime,
                          location: meetingLocation,
                          notes: meetingNotes,
                          status: meetingStatus
                        });
                      }
                      setShowMeetingForm(false);
                      setMeetingDate('');
                      setMeetingTime('');
                      setMeetingLocation('');
                      setMeetingNotes('');
                      setMeetingStatus('scheduled');
                    }}
                    className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-colors"
                  >
                    Save Meeting
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMeetingForm(false);
                      setMeetingDate('');
                      setMeetingTime('');
                      setMeetingLocation('');
                      setMeetingNotes('');
                      setMeetingStatus('scheduled');
                    }}
                    className="px-4 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex space-x-4 pt-4 border-t border-gray-200">
              <button
                onClick={onClose}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting || !callResponse}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105"
              >
                {submitting ? 'Submitting...' : 'Submit Call ✓'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {showScript && (
        <CallScript
          isFollowUp={isFollowUp}
          leadName={lead.name}
          onClose={() => setShowScript(false)}
        />
      )}
    </>
  );
};

export default CallModal;

