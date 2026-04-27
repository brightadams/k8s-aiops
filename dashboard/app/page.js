'use client';

import { useState, useEffect } from 'react';
import { 
  Activity, CheckCircle, XCircle, AlertTriangle, 
  Clock, Zap, Users, RefreshCw, Eye, ChevronRight,
  Upload, Database, Server, Ticket, BookOpen, BarChart3
} from 'lucide-react';

export default function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [actions, setActions] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [selectedAction, setSelectedAction] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [activeTab, setActiveTab] = useState('jobs');
  const [stats, setStats] = useState({
    totalJobs: 0,
    totalActions: 0,
    totalTickets: 0,
    incidents: 0,
    autoScaled: 0,
    manualRequired: 0,
    failed: 0,
    successRate: 0,
    pendingTickets: 0,
    resolvedTickets: 0
  });
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/jobs?filter=${filter}&limit=200`);
      const data = await response.json();
      
      if (response.ok) {
        setJobs(data.jobs);
        updateStats(data.jobs, actions, tickets);
      }
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchActions = async () => {
    try {
      const response = await fetch('/api/actions?limit=100');
      const data = await response.json();
      if (response.ok) {
        setActions(data.actions);
        updateStats(jobs, data.actions, tickets);
      }
    } catch (error) {
      console.error('Error fetching actions:', error);
    }
  };

  const fetchTickets = async () => {
    try {
      const response = await fetch('/api/tickets?limit=100');
      const data = await response.json();
      if (response.ok) {
        setTickets(data.tickets);
        updateStats(jobs, actions, data.tickets);
      }
    } catch (error) {
      console.error('Error fetching tickets:', error);
    }
  };

  const updateStats = (jobsData, actionsData, ticketsData) => {
    const totalJobs = jobsData.length;
    const incidents = jobsData.filter(j => j.incident !== null && j.incident !== undefined).length;
    const autoScaled = jobsData.filter(j => j.action === 'auto_scaled').length;
    const manualRequired = jobsData.filter(j => j.action === 'manual_required').length;
    const failed = jobsData.filter(j => j.status === 'failed').length;
    const success = jobsData.filter(j => j.status === 'success').length;
    const successRate = totalJobs > 0 ? ((success / totalJobs) * 100).toFixed(1) : 0;
    const pendingTickets = ticketsData.filter(t => t.status === 'pending_approval' || t.status === 'open').length;
    const resolvedTickets = ticketsData.filter(t => t.status === 'resolved' || t.status === 'closed').length;

    setStats({
      totalJobs,
      totalActions: actionsData.length,
      totalTickets: ticketsData.length,
      incidents,
      autoScaled,
      manualRequired,
      failed,
      successRate,
      pendingTickets,
      resolvedTickets
    });
  };

  const handleBulkUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploading(true);
    const reader = new FileReader();
    
    reader.onload = async (e) => {
      try {
        const uploadData = JSON.parse(e.target.result);
        const response = await fetch('/api/jobs/bulk', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(uploadData),
        });
        
        const result = await response.json();
        
        if (response.ok) {
          alert(`Success! ${result.count} jobs uploaded.`);
          fetchJobs();
          setShowUpload(false);
        } else {
          alert('Upload failed: ' + result.error);
        }
      } catch (error) {
        console.error('Error parsing JSON:', error);
        alert('Invalid JSON file');
      } finally {
        setUploading(false);
        event.target.value = '';
      }
    };
    
    reader.readAsText(file);
  };

  useEffect(() => {
    fetchJobs();
    fetchActions();
    fetchTickets();
  }, [filter]);

  const getStatusIcon = (status) => {
    switch(status) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'incident':
        return <AlertTriangle className="w-5 h-5 text-orange-500" />;
      default:
        return <Activity className="w-5 h-5 text-gray-500" />;
    }
  };

  const getActionBadge = (action) => {
    switch(action) {
      case 'auto_scaled':
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300">
            <Zap className="w-3 h-3 mr-1" />
            Auto-scaled
          </span>
        );
      case 'manual_required':
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300">
            <Users className="w-3 h-3 mr-1" />
            Manual Required
          </span>
        );
      case 'none':
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400">
            No Action
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300">
            Failed
          </span>
        );
      default:
        return null;
    }
  };

  const getTicketStatusBadge = (status) => {
    switch(status) {
      case 'pending_approval':
        return <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300">Pending Approval</span>;
      case 'resolved':
        return <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300">Resolved</span>;
      case 'closed':
        return <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400">Closed</span>;
      default:
        return <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300">Open</span>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                AIOps Agent Dashboard
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Connected to MongoDB • All Collections View
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowUpload(true)}
                className="inline-flex items-center px-3 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-medium transition-colors"
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload Data
              </button>
              <button
                onClick={() => {
                  fetchJobs();
                  fetchActions();
                  fetchTickets();
                }}
                disabled={loading}
                className="inline-flex items-center px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh All
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Jobs</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalJobs}</p>
                <p className="text-xs text-green-600 dark:text-green-400 mt-1">Success Rate: {stats.successRate}%</p>
              </div>
              <Database className="w-8 h-8 text-blue-500 opacity-50" />
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Actions Taken</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalActions}</p>
                <div className="flex gap-2 mt-1">
                  <span className="text-xs text-blue-600">Auto: {stats.autoScaled}</span>
                  <span className="text-xs text-yellow-600">Manual: {stats.manualRequired}</span>
                </div>
              </div>
              <Activity className="w-8 h-8 text-purple-500 opacity-50" />
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Tickets</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalTickets}</p>
                <div className="flex gap-2 mt-1">
                  <span className="text-xs text-yellow-600">Pending: {stats.pendingTickets}</span>
                  <span className="text-xs text-green-600">Resolved: {stats.resolvedTickets}</span>
                </div>
              </div>
              <Ticket className="w-8 h-8 text-green-500 opacity-50" />
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Incidents</p>
                <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{stats.incidents}</p>
                <p className="text-xs text-red-600 dark:text-red-400 mt-1">Failed: {stats.failed}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-orange-500 opacity-50" />
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-4">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('jobs')}
              className={`py-2 px-1 inline-flex items-center gap-2 border-b-2 font-medium text-sm ${
                activeTab === 'jobs'
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <Database className="w-4 h-4" />
              Agent Jobs
            </button>
            <button
              onClick={() => setActiveTab('actions')}
              className={`py-2 px-1 inline-flex items-center gap-2 border-b-2 font-medium text-sm ${
                activeTab === 'actions'
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <Activity className="w-4 h-4" />
              Agent Actions
            </button>
            <button
              onClick={() => setActiveTab('tickets')}
              className={`py-2 px-1 inline-flex items-center gap-2 border-b-2 font-medium text-sm ${
                activeTab === 'tickets'
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <Ticket className="w-4 h-4" />
              Tickets
            </button>
          </nav>
        </div>
      </div>

      {/* Filter Bar (only for jobs) */}
      {activeTab === 'jobs' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-4">
          <div className="flex flex-wrap gap-2">
            {['all', 'incidents', 'auto_scaled', 'manual_required', 'failed'].map((filterType) => (
              <button
                key={filterType}
                onClick={() => setFilter(filterType)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors capitalize ${
                  filter === filterType
                    ? filterType === 'incidents' ? 'bg-orange-600 text-white'
                      : filterType === 'auto_scaled' ? 'bg-blue-600 text-white'
                      : filterType === 'manual_required' ? 'bg-yellow-600 text-white'
                      : filterType === 'failed' ? 'bg-red-600 text-white'
                      : 'bg-blue-600 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                }`}
              >
                {filterType === 'all' ? 'All Jobs' : filterType.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Jobs Table */}
      {activeTab === 'jobs' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-900/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Job ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Time</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Incident</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Action</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Description</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {loading ? (
                    <tr>
                      <td colSpan="7" className="px-6 py-12 text-center">
                        <div className="flex items-center justify-center">
                          <RefreshCw className="w-6 h-6 animate-spin text-blue-500" />
                          <span className="ml-2 text-gray-500 dark:text-gray-400">Loading from MongoDB...</span>
                        </div>
                      </td>
                    </tr>
                  ) : jobs.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                        No jobs found. Click "Upload Data" to import sample data.
                      </td>
                    </tr>
                  ) : (
                    jobs.map((job) => (
                      <tr key={job._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer" onClick={() => setSelectedJob(job)}>
                        <td className="px-6 py-4 whitespace-nowrap">{getStatusIcon(job.status)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">#{job.jobId}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 text-gray-400 mr-2" />
                            <span className="text-sm text-gray-900 dark:text-white">
                              {new Date(job.timestamp).toLocaleString()}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {job.incident ? (
                            <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300">
                              <AlertTriangle className="w-3 h-3 mr-1" />
                              {job.incident}
                            </span>
                          ) : (
                            <span className="text-xs text-gray-400">—</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">{getActionBadge(job.action)}</td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{job.description}</p>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedJob(job);
                            }}
                            className="inline-flex items-center text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            <span className="text-sm">View</span>
                            <ChevronRight className="w-4 h-4 ml-1" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Actions Table */}
      {activeTab === 'actions' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-900/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Action Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Timestamp</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Details</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Requires Approval</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">View</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {actions.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                        No actions found in database.
                      </td>
                    </tr>
                  ) : (
                    actions.map((action) => (
                      <tr key={action._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer" onClick={() => setSelectedAction(action)}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-purple-100 dark:bg-purple-900/20 text-purple-800 dark:text-purple-300">
                            {action.action_type}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                          {new Date(action.timestamp).toLocaleString()}
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {action.action_type === 'auto_scale' && `Scaled ${action.deployment} from ${action.old_replicas} to ${action.new_replicas}`}
                            {action.action_type === 'rag_retrieval' && `Retrieved ${action.runbooks_used?.length || 0} runbooks`}
                            {!action.action_type && 'Action recorded'}
                          </p>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {action.requires_approval ? (
                            <span className="text-yellow-600 dark:text-yellow-400">Yes</span>
                          ) : (
                            <span className="text-green-600 dark:text-green-400">No</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedAction(action);
                            }}
                            className="inline-flex items-center text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            <span className="text-sm">View</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tickets Table */}
      {activeTab === 'tickets' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-900/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Ticket ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Title</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Issue Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Created</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Platform</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {tickets.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                        No tickets found in database.
                      </td>
                    </tr>
                  ) : (
                    tickets.map((ticket) => (
                      <tr key={ticket._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer" onClick={() => setSelectedTicket(ticket)}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm font-mono text-gray-900 dark:text-white">{ticket.ticket_id}</span>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-gray-900 dark:text-white">{ticket.title}</p>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300">
                            {ticket.issue_type}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">{getTicketStatusBadge(ticket.status)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                          {new Date(ticket.created_at).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-gray-600 dark:text-gray-400">{ticket.platform}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTicket(ticket);
                            }}
                            className="inline-flex items-center text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            <span className="text-sm">View</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUpload && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setShowUpload(false)}>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Upload Jobs Data</h3>
            </div>
            <div className="px-6 py-4">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Upload a JSON file containing job data to populate the database.
              </p>
              <input
                type="file"
                accept=".json"
                onChange={handleBulkUpload}
                disabled={uploading}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-gray-600 dark:file:text-gray-200"
              />
              {uploading && (
                <div className="mt-4 flex items-center justify-center">
                  <RefreshCw className="w-5 h-5 animate-spin text-blue-500" />
                  <span className="ml-2 text-sm text-gray-500">Uploading...</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Job Details Modal */}
      {selectedJob && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedJob(null)}>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Job Details - #{selectedJob.jobId}
                </h3>
                <button onClick={() => setSelectedJob(null)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</label>
                  <div className="mt-1 flex items-center">
                    {getStatusIcon(selectedJob.status)}
                    <span className="ml-2 text-sm text-gray-900 dark:text-white capitalize">{selectedJob.status}</span>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Timestamp</label>
                  <p className="mt-1 text-sm text-gray-900 dark:text-white">{new Date(selectedJob.timestamp).toLocaleString()}</p>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Incident</label>
                  <p className="mt-1 text-sm text-gray-900 dark:text-white">{selectedJob.incident || 'None'}</p>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Action Required</label>
                  <p className="mt-1 text-sm text-gray-900 dark:text-white">
                    {selectedJob.actionRequired ? 'Yes - Human intervention needed' : 'No - Fully automated'}
                  </p>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Description</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-white">{selectedJob.description}</p>
              </div>
              {selectedJob.details && (
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Additional Details</label>
                  <div className="mt-2 bg-gray-50 dark:bg-gray-900/50 p-3 rounded-lg">
                    {selectedJob.details.analysis && (
                      <div className="mb-3">
                        <p className="text-sm font-semibold mb-1">Analysis:</p>
                        <pre className="text-xs bg-gray-900 text-green-400 p-2 rounded overflow-x-auto">
                          {JSON.stringify(selectedJob.details.analysis, null, 2)}
                        </pre>
                      </div>
                    )}
                    {selectedJob.details.action_taken && (
                      <div>
                        <p className="text-sm font-semibold mb-1">Action Taken:</p>
                        <pre className="text-xs bg-gray-900 text-green-400 p-2 rounded overflow-x-auto">
                          {JSON.stringify(selectedJob.details.action_taken, null, 2)}
                        </pre>
                      </div>
                    )}
                    {selectedJob.details.resource_usage && (
                      <div className="mt-3">
                        <p className="text-sm font-semibold mb-1">Resource Usage:</p>
                        <pre className="text-xs bg-gray-900 text-green-400 p-2 rounded overflow-x-auto">
                          {JSON.stringify(selectedJob.details.resource_usage, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                </div>
              )}
              {selectedJob.action === 'auto_scaled' && (
                <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                  <p className="text-sm text-blue-800 dark:text-blue-300">
                    ⚡ Auto-scaling action was executed automatically by the agent without human intervention.
                  </p>
                </div>
              )}
              {selectedJob.action === 'manual_required' && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg">
                  <p className="text-sm text-yellow-800 dark:text-yellow-300">
                    👤 This incident requires manual approval from the operations team before execution.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Action Details Modal */}
      {selectedAction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedAction(null)}>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Action Details</h3>
                <button onClick={() => setSelectedAction(null)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Action Type</label>
                  <p className="mt-1 text-sm text-gray-900 dark:text-white">{selectedAction.action_type}</p>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Timestamp</label>
                  <p className="mt-1 text-sm text-gray-900 dark:text-white">{new Date(selectedAction.timestamp).toLocaleString()}</p>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Requires Approval</label>
                  <p className="mt-1 text-sm text-gray-900 dark:text-white">{selectedAction.requires_approval ? 'Yes' : 'No'}</p>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Full Details</label>
                <pre className="mt-2 text-xs bg-gray-900 text-green-400 p-3 rounded overflow-x-auto">
                  {JSON.stringify(selectedAction, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Ticket Details Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedTicket(null)}>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{selectedTicket.ticket_id}</h3>
                <button onClick={() => setSelectedTicket(null)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Title</label>
                  <p className="mt-1 text-sm text-gray-900 dark:text-white">{selectedTicket.title}</p>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Issue Type</label>
                  <p className="mt-1 text-sm text-gray-900 dark:text-white">{selectedTicket.issue_type}</p>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</label>
                  <p className="mt-1 text-sm text-gray-900 dark:text-white">{selectedTicket.status}</p>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Platform</label>
                  <p className="mt-1 text-sm text-gray-900 dark:text-white">{selectedTicket.platform}</p>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Created At</label>
                  <p className="mt-1 text-sm text-gray-900 dark:text-white">{new Date(selectedTicket.created_at).toLocaleString()}</p>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Action Taken</label>
                  <p className="mt-1 text-sm text-gray-900 dark:text-white">{selectedTicket.action_taken}</p>
                </div>
              </div>
              {selectedTicket.details && (
                <div>
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Ticket Details</label>
                  <pre className="mt-2 text-xs bg-gray-900 text-green-400 p-3 rounded overflow-x-auto">
                    {JSON.stringify(selectedTicket.details, null, 2)}
                  </pre>
                </div>
              )}
              {selectedTicket.requires_approval && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg">
                  <p className="text-sm text-yellow-800 dark:text-yellow-300">
                    ⚠️ This ticket requires human approval. Please review the proposed commands before executing.
                  </p>
                  {selectedTicket.details?.commands && (
                    <div className="mt-2">
                      <p className="text-sm font-semibold mb-1">Commands to execute:</p>
                      <pre className="text-xs bg-gray-900 text-green-400 p-2 rounded">
                        {selectedTicket.details.commands.join('\n')}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}