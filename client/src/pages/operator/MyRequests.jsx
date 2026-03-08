import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { useMachines } from '../../context/MachineContext';
import { useAuth } from '../../context/AuthContext';

const MyRequests = () => {
  const { requests } = useMachines();
  const { user } = useAuth();

  const myRequests = requests.filter(r => r.reportedBy === user?.name);

  return (
    <div className="dashboard-layout">
      <Navbar />
      <div className="dashboard-content">
        <Sidebar />
        <main className="main-content">
          <h1 className="page-title">My Reported Issues</h1>
          
          {myRequests.length === 0 ? (
            <div className="empty-state">
              <p>You haven't reported any issues yet.</p>
            </div>
          ) : (
            <div className="table-container">
              <table className="request-table">
                <thead>
                  <tr>
                    <th>Request ID</th>
                    <th>Machine</th>
                    <th>Issue</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Assigned To</th>
                    <th>Reported Date</th>
                  </tr>
                </thead>
                <tbody>
                  {myRequests.map((req) => (
                    <tr key={req.id}>
                      <td>{req.id}</td>
                      <td>{req.machine}</td>
                      <td>{req.issue}</td>
                      <td>
                        <span className={`priority-badge priority-${req.priority.toLowerCase()}`}>
                          {req.priority}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge status-${req.status.toLowerCase().replace(' ', '-')}`}>
                          {req.status}
                        </span>
                      </td>
                      <td>{req.assignedTo}</td>
                      <td>{new Date(req.createdAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default MyRequests;
