import { createContext, useContext, useState, useEffect } from 'react';

const MachineContext = createContext();

export const useMachines = () => useContext(MachineContext);

const generateRandomMachine = (index) => {
  const types = ['CNC', 'PRESS', 'LATHE', 'MILL', 'DRILL'];
  const locations = ['Floor A-1', 'Floor A-2', 'Floor B-1', 'Floor B-2', 'Floor C-1', 'Floor C-2'];
  const type = types[Math.floor(Math.random() * types.length)];
  const temp = 60 + Math.random() * 30;
  const pressure = 80 + Math.random() * 30;
  const vibration = 2 + Math.random() * 4;
  
  return {
    id: `${type}-${String(index).padStart(2, '0')}`,
    location: locations[Math.floor(Math.random() * locations.length)],
    temperature: temp,
    pressure: pressure,
    vibration: vibration,
    status: 'Normal',
    healthScore: 85,
    history: {
      temperature: [temp],
      pressure: [pressure],
      vibration: [vibration],
      timestamps: [new Date().toLocaleTimeString()]
    },
    logs: [{
      timestamp: new Date().toLocaleTimeString(),
      message: 'Machine initialized and operational'
    }],
    addedAt: new Date().toISOString()
  };
};

const calculateAnomalyScore = (temp, pressure, vibration) => {
  let score = 0;
  if (temp > 80) score += (temp - 80) / 20;
  if (pressure > 100) score += (pressure - 100) / 20;
  if (vibration > 5) score += (vibration - 5) / 5;
  return Math.min(score, 1);
};

const getSeverity = (score) => {
  if (score >= 0.8) return 'Critical';
  if (score >= 0.6) return 'Warning';
  return 'Normal';
};

export const MachineProvider = ({ children }) => {
  const [machines, setMachines] = useState(() => {
    const initial = [];
    for (let i = 1; i <= 12; i++) {
      initial.push(generateRandomMachine(i));
    }
    return initial;
  });
  const [anomalies, setAnomalies] = useState([]);
  const [requests, setRequests] = useState([]);
  const [supportTickets, setSupportTickets] = useState([]);
  const [systemEvents, setSystemEvents] = useState([]);
  const [users, setUsers] = useState([
    { id: 1, name: 'John Smith', email: 'john@factory.com', password: 'password123', role: 'Maintenance', status: 'Active' },
    { id: 2, name: 'Sarah Lee', email: 'sarah@factory.com', password: 'password123', role: 'Maintenance', status: 'Active' },
    { id: 3, name: 'Mike Chen', email: 'mike@factory.com', password: 'password123', role: 'Maintenance', status: 'Active' },
    { id: 4, name: 'Admin User', email: 'admin@factory.com', password: 'admin123', role: 'Admin', status: 'Active' }
  ]);

  const addSystemEvent = (type, message, severity = 'info') => {
    const event = {
      id: `EVT-${Date.now()}`,
      type,
      message,
      severity,
      timestamp: new Date().toISOString()
    };
    setSystemEvents(prev => [event, ...prev].slice(0, 100));
  };

  const addMachineLog = (machineId, message) => {
    setMachines(prev => prev.map(m => {
      if (m.id === machineId) {
        const log = { timestamp: new Date().toLocaleTimeString(), message };
        return { ...m, logs: [log, ...(m.logs || [])].slice(0, 50) };
      }
      return m;
    }));
  };

  const detectAnomaly = (machine) => {
    const temp = parseFloat(machine.temperature);
    const pressure = parseFloat(machine.pressure);
    const vibration = parseFloat(machine.vibration);
    const score = calculateAnomalyScore(temp, pressure, vibration);
    const severity = getSeverity(score);

    if (score > 0.6) {
      const issues = [];
      if (temp > 80) issues.push('High temperature');
      if (pressure > 100) issues.push('High pressure');
      if (vibration > 5) issues.push('High vibration');

      const anomaly = {
        id: `ANO-${Date.now()}`,
        machine: machine.id,
        timestamp: new Date().toLocaleTimeString(),
        score: score.toFixed(2),
        severity,
        issues: issues.join(', '),
        action: severity === 'Critical' ? 'Maintenance Request Generated' : 'Alert Sent'
      };
      
      setAnomalies(prev => [anomaly, ...prev].slice(0, 100));
      addMachineLog(machine.id, `Anomaly detected: ${severity} (Score: ${score.toFixed(2)})`);
      addSystemEvent('anomaly', `${machine.id}: ${issues.join(', ')} - ${severity}`, severity.toLowerCase());

      if (severity === 'Critical') {
        createMaintenanceRequest(machine, issues.join(', '), { temp, pressure, vibration });
      }
    }

    return { score, severity };
  };

  const createMaintenanceRequest = (machine, issue, sensorValues) => {
    const technicians = users.filter(u => u.role === 'Maintenance');
    const assignedTo = technicians[Math.floor(Math.random() * technicians.length)]?.name || 'Unassigned';
    
    const request = {
      id: `REQ-${Date.now()}`,
      machine: machine.id,
      issue,
      priority: 'High',
      status: 'Pending',
      assignedTo,
      createdAt: new Date().toISOString(),
      sensorValues
    };
    
    setRequests(prev => [request, ...prev]);
    addMachineLog(machine.id, `Maintenance request ${request.id} created`);
    addSystemEvent('maintenance', `Request ${request.id} created for ${machine.id} - ${issue}`, 'warning');
  };

  const simulateSensorUpdate = () => {
    setMachines(prev => prev.map(m => {
      const tempChange = (Math.random() - 0.5) * 3;
      const pressureChange = (Math.random() - 0.5) * 2;
      const vibrationChange = (Math.random() - 0.5) * 0.5;

      const newTemp = Math.max(55, Math.min(95, m.temperature + tempChange));
      const newPressure = Math.max(75, Math.min(110, m.pressure + pressureChange));
      const newVibration = Math.max(1.5, Math.min(7, m.vibration + vibrationChange));

      const updated = {
        ...m,
        temperature: newTemp,
        pressure: newPressure,
        vibration: newVibration,
        history: {
          temperature: [...m.history.temperature, newTemp].slice(-20),
          pressure: [...m.history.pressure, newPressure].slice(-20),
          vibration: [...m.history.vibration, newVibration].slice(-20),
          timestamps: [...m.history.timestamps, new Date().toLocaleTimeString()].slice(-20)
        }
      };

      const anomalyResult = detectAnomaly(updated);
      updated.status = anomalyResult.severity;
      updated.healthScore = Math.round((1 - anomalyResult.score) * 100);

      return updated;
    }));
  };

  useEffect(() => {
    const interval = setInterval(simulateSensorUpdate, 5000);
    return () => clearInterval(interval);
  }, []);

  const addMachine = (machineData) => {
    const newMachine = {
      ...machineData,
      logs: [{ timestamp: new Date().toLocaleTimeString(), message: 'Machine registered in system' }],
      history: {
        temperature: [parseFloat(machineData.temperature)],
        pressure: [parseFloat(machineData.pressure)],
        vibration: [parseFloat(machineData.vibration)],
        timestamps: [new Date().toLocaleTimeString()]
      },
      addedAt: new Date().toISOString()
    };

    const anomalyResult = detectAnomaly(newMachine);
    newMachine.status = anomalyResult.severity;
    newMachine.healthScore = Math.round((1 - anomalyResult.score) * 100);

    setMachines(prev => [...prev, newMachine]);
    addSystemEvent('machine', `New machine ${newMachine.id} added to system`, 'info');
  };

  const updateMachineSensors = (machineId, sensorData) => {
    setMachines(prev => prev.map(m => {
      if (m.id === machineId) {
        const updated = {
          ...m,
          temperature: sensorData.temperature,
          pressure: sensorData.pressure,
          vibration: sensorData.vibration,
          history: {
            temperature: [...m.history.temperature, parseFloat(sensorData.temperature)].slice(-20),
            pressure: [...m.history.pressure, parseFloat(sensorData.pressure)].slice(-20),
            vibration: [...m.history.vibration, parseFloat(sensorData.vibration)].slice(-20),
            timestamps: [...m.history.timestamps, new Date().toLocaleTimeString()].slice(-20)
          }
        };
        
        const anomalyResult = detectAnomaly(updated);
        updated.status = anomalyResult.severity;
        updated.healthScore = Math.round((1 - anomalyResult.score) * 100);
        addMachineLog(machineId, 'Sensor data manually updated');
        
        return updated;
      }
      return m;
    }));
  };

  const updateRequestStatus = (requestId, status, notes, partsReplaced) => {
    setRequests(prev => prev.map(r => {
      if (r.id === requestId) {
        const updated = { ...r, status, notes, partsReplaced, updatedAt: new Date().toISOString() };
        addMachineLog(r.machine, `Maintenance ${requestId}: ${status}`);
        addSystemEvent('maintenance', `Request ${requestId} updated: ${status}`, 'info');
        return updated;
      }
      return r;
    }));
  };

  const addSupportTicket = (ticketData) => {
    const technicians = users.filter(u => u.role === 'Maintenance');
    const assignedTo = technicians[Math.floor(Math.random() * technicians.length)]?.name || 'Unassigned';
    
    const ticket = {
      ...ticketData,
      id: `TKT-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'Open'
    };
    setSupportTickets(prev => [ticket, ...prev]);
    addSystemEvent('support', `Support ticket ${ticket.id} created for ${ticket.machine}`, 'info');
    
    const request = {
      id: `REQ-${Date.now()}`,
      machine: ticket.machine,
      issue: ticket.issue,
      priority: ticket.priority,
      status: 'Pending',
      assignedTo,
      createdAt: new Date().toISOString(),
      reportedBy: ticket.reportedBy || ticket.user,
      sensorValues: {}
    };
    setRequests(prev => [request, ...prev]);
    addSystemEvent('maintenance', `Request ${request.id} created from user report`, 'warning');
  };

  const addUser = (userData) => {
    const newUser = { ...userData, id: Date.now(), status: 'Active' };
    setUsers(prev => [...prev, newUser]);
  };

  const removeMachine = (machineId) => {
    setMachines(prev => prev.filter(m => m.id !== machineId));
    addSystemEvent('machine', `Machine ${machineId} removed from system`, 'info');
  };

  return (
    <MachineContext.Provider value={{
      machines,
      anomalies,
      requests,
      supportTickets,
      systemEvents,
      users,
      addMachine,
      removeMachine,
      updateMachineSensors,
      updateRequestStatus,
      addSupportTicket,
      addUser
    }}>
      {children}
    </MachineContext.Provider>
  );
};
