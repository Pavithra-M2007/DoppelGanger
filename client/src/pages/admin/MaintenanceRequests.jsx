import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import RequestTable from '../../components/RequestTable';
import { useMachines } from '../../context/MachineContext';

const MaintenanceRequests = () => {
  const { requests } = useMachines();

  return (
    <div className="dashboard-layout">
      <Navbar />
      <div className="dashboard-content">
        <Sidebar />
        <main className="main-content">
          <h1 className="page-title">Maintenance Request Queue</h1>
          <RequestTable requests={requests} showSensorData={true} />
        </main>
      </div>
    </div>
  );
};

export default MaintenanceRequests;
