import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { 
  Cog, 
  Zap, 
  Settings, 
  Wrench, 
  Calendar,
  Package,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  TrendingUp,
  Shield,
  Award,
  Gauge
} from 'lucide-react';
import { DashboardSection } from './components/DashboardSection';
import { UnitSelector } from './components/UnitSelector';
import { useUrlParams } from './hooks/useUrlParams';
import { 
  machinesApi, 
  breakdownMaintenanceApi, 
  periodicMaintenanceApi, 
  sparePartsApi, 
  equipmentApi,
  machineCountsApi,
  maintenanceCountsApi,
  sparePartsCountsApi,
  equipmentCountsApi
} from './services/api';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});

function Dashboard() {
  const { divisionId } = useUrlParams();
  const [selectedUnitId, setSelectedUnitId] = useState<string | undefined>(undefined);

  // Create optimized tiles that use chart API for counts but original API for data
  const createOptimizedTile = (title: string, countFn: () => Promise<number>, dataFn: () => Promise<any>, icon: any, color: string, dataType: any) => ({
    title,
    queryKey: `${title.toLowerCase().replace(/\s+/g, '-')}-${divisionId}-${selectedUnitId || 'all'}`,
    queryFn: countFn,
    dataFn, // Keep original data function for table view
    icon,
    color,
    dataType
  });

  const machinesTiles = [
    createOptimizedTile(
      'Total Machines',
      async () => {
        const counts = await machineCountsApi.getStatusCounts(divisionId, selectedUnitId);
        return Object.values(counts).reduce((sum, count) => sum + count, 0);
      },
      () => machinesApi.getAll(divisionId, {}, selectedUnitId),
      Cog,
      'border-l-blue-500',
      'machine' as const
    ),
    createOptimizedTile(
      'Active Machines',
      async () => {
        const counts = await machineCountsApi.getStatusCounts(divisionId, selectedUnitId);
        return counts['Active'] || 0;
      },
      () => machinesApi.getByStatus('Active', divisionId, selectedUnitId),
      CheckCircle,
      'border-l-green-500',
      'machine' as const
    ),
    createOptimizedTile(
      'Under Service',
      async () => {
        const counts = await machineCountsApi.getStatusCounts(divisionId, selectedUnitId);
        return counts['Service'] || 0;
      },
      () => machinesApi.getByStatus('Service', divisionId, selectedUnitId),
      Wrench,
      'border-l-yellow-500',
      'machine' as const
    ),
    createOptimizedTile(
      'Idle Machines',
      async () => {
        const counts = await machineCountsApi.getStatusCounts(divisionId, selectedUnitId);
        return counts['Idle'] || 0;
      },
      () => machinesApi.getByStatus('Idle', divisionId, selectedUnitId),
      Clock,
      'border-l-gray-500',
      'machine' as const
    ),
    createOptimizedTile(
      'In Transit',
      async () => {
        const counts = await machineCountsApi.getStatusCounts(divisionId, selectedUnitId);
        return counts['Moving'] || 0;
      },
      () => machinesApi.getByStatus('Moving', divisionId, selectedUnitId),
      TrendingUp,
      'border-l-purple-500',
      'machine' as const
    ),
    createOptimizedTile(
      'Owned Machines',
      async () => {
        const counts = await machineCountsApi.getOwnershipCounts(divisionId, selectedUnitId);
        return counts['Owned'] || 0;
      },
      () => machinesApi.getByOwnership('Owned', divisionId, selectedUnitId),
      Users,
      'border-l-indigo-500',
      'machine' as const
    ),
    createOptimizedTile(
      'Rented Machines',
      async () => {
        const counts = await machineCountsApi.getOwnershipCounts(divisionId, selectedUnitId);
        return counts['Rented'] || 0;
      },
      () => machinesApi.getByOwnership('Rented', divisionId, selectedUnitId),
      Package,
      'border-l-orange-500',
      'machine' as const
    ),
    createOptimizedTile(
      'Demo Machines',
      async () => {
        const counts = await machineCountsApi.getOwnershipCounts(divisionId, selectedUnitId);
        return counts['Demo'] || 0;
      },
      () => machinesApi.getByOwnership('Demo', divisionId, selectedUnitId),
      Settings,
      'border-l-pink-500',
      'machine' as const
    ),
    createOptimizedTile(
      'Broken Machines',
      async () => {
        const counts = await machineCountsApi.getStatusCounts(divisionId, selectedUnitId);
        return counts['Breakdown'] || 0;
      },
      () => machinesApi.getByStatus('Breakdown', divisionId, selectedUnitId),
      AlertTriangle,
      'border-l-red-500',
      'machine' as const
    )
  ];

  const amcWarrantyTiles = [
    createOptimizedTile(
      'AMC Active',
      async () => {
        const counts = await machineCountsApi.getAMCCounts(divisionId, selectedUnitId);
        return counts['Yes'] || 0;
      },
      () => machinesApi.getByAMC('Yes', divisionId, selectedUnitId),
      Shield,
      'border-l-green-500',
      'machine' as const
    ),
    createOptimizedTile(
      'No AMC',
      async () => {
        const counts = await machineCountsApi.getAMCCounts(divisionId, selectedUnitId);
        return counts['No'] || 0;
      },
      () => machinesApi.getByAMC('No', divisionId, selectedUnitId),
      AlertTriangle,
      'border-l-red-500',
      'machine' as const
    ),
    createOptimizedTile(
      'Under Warranty',
      async () => {
        const counts = await machineCountsApi.getWarrantyCounts(divisionId, selectedUnitId);
        return counts['Yes'] || 0;
      },
      () => machinesApi.getByWarranty('Yes', divisionId, selectedUnitId),
      Award,
      'border-l-blue-500',
      'machine' as const
    ),
    createOptimizedTile(
      'No Warranty',
      async () => {
        const counts = await machineCountsApi.getWarrantyCounts(divisionId, selectedUnitId);
        return counts['No'] || 0;
      },
      () => machinesApi.getByWarranty('No', divisionId, selectedUnitId),
      AlertTriangle,
      'border-l-red-500',
      'machine' as const
    )
  ];

  const calibrationTiles = [
    createOptimizedTile(
      'Calibration Required',
      async () => {
        const counts = await machineCountsApi.getCalibrationCounts(divisionId, selectedUnitId);
        return counts['Yes'] || 0;
      },
      () => machinesApi.getByCalibration('Yes', divisionId, selectedUnitId),
      Gauge,
      'border-l-yellow-500',
      'machine' as const
    ),
    createOptimizedTile(
      'No Calibration',
      async () => {
        const counts = await machineCountsApi.getCalibrationCounts(divisionId, selectedUnitId);
        return counts['No'] || 0;
      },
      () => machinesApi.getByCalibration('No', divisionId, selectedUnitId),
      CheckCircle,
      'border-l-green-500',
      'machine' as const
    )
  ];

  const breakdownMaintenanceTiles = [
    createOptimizedTile(
      'Total Breakdown',
      async () => {
        const counts = await maintenanceCountsApi.getBreakdownStatusCounts(divisionId, selectedUnitId);
        return Object.values(counts).reduce((sum, count) => sum + count, 0);
      },
      () => breakdownMaintenanceApi.getAll(divisionId, {}, undefined, selectedUnitId),
      AlertTriangle,
      'border-l-red-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Assigned Breakdown',
      async () => {
        const counts = await maintenanceCountsApi.getBreakdownStatusCounts(divisionId, selectedUnitId);
        return counts['Assigned'] || 0;
      },
      () => breakdownMaintenanceApi.getByStatus('Assigned', divisionId, undefined, selectedUnitId),
      CheckCircle,
      'border-l-green-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Escalated Breakdown',
      async () => {
        const counts = await maintenanceCountsApi.getBreakdownStatusCounts(divisionId, selectedUnitId);
        return (counts['Escalated To Floor Manager'] || 0) + (counts['Escalated To Head Mech'] || 0) + (counts['Escalated To Unit Manager'] || 0);
      },
      () => breakdownMaintenanceApi.getByStatus('Escalated', divisionId, undefined, selectedUnitId),
      TrendingUp,
      'border-l-orange-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Not Attended Breakdown',
      async () => {
        const counts = await maintenanceCountsApi.getBreakdownStatusCounts(divisionId, selectedUnitId);
        return counts['Not Attended'] || 0;
      },
      () => breakdownMaintenanceApi.getByStatus('Not Attended', divisionId, undefined, selectedUnitId),
      AlertTriangle,
      'border-l-red-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Pending Approval',
      async () => {
        const counts = await maintenanceCountsApi.getBreakdownStatusCounts(divisionId, selectedUnitId);
        return (counts['Pending Approval by Head Elec'] || 0) + (counts['Pending Approval by Head Mech'] || 0);
      },
      () => breakdownMaintenanceApi.getByStatus('Pending Approval', divisionId, undefined, selectedUnitId),
      Clock,
      'border-l-yellow-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Resolved Breakdown',
      async () => {
        const counts = await maintenanceCountsApi.getBreakdownStatusCounts(divisionId, selectedUnitId);
        return counts['Resolved'] || 0;
      },
      () => breakdownMaintenanceApi.getByStatus('Resolved', divisionId, undefined, selectedUnitId),
      CheckCircle,
      'border-l-green-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Electrical Breakdown',
      async () => {
        const counts = await maintenanceCountsApi.getBreakdownCategoryCounts(divisionId, selectedUnitId);
        return counts['Electrical Breakdown'] || 0;
      },
      () => breakdownMaintenanceApi.getByCategory('Electrical Breakdown', divisionId, undefined, selectedUnitId),
      Zap,
      'border-l-yellow-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Mechanical Breakdown',
      async () => {
        const counts = await maintenanceCountsApi.getBreakdownCategoryCounts(divisionId, selectedUnitId);
        return counts['Mechanical Breakdown'] || 0;
      },
      () => breakdownMaintenanceApi.getByCategory('Mechanical Breakdown', divisionId, undefined, selectedUnitId),
      Cog,
      'border-l-orange-500',
      'maintenance' as const
    )
  ];

  const periodicMaintenanceTiles = [
    createOptimizedTile(
      'Total Periodic',
      async () => {
        const counts = await maintenanceCountsApi.getPeriodicStatusCounts(divisionId, selectedUnitId);
        return Object.values(counts).reduce((sum, count) => sum + count, 0);
      },
      () => periodicMaintenanceApi.getAll(divisionId, {}, undefined, selectedUnitId),
      Calendar,
      'border-l-blue-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Assigned Periodic',
      async () => {
        const counts = await maintenanceCountsApi.getPeriodicStatusCounts(divisionId, selectedUnitId);
        return counts['Assigned'] || 0;
      },
      () => periodicMaintenanceApi.getByStatus('Assigned', divisionId, undefined, selectedUnitId),
      CheckCircle,
      'border-l-green-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Not Attended Periodic',
      async () => {
        const counts = await maintenanceCountsApi.getPeriodicStatusCounts(divisionId, selectedUnitId);
        return counts['Not Attended'] || 0;
      },
      () => periodicMaintenanceApi.getByStatus('Not Attended', divisionId, undefined, selectedUnitId),
      AlertTriangle,
      'border-l-red-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Escalated Periodic',
      async () => {
        const counts = await maintenanceCountsApi.getPeriodicStatusCounts(divisionId, selectedUnitId);
        return (counts['Escalated To Floor Manager'] || 0) + (counts['Escalated To Head Mech'] || 0) + (counts['Escalated To Unit Manager'] || 0);
      },
      () => periodicMaintenanceApi.getByStatus('Escalated', divisionId, undefined, selectedUnitId),
      TrendingUp,
      'border-l-orange-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Pending Approval Periodic',
      async () => {
        const counts = await maintenanceCountsApi.getPeriodicStatusCounts(divisionId, selectedUnitId);
        return (counts['Pending Approval by Floor Manager'] || 0) + (counts['Pending Approval by Head Mech'] || 0) + (counts['Pending Approval by Unit Manager'] || 0);
      },
      () => periodicMaintenanceApi.getByStatus('Pending Approval', divisionId, undefined, selectedUnitId),
      Clock,
      'border-l-yellow-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Resolved Periodic',
      async () => {
        const counts = await maintenanceCountsApi.getPeriodicStatusCounts(divisionId, selectedUnitId);
        return counts['Resolved'] || 0;
      },
      () => periodicMaintenanceApi.getByStatus('Resolved', divisionId, undefined, selectedUnitId),
      CheckCircle,
      'border-l-green-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Pending Periodic',
      async () => {
        const counts = await maintenanceCountsApi.getPeriodicStatusCounts(divisionId, selectedUnitId);
        return counts['Pending'] || 0;
      },
      () => periodicMaintenanceApi.getByStatus('Pending', divisionId, undefined, selectedUnitId),
      Clock,
      'border-l-yellow-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Upcoming Periodic',
      async () => {
        const counts = await maintenanceCountsApi.getPeriodicStatusCounts(divisionId, selectedUnitId);
        return counts['Upcoming'] || 0;
      },
      () => periodicMaintenanceApi.getByStatus('Upcoming', divisionId, undefined, selectedUnitId),
      Calendar,
      'border-l-purple-500',
      'maintenance' as const
    )
  ];

  const sparePartsTiles = [
    createOptimizedTile(
      'Total Stock',
      async () => {
        const counts = await sparePartsCountsApi.getStatusCounts(divisionId, selectedUnitId);
        return Object.values(counts).reduce((sum, count) => sum + count, 0);
      },
      () => sparePartsApi.getAll(divisionId, {}, selectedUnitId),
      Package,
      'border-l-blue-500',
      'sparepart' as const
    ),
    createOptimizedTile(
      'In Stock',
      async () => {
        const counts = await sparePartsCountsApi.getStatusCounts(divisionId, selectedUnitId);
        return counts['In Stock'] || 0;
      },
      () => sparePartsApi.getByStatus('In Stock', divisionId, selectedUnitId),
      CheckCircle,
      'border-l-green-500',
      'sparepart' as const
    ),
    createOptimizedTile(
      'Critical Stock',
      async () => {
        const counts = await sparePartsCountsApi.getStatusCounts(divisionId, selectedUnitId);
        return counts['Critical'] || 0;
      },
      () => sparePartsApi.getByStatus('Critical', divisionId, selectedUnitId),
      AlertTriangle,
      'border-l-yellow-500',
      'sparepart' as const
    ),
    createOptimizedTile(
      'Out of Stock',
      async () => {
        const counts = await sparePartsCountsApi.getStatusCounts(divisionId, selectedUnitId);
        return counts['Out of Stock'] || 0;
      },
      () => sparePartsApi.getByStatus('Out of Stock', divisionId, selectedUnitId),
      AlertTriangle,
      'border-l-red-500',
      'sparepart' as const
    )
  ];

  const electricalUtilityTiles = [
    createOptimizedTile(
      'Total Equipment',
      async () => {
        const counts = await equipmentCountsApi.getStatusCounts(divisionId, selectedUnitId);
        return Object.values(counts).reduce((sum, count) => sum + count, 0);
      },
      () => equipmentApi.getAll(divisionId, {}, selectedUnitId),
      Zap,
      'border-l-blue-500',
      'equipment' as const
    ),
    createOptimizedTile(
      'Active Equipment',
      async () => {
        const counts = await equipmentCountsApi.getStatusCounts(divisionId, selectedUnitId);
        return counts['Working'] || 0;
      },
      () => equipmentApi.getByStatus('Working', divisionId, selectedUnitId),
      CheckCircle,
      'border-l-green-500',
      'equipment' as const
    ),
    createOptimizedTile(
      'Under Service',
      async () => {
        const counts = await equipmentCountsApi.getStatusCounts(divisionId, selectedUnitId);
        return counts['Repair'] || 0;
      },
      () => equipmentApi.getByStatus('Repair', divisionId, selectedUnitId),
      Wrench,
      'border-l-yellow-500',
      'equipment' as const
    ),
    createOptimizedTile(
      'Not Working',
      async () => {
        const counts = await equipmentCountsApi.getStatusCounts(divisionId, selectedUnitId);
        return counts['Not Working'] || 0;
      },
      () => equipmentApi.getByStatus('Not Working', divisionId, selectedUnitId),
      AlertTriangle,
      'border-l-red-500',
      'equipment' as const
    )
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Asset Management Dashboard</h1>
          {divisionId && (
            <p className="text-gray-600">Division: <span className="font-medium">{divisionId}</span></p>
          )}
        </div>

        {divisionId && (
          <UnitSelector
            divisionId={divisionId}
            selectedUnitId={selectedUnitId}
            onUnitSelect={setSelectedUnitId}
          />
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <DashboardSection 
            title="Machines" 
            tiles={machinesTiles} 
            sectionIcon={Cog}
            sectionColor="border-l-blue-500"
          />
          <DashboardSection 
            title="AMC/Warranty Status" 
            tiles={amcWarrantyTiles}
            sectionIcon={Shield}
            sectionColor="border-l-green-500"
          />
          <DashboardSection 
            title="Calibration" 
            tiles={calibrationTiles}
            sectionIcon={Gauge}
            sectionColor="border-l-yellow-500"
          />
          <DashboardSection 
            title="Breakdown Maintenance" 
            tiles={breakdownMaintenanceTiles}
            sectionIcon={AlertTriangle}
            sectionColor="border-l-red-500"
          />
          <DashboardSection 
            title="Periodic Maintenance" 
            tiles={periodicMaintenanceTiles}
            sectionIcon={Calendar}
            sectionColor="border-l-blue-500"
          />
          <DashboardSection 
            title="Spare Parts" 
            tiles={sparePartsTiles}
            sectionIcon={Package}
            sectionColor="border-l-purple-500"
          />
          <DashboardSection 
            title="Electrical and Utility" 
            tiles={electricalUtilityTiles}
            sectionIcon={Zap}
            sectionColor="border-l-orange-500"
          />
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Dashboard />
    </QueryClientProvider>
  );
}

export default App;