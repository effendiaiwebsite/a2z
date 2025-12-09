import { useState, useEffect } from 'react';
import { collection, query, getDocs, addDoc, doc, updateDoc, writeBatch } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useAuth } from '../../contexts/AuthContext';
import { Upload, Search, Filter, Download } from 'lucide-react';
import Papa from 'papaparse';
import { useNavigate } from 'react-router-dom';

const SalesLeads = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [leads, setLeads] = useState([]);
  const [filteredLeads, setFilteredLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterResponse, setFilterResponse] = useState('all');
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });

  useEffect(() => {
    fetchLeads();
  }, []);

  useEffect(() => {
    filterLeads();
  }, [searchTerm, filterResponse, leads]);

  const fetchLeads = async () => {
    try {
      const leadsRef = collection(db, 'leads');
      const snapshot = await getDocs(leadsRef);
      const leadsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setLeads(leadsData);
      setFilteredLeads(leadsData);
    } catch (error) {
      console.error('Error fetching leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterLeads = () => {
    let filtered = [...leads];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(lead =>
        lead.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.number?.includes(searchTerm) ||
        lead.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Response filter
    if (filterResponse !== 'all') {
      filtered = filtered.filter(lead => lead.lastCallResponse === filterResponse);
    }

    setFilteredLeads(filtered);
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploading(true);
    setUploadProgress({ current: 0, total: 0 });
    
    try {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        transformHeader: (header) => {
          // Normalize header names to lowercase for case-insensitive matching
          return header.trim().toLowerCase();
        },
        complete: async (results) => {
          const leadsToAdd = [];
          
          // Process each row and normalize column names
          for (const row of results.data) {
            // Normalize row keys to lowercase for case-insensitive access
            const normalizedRow = {};
            Object.keys(row).forEach(key => {
              normalizedRow[key.toLowerCase()] = row[key];
            });
            
            // Handle empty columns - check both lowercase and original case
            const leadData = {
              name: (normalizedRow.name || row.name || '').trim() || '',
              number: (normalizedRow.number || row.number || '').trim() || '',
              description: (normalizedRow.description || row.description || '').trim() || '',
              website: (normalizedRow.website || row.website || '').trim() || '',
              createdAt: new Date(),
              userId: user.uid
            };

            // Only add if at least name or number exists
            if (leadData.name || leadData.number) {
              leadsToAdd.push(leadData);
            }
          }

          if (leadsToAdd.length === 0) {
            alert('No valid leads found in the CSV file. Please check the format.');
            setUploading(false);
            return;
          }

          setUploadProgress({ current: 0, total: leadsToAdd.length });

          // Use batch writes for better performance (Firestore allows up to 500 writes per batch)
          const BATCH_SIZE = 500;
          let uploadedCount = 0;
          let errorCount = 0;

          for (let i = 0; i < leadsToAdd.length; i += BATCH_SIZE) {
            const batch = writeBatch(db);
            const batchLeads = leadsToAdd.slice(i, i + BATCH_SIZE);
            
            batchLeads.forEach(lead => {
              const leadRef = doc(collection(db, 'leads'));
              batch.set(leadRef, lead);
            });

            try {
              await batch.commit();
              uploadedCount += batchLeads.length;
              setUploadProgress({ current: uploadedCount, total: leadsToAdd.length });
            } catch (error) {
              console.error('Error adding batch:', error);
              errorCount += batchLeads.length;
            }
          }

          if (errorCount > 0) {
            alert(`Uploaded ${uploadedCount} leads, but ${errorCount} failed. Please check the console for details.`);
          } else {
            alert(`Successfully uploaded ${uploadedCount} leads!`);
          }
          
          await fetchLeads();
          setShowUpload(false);
          setUploadProgress({ current: 0, total: 0 });
        },
        error: (error) => {
          console.error('Error parsing CSV:', error);
          alert('Error parsing CSV file. Please check the format. Make sure the file has headers: name, number, description, website');
          setUploading(false);
        }
      });
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Error uploading file. Please try again.');
      setUploading(false);
    }
  };

  const exportLeads = () => {
    const csv = Papa.unparse(filteredLeads.map(lead => ({
      name: lead.name || '',
      number: lead.number || '',
      description: lead.description || '',
      website: lead.website || ''
    })));
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mb-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">Leads</h1>
            <p className="text-sm sm:text-base text-gray-600">Manage and track your leads</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
            <button
              onClick={() => setShowUpload(!showUpload)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2 text-sm sm:text-base"
            >
              <Upload size={18} />
              <span>Upload CSV</span>
            </button>
            <button
              onClick={exportLeads}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center space-x-2 text-sm sm:text-base"
            >
              <Download size={18} />
              <span>Export</span>
            </button>
          </div>
        </div>
      </div>

      {showUpload && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Upload Leads CSV</h2>
          <p className="text-gray-600 mb-4">
            Upload a CSV file with columns: name, number, description, website
          </p>
          <input
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            disabled={uploading}
            className="mb-4"
          />
          {uploading && (
            <div className="space-y-2">
              <p className="text-blue-600">
                Uploading... {uploadProgress.total > 0 && `${uploadProgress.current} / ${uploadProgress.total} leads`}
              </p>
              {uploadProgress.total > 0 && (
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div 
                    className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" 
                    style={{ width: `${(uploadProgress.current / uploadProgress.total) * 100}%` }}
                  ></div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, number, or description..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Response
            </label>
            <select
              value={filterResponse}
              onChange={(e) => setFilterResponse(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Leads</option>
              <option value="positive">Positive Response</option>
              <option value="negative">Negative Response</option>
              <option value="no_response">No Response</option>
            </select>
          </div>
        </div>
      </div>

      {/* Leads List */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            {filteredLeads.length} Lead{filteredLeads.length !== 1 ? 's' : ''}
          </h2>
        </div>
        {loading ? (
          <div className="text-center py-8">Loading leads...</div>
        ) : filteredLeads.length === 0 ? (
          <div className="text-center py-8 text-gray-600">
            No leads found. {searchTerm || filterResponse !== 'all' ? 'Try adjusting your filters.' : 'Upload a CSV file to get started.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold">Name</th>
                  <th className="text-left py-3 px-4 font-semibold">Phone</th>
                  <th className="text-left py-3 px-4 font-semibold">Description</th>
                  <th className="text-left py-3 px-4 font-semibold">Website</th>
                  <th className="text-left py-3 px-4 font-semibold">Last Call</th>
                  <th className="text-left py-3 px-4 font-semibold">Response</th>
                  <th className="text-left py-3 px-4 font-semibold">Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.map((lead) => (
                  <tr 
                    key={lead.id} 
                    className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                    onClick={() => navigate(`/sales/leads/${lead.id}`)}
                  >
                    <td className="py-3 px-4">{lead.name || 'N/A'}</td>
                    <td className="py-3 px-4">{lead.number || 'N/A'}</td>
                    <td className="py-3 px-4">{lead.description || 'N/A'}</td>
                    <td className="py-3 px-4">
                      {lead.website ? (
                        <a href={lead.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                          {lead.website}
                        </a>
                      ) : (
                        'N/A'
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {lead.lastCallDate ? new Date(lead.lastCallDate.seconds * 1000).toLocaleDateString() : 'Never'}
                    </td>
                    <td className="py-3 px-4">
                      {lead.lastCallResponse ? (
                        <span className={`px-2 py-1 rounded text-xs ${
                          lead.lastCallResponse === 'positive' ? 'bg-green-100 text-green-700' :
                          lead.lastCallResponse === 'negative' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {lead.lastCallResponse === 'positive' ? 'Positive' :
                           lead.lastCallResponse === 'negative' ? 'Negative' : 'No Response'}
                        </span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/sales/leads/${lead.id}`);
                        }}
                        className="text-blue-600 hover:underline"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default SalesLeads;

