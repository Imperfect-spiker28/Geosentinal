import React, { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wifi, Battery, AlertTriangle, CheckCircle, XCircle, MoreVertical, Eye, RotateCcw, Download, Settings, Power, Trash2 } from 'lucide-react';
import { useNodeStore } from '../stores/nodeStore';
import { useSensorStore } from '../stores/sensorStore';
import { RISK_COLORS } from '../data/mockNodes';
import { formatRelativeTime, getBatteryColor, getSignalColor } from '../utils/formatters';
import { Badge } from '../components/ui/Badge';
import { SearchBar } from '../components/ui/SearchBar';
import type { SensorNode, RiskCategory } from '../data/types';

const STATUS_CONFIG: Record<string, { color: string; label: string }> = {
  online: { color: '#22C55E', label: 'Online' },
  offline: { color: '#6B7280', label: 'Offline' },
  warning: { color: '#FACC15', label: 'Warning' },
  critical: { color: '#DC2626', label: 'Critical' },
  maintenance: { color: '#3B82F6', label: 'Maintenance' },
};

const NodesPage: React.FC = () => {
  const navigate = useNavigate();
  const nodes = useNodeStore((s) => s.nodes);
  const sensorNodes = useSensorStore((s) => s.nodes);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  const filteredNodes = useMemo(() => {
    return nodes.filter((n) => {
      const matchSearch = search === '' || n.name.toLowerCase().includes(search.toLowerCase()) || n.id.toLowerCase().includes(search.toLowerCase()) || n.location.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || n.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [nodes, search, statusFilter]);

  const handleViewDetails = useCallback((nodeId: string) => {
    navigate(`/nodes/${nodeId}`);
  }, [navigate]);

  const toggleMenu = useCallback((nodeId: string) => {
    setActiveMenu((prev) => (prev === nodeId ? null : nodeId));
  }, []);

  const getNodeRisk = useCallback((nodeId: string) => {
    return sensorNodes[nodeId]?.riskScore;
  }, [sensorNodes]);

  const getHealthIcon = useCallback((score: number) => {
    if (score >= 80) return <CheckCircle className="w-4 h-4 text-[#22C55E]" />;
    if (score >= 50) return <AlertTriangle className="w-4 h-4 text-[#FACC15]" />;
    return <XCircle className="w-4 h-4 text-[#DC2626]" />;
  }, []);

  return (
    <>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-[20px] font-bold text-gray-800 dark:text-gray-100">Sensor Nodes</h1>
          <p className="text-[13px] text-gray-500 dark:text-gray-400 mt-0.5">
            {nodes.length} nodes deployed · {nodes.filter((n) => n.status === 'online' || n.status === 'warning').length} online
          </p>
        </div>
        <div className="flex items-center gap-3">
          <SearchBar value={search} onChange={setSearch} placeholder="Search nodes..." className="w-[240px]" />
          <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
            {['all', 'online', 'warning', 'offline'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 text-[11px] font-semibold rounded-md capitalize transition-all duration-200 ${
                  statusFilter === status
                    ? 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Nodes Table */}
      <div className="bg-white dark:bg-gray-800 rounded-[12px] border border-[#E5E7EB] dark:border-gray-700 shadow-[0_2px_4px_rgba(0,0,0,0.02)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-900 border-b border-[#E5E7EB] dark:border-gray-700">
                {['Node ID', 'Location', 'Status', 'Battery', 'Signal', 'Risk', 'Last Sync', 'Firmware', 'Health', 'Actions'].map((col) => (
                  <th key={col} className="px-4 py-3 text-left text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider whitespace-nowrap">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredNodes.map((node: SensorNode) => {
                const risk = getNodeRisk(node.id);
                const statusCfg = STATUS_CONFIG[node.status] ?? STATUS_CONFIG.offline;
                return (
                  <tr
                    key={node.id}
                    className="border-b border-[#E5E7EB] dark:border-gray-700 last:border-b-0 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors duration-150"
                  >
                    <td className="px-4 py-3">
                      <button onClick={() => handleViewDetails(node.id)} className="text-[13px] font-bold text-[#2563EB] hover:underline">
                        {node.id}
                      </button>
                      <div className="text-[11px] text-gray-400 dark:text-gray-500">{node.name}</div>
                    </td>
                    <td className="px-4 py-3 text-[13px] text-gray-600 dark:text-gray-300 whitespace-nowrap">{node.location}</td>
                    <td className="px-4 py-3">
                      <Badge label={statusCfg.label} color={statusCfg.color} size="sm" />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Battery className="w-4 h-4" style={{ color: getBatteryColor(node.battery) }} />
                        <span className="text-[13px] font-semibold text-gray-700 dark:text-gray-200">{Math.round(node.battery)}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Wifi className="w-4 h-4" style={{ color: getSignalColor(node.signalRssi) }} />
                        <span className="text-[13px] font-medium text-gray-600 dark:text-gray-300">{node.signalRssi} dBm</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {risk ? (
                        <Badge
                          label={`${risk.overall}%`}
                          color={RISK_COLORS[risk.category as RiskCategory]}
                          size="sm"
                        />
                      ) : (
                        <span className="text-[13px] text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-[12px] text-gray-500 dark:text-gray-400 whitespace-nowrap">
                      {formatRelativeTime(node.lastSync)}
                    </td>
                    <td className="px-4 py-3 text-[12px] text-gray-500 dark:text-gray-400 font-mono">{node.firmware}</td>
                    <td className="px-4 py-3">{getHealthIcon(node.healthScore)}</td>
                    <td className="px-4 py-3">
                      <div className="relative">
                        <button
                          onClick={() => toggleMenu(node.id)}
                          className="p-1.5 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                        {activeMenu === node.id && (
                          <>
                            <div className="fixed inset-0 z-10" onClick={() => setActiveMenu(null)} />
                            <div className="absolute right-0 top-8 z-20 bg-white dark:bg-gray-800 rounded-lg border border-[#E5E7EB] dark:border-gray-700 shadow-lg py-1 min-w-[160px]">
                              {[
                                { icon: Eye, label: 'View Details', action: () => handleViewDetails(node.id) },
                                { icon: RotateCcw, label: 'Restart Node', action: () => setActiveMenu(null) },
                                { icon: Settings, label: 'Calibrate', action: () => setActiveMenu(null) },
                                { icon: Download, label: 'Download Logs', action: () => setActiveMenu(null) },
                                { icon: Power, label: 'Disable', action: () => setActiveMenu(null) },
                                { icon: Trash2, label: 'Delete', action: () => setActiveMenu(null), danger: true },
                              ].map((item) => (
                                <button
                                  key={item.label}
                                  onClick={item.action}
                                  className={`w-full flex items-center gap-2 px-3 py-2 text-[12px] font-medium transition-colors duration-150 ${
                                    'danger' in item && item.danger
                                      ? 'text-red-500 hover:bg-red-50 dark:hover:bg-red-950'
                                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                                  }`}
                                >
                                  <item.icon className="w-3.5 h-3.5" />
                                  {item.label}
                                </button>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default NodesPage;
