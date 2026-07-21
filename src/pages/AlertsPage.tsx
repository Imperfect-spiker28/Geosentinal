import React, { useState, useMemo, useCallback } from 'react';
import { CheckCircle, Clock, AlertTriangle, Shield } from 'lucide-react';
import { useAlertStore, ALERT_SEVERITY_CONFIG } from '../stores/alertStore';
import { formatDateTime, formatRelativeTime } from '../utils/formatters';
import { SearchBar } from '../components/ui/SearchBar';
import { Tabs } from '../components/ui/Tabs';
import { Badge } from '../components/ui/Badge';
import type { Alert, AlertSeverity } from '../data/types';

const AlertsPage: React.FC = () => {
  const alerts = useAlertStore((s) => s.alerts);
  const acknowledgeAlert = useAlertStore((s) => s.acknowledgeAlert);
  const resolveAlert = useAlertStore((s) => s.resolveAlert);

  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('active');
  const [severityFilter, setSeverityFilter] = useState<string>('all');

  const activeAlerts = useMemo(() => alerts.filter((a) => !a.resolved), [alerts]);
  const resolvedAlerts = useMemo(() => alerts.filter((a) => a.resolved), [alerts]);
  const currentAlerts = activeTab === 'active' ? activeAlerts : resolvedAlerts;

  const filteredAlerts = useMemo(() => {
    return currentAlerts.filter((a) => {
      const matchSearch = !search || a.nodeName.toLowerCase().includes(search.toLowerCase()) || a.reason.toLowerCase().includes(search.toLowerCase()) || a.nodeId.toLowerCase().includes(search.toLowerCase());
      const matchSeverity = severityFilter === 'all' || a.severity === severityFilter;
      return matchSearch && matchSeverity;
    });
  }, [currentAlerts, search, severityFilter]);

  // Stats
  const stats = useMemo(() => {
    const active = activeAlerts.length;
    const critical = activeAlerts.filter((a) => a.severity === 'critical' || a.severity === 'emergency').length;
    const unack = activeAlerts.filter((a) => !a.acknowledgedBy).length;
    return { active, critical, unacknowledged: unack, total: alerts.length };
  }, [alerts, activeAlerts]);

  const handleAcknowledge = useCallback((alertId: string) => {
    acknowledgeAlert(alertId, 'Admin');
  }, [acknowledgeAlert]);

  const handleResolve = useCallback((alertId: string) => {
    resolveAlert(alertId);
  }, [resolveAlert]);

  const getSeverityIcon = useCallback((severity: AlertSeverity) => {
    if (severity === 'critical' || severity === 'emergency') return <Shield className="w-4 h-4" />;
    if (severity === 'high' || severity === 'warning') return <AlertTriangle className="w-4 h-4" />;
    return <Clock className="w-4 h-4" />;
  }, []);

  return (
    <>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-[20px] font-bold text-gray-800 dark:text-gray-100">Alerts</h1>
        <div className="flex items-center gap-3">
          <SearchBar value={search} onChange={setSearch} placeholder="Search alerts..." className="w-[220px]" />
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="px-3 py-2 text-[12px] font-semibold bg-white dark:bg-gray-800 border border-[#E5E7EB] dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300"
          >
            <option value="all">All Severity</option>
            {Object.entries(ALERT_SEVERITY_CONFIG).map(([key, cfg]) => (
              <option key={key} value={key}>{cfg.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Active', value: stats.active, color: '#F97316' },
          { label: 'Critical', value: stats.critical, color: '#DC2626' },
          { label: 'Unacknowledged', value: stats.unacknowledged, color: '#FACC15' },
          { label: 'Total', value: stats.total, color: '#2563EB' },
        ].map((s) => (
          <div key={s.label} className="bg-white dark:bg-gray-800 rounded-[12px] border border-[#E5E7EB] dark:border-gray-700 shadow-[0_2px_4px_rgba(0,0,0,0.02)] p-4">
            <span className="text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">{s.label}</span>
            <div className="text-[24px] font-bold mt-1" style={{ color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <Tabs
        tabs={[
          { key: 'active', label: 'Active', count: activeAlerts.length },
          { key: 'resolved', label: 'Resolved', count: resolvedAlerts.length },
        ]}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        className="mb-4"
      />

      {/* Alert List */}
      <div className="space-y-3">
        {filteredAlerts.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-[12px] border border-[#E5E7EB] dark:border-gray-700 p-12 text-center text-[13px] text-gray-400 dark:text-gray-500">
            No alerts found
          </div>
        ) : (
          filteredAlerts.map((alert: Alert) => {
            const cfg = ALERT_SEVERITY_CONFIG[alert.severity];
            return (
              <div
                key={alert.id}
                className="bg-white dark:bg-gray-800 rounded-[12px] border border-[#E5E7EB] dark:border-gray-700 shadow-[0_2px_4px_rgba(0,0,0,0.02)] p-4 transition-all duration-200 hover:shadow-[0_4px_6px_rgba(0,0,0,0.04)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="p-2 rounded-full flex-shrink-0" style={{ backgroundColor: `${cfg.color}15`, color: cfg.color }}>
                      {getSeverityIcon(alert.severity)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge label={cfg.label} color={cfg.color} size="sm" />
                        <span className="text-[12px] font-bold text-[#2563EB]">{alert.nodeId}</span>
                        <span className="text-[11px] text-gray-400 dark:text-gray-500">{alert.location}</span>
                        {alert.escalatedFrom && (
                          <Badge label={`Escalated from ${alert.escalatedFrom}`} color="#F97316" size="sm" />
                        )}
                      </div>
                      <p className="text-[13px] font-medium text-gray-800 dark:text-gray-200 mt-1">{alert.reason}</p>
                      <div className="flex items-center gap-4 mt-2 text-[11px] text-gray-400 dark:text-gray-500">
                        <span>{formatDateTime(alert.timestamp)}</span>
                        <span>Risk: {alert.riskScore}%</span>
                        {alert.acknowledgedBy && <span>Ack: {alert.acknowledgedBy}</span>}
                        {alert.assignedTo && <span>Assigned: {alert.assignedTo}</span>}
                        {alert.resolvedAt && <span>Resolved: {formatRelativeTime(alert.resolvedAt)}</span>}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  {!alert.resolved && (
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {!alert.acknowledgedBy && (
                        <button
                          onClick={() => handleAcknowledge(alert.id)}
                          className="px-3 py-1.5 text-[11px] font-semibold rounded-md bg-[#2563EB] text-white hover:bg-blue-600 transition-colors duration-200"
                        >
                          Acknowledge
                        </button>
                      )}
                      <button
                        onClick={() => handleResolve(alert.id)}
                        className="px-3 py-1.5 text-[11px] font-semibold rounded-md bg-[#22C55E] text-white hover:bg-green-600 transition-colors duration-200"
                      >
                        <CheckCircle className="w-3 h-3 inline mr-1" />Resolve
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </>
  );
};

export default AlertsPage;
