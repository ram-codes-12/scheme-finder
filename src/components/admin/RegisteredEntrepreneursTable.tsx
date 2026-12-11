import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Search,
  Filter,
  Download,
  Eye,
  CheckCircle2,
  Clock,
  Building2,
  FileSpreadsheet,
  RefreshCw,
  X,
  FileCheck2,
  MapPin,
  Coins,
  ShieldCheck,
  Award
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { RegisteredEntrepreneurSummary } from '../../types';

interface Props {
  selectedState?: string;
  selectedDistrict?: string;
}

export const RegisteredEntrepreneursTable: React.FC<Props> = ({
  selectedState,
  selectedDistrict
}) => {
  const { token } = useAuth();
  const [users, setUsers] = useState<RegisteredEntrepreneurSummary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState('all');
  const [sectorFilter, setSectorFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState<RegisteredEntrepreneurSummary | null>(null);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (selectedState && selectedState !== 'All States (National)' && selectedState !== 'All States') {
        queryParams.append('state', selectedState);
      }
      if (selectedDistrict && selectedDistrict !== 'All Districts') {
        queryParams.append('district', selectedDistrict);
      }
      if (stageFilter !== 'all') {
        queryParams.append('stage', stageFilter);
      }
      if (searchQuery.trim()) {
        queryParams.append('search', searchQuery.trim());
      }

      const res = await fetch(`/api/auth/users?${queryParams.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token || ''}`,
          'Accept': 'application/json'
        }
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.users)) {
        setUsers(data.users);
      }
    } catch (err) {
      console.warn('Failed to load registered entrepreneurs:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [token, selectedState, selectedDistrict, stageFilter]);

  // Client-side quick filter for instantaneous typing
  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      if (sectorFilter !== 'all' && u.sector !== sectorFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          u.fullName.toLowerCase().includes(q) ||
          u.businessName.toLowerCase().includes(q) ||
          u.district.toLowerCase().includes(q) ||
          u.state.toLowerCase().includes(q) ||
          u.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [users, sectorFilter, searchQuery]);

  // Export to CSV
  const handleExportCSV = () => {
    const headers = [
      'Beneficiary ID',
      'Citizen Name',
      'Masked Email',
      'Masked Mobile',
      'State',
      'District',
      'Category',
      'Sector',
      'Business Venture',
      'Project Outlay (INR)',
      'Readiness Score (%)',
      'Application Stage',
      'Registration Date'
    ];

    const rows = filteredUsers.map(u => [
      `"${u.id}"`,
      `"${u.fullName}"`,
      `"${u.maskedEmail}"`,
      `"${u.maskedMobile}"`,
      `"${u.state}"`,
      `"${u.district}"`,
      `"${u.category}"`,
      `"${u.sector}"`,
      `"${u.businessName}"`,
      u.projectCost,
      u.readinessScore,
      `"${u.applicationStage}"`,
      `"${u.registrationDate.split('T')[0]}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `UdyamSetu_Registered_Entrepreneurs_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStageBadge = (stage: string) => {
    switch (stage) {
      case 'bank_sanctioned':
        return { label: 'Bank Sanctioned', bg: 'bg-emerald-100 text-emerald-900 border-emerald-300' };
      case 'applied_jansamarth':
        return { label: 'JanSamarth Applied', bg: 'bg-teal-100 text-teal-900 border-teal-300' };
      case 'dpr_ready':
        return { label: 'DPR Ready', bg: 'bg-blue-100 text-blue-900 border-blue-300' };
      case 'profile_complete':
        return { label: 'Profile Verified', bg: 'bg-amber-100 text-amber-900 border-amber-300' };
      default:
        return { label: 'Draft Progress', bg: 'bg-slate-100 text-slate-800 border-slate-300' };
    }
  };

  return (
    <div className="space-y-4" id="registered-entrepreneurs-section">
      {/* Controls and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchUsers()}
              placeholder="Search by citizen, venture, district, or category..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-700 outline-none"
              id="admin-entrepreneurs-search-input"
            />
          </div>

          <button
            onClick={fetchUsers}
            disabled={isLoading}
            className="p-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer"
            title="Refresh Directory"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-emerald-700' : ''}`} />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Stage Filter */}
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-700 font-medium"
            id="admin-filter-stage-select"
          >
            <option value="all">All Application Stages</option>
            <option value="draft">Draft Progress</option>
            <option value="profile_complete">Profile Verified</option>
            <option value="dpr_ready">DPR Ready</option>
            <option value="applied_jansamarth">JanSamarth Applied</option>
            <option value="bank_sanctioned">Bank Sanctioned</option>
          </select>

          {/* Export CSV Button */}
          <button
            onClick={handleExportCSV}
            className="px-3 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            id="admin-export-entrepreneurs-csv"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Summary Stat Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Registered Beneficiaries</span>
          <div className="text-lg font-bold text-slate-900 mt-0.5">{filteredUsers.length}</div>
        </div>
        <div className="p-3 bg-emerald-50/60 border border-emerald-200 rounded-xl">
          <span className="text-[11px] font-semibold text-emerald-800 uppercase tracking-wider">Avg Readiness Score</span>
          <div className="text-lg font-bold text-emerald-900 mt-0.5">
            {filteredUsers.length ? Math.round(filteredUsers.reduce((a, b) => a + b.readinessScore, 0) / filteredUsers.length) : 0}%
          </div>
        </div>
        <div className="p-3 bg-blue-50/60 border border-blue-200 rounded-xl">
          <span className="text-[11px] font-semibold text-blue-800 uppercase tracking-wider">Bank Sanctioned / Applied</span>
          <div className="text-lg font-bold text-blue-900 mt-0.5">
            {filteredUsers.filter(u => u.applicationStage === 'bank_sanctioned' || u.applicationStage === 'applied_jansamarth').length}
          </div>
        </div>
        <div className="p-3 bg-amber-50/60 border border-amber-200 rounded-xl">
          <span className="text-[11px] font-semibold text-amber-800 uppercase tracking-wider">Total Project Outlay</span>
          <div className="text-lg font-bold text-amber-900 mt-0.5">
            ₹{(filteredUsers.reduce((a, b) => a + b.projectCost, 0) / 100000).toFixed(1)} L
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Beneficiary &amp; Enterprise</th>
                <th className="py-3 px-3">Location</th>
                <th className="py-3 px-3">Category &amp; Sector</th>
                <th className="py-3 px-3">Project Outlay</th>
                <th className="py-3 px-3">Readiness</th>
                <th className="py-3 px-3">Stage Status</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    <div className="w-6 h-6 border-2 border-emerald-700 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    Loading official entrepreneur registry...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No registered entrepreneurs match the current filter criteria.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const badge = getStageBadge(u.applicationStage);
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{u.fullName}</div>
                        <div className="text-[11px] text-slate-600 flex items-center gap-1 mt-0.5">
                          <Building2 className="w-3 h-3 text-slate-400" />
                          <span className="truncate max-w-[180px]">{u.businessName}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                          ID: {u.id} • {u.maskedMobile}
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <div className="font-medium text-slate-800 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
                          <span>{u.district}</span>
                        </div>
                        <div className="text-[11px] text-slate-500">{u.state}</div>
                      </td>

                      <td className="py-3 px-3">
                        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                          {u.category}
                        </span>
                        <div className="text-[11px] text-slate-600 mt-1 truncate max-w-[150px]">
                          {u.sector}
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900">
                          ₹{(u.projectCost / 100000).toFixed(2)} Lakhs
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {u.eligibleSchemesCount} schemes eligible
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <div className="w-12 bg-slate-200 rounded-full h-2 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                u.readinessScore >= 80 ? 'bg-emerald-600' : u.readinessScore >= 60 ? 'bg-amber-500' : 'bg-rose-500'
                              }`}
                              style={{ width: `${u.readinessScore}%` }}
                            />
                          </div>
                          <span className="font-bold text-slate-800 text-[11px]">
                            {u.readinessScore}%
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${badge.bg}`}>
                          {badge.label}
                        </span>
                      </td>

                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => setSelectedUser(u)}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          <span>View Details</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Citizen Detail View Modal */}
      {selectedUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full border border-slate-300 shadow-2xl p-6 relative overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-white to-emerald-600 absolute top-0 left-0" />

            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-900 rounded-full">
                    Beneficiary Dossier
                  </span>
                  <span className="text-xs text-slate-400 font-mono">{selectedUser.id}</span>
                </div>
                <h3 className="font-bold text-slate-900 text-lg mt-1 font-serif">
                  {selectedUser.fullName}
                </h3>
                <p className="text-xs text-slate-600">{selectedUser.businessName}</p>
              </div>

              <button
                onClick={() => setSelectedUser(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-500 font-medium">Location:</span>
                  <p className="font-semibold text-slate-800">{selectedUser.district}, {selectedUser.state}</p>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Social Category:</span>
                  <p className="font-semibold text-slate-800">{selectedUser.category}</p>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Sector:</span>
                  <p className="font-semibold text-slate-800">{selectedUser.sector}</p>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Estimated Project Cost:</span>
                  <p className="font-bold text-emerald-800">₹{(selectedUser.projectCost).toLocaleString('en-IN')}</p>
                </div>
              </div>

              <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-200 flex items-center justify-between">
                <div>
                  <span className="text-emerald-900 font-bold block">Application Readiness Score</span>
                  <span className="text-[11px] text-emerald-700">Evaluates KYC, DPR &amp; Loan Eligibility</span>
                </div>
                <span className="text-xl font-mono font-bold text-emerald-800">
                  {selectedUser.readinessScore}%
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <span className="text-slate-500 font-medium">Privacy Masked Contacts (DPDP Act):</span>
                <p className="font-mono text-slate-700">Email: {selectedUser.maskedEmail}</p>
                <p className="font-mono text-slate-700">Mobile: {selectedUser.maskedMobile}</p>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                <span>Registered On: {new Date(selectedUser.registrationDate).toLocaleDateString('en-IN')}</span>
                <span>Active Status: Synced</span>
              </div>
            </div>

            <button
              onClick={() => setSelectedUser(null)}
              className="w-full py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800 transition-colors"
            >
              Close Dossier View
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
