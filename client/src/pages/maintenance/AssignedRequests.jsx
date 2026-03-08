import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import RequestTable from '../../components/RequestTable';
import { useMachines } from '../../context/MachineContext';
import { useAuth } from '../../context/AuthContext';

const AssignedRequests = () => {
  const navigate = useNavigate();
  const { requests } = useMachines();
  const { user } = useAuth();

  const assignedRequests = requests.filter(r => r.assignedTo === user?.name);

  const handleUpdate = (id) => {
    navigate(`/maintenance/update/${id}`);
  };

  return (
    <div className="dashboard-layout">
      <Navbar />
      <div className="dashboard-content">
        <Sidebar />
        <main className="main-content">
          <h1 className="page-title">My Assigned Tasks</h1>
          <RequestTable requests={assignedRequests} showActions={true} showSensorData={true} onUpdate={handleUpdate} />
        </main>
      </div>
    </div>
  );
};

export default AssignedRequests;
