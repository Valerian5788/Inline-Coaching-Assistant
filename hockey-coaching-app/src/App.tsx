import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Teams from './pages/Teams';
import Games from './pages/Games';
import LiveTracking from './pages/LiveTracking';
import Seasons from './pages/Seasons';
import DataAnalysis from './pages/DataAnalysis';
// Training features - hidden for MVP, uncomment to re-enable
// import Training from './pages/Training';
// import DrillDesigner from './pages/Training/DrillDesigner';
// import DrillDesignerKonva from './pages/Training/DrillDesignerKonva';
// import PracticePlanner from './pages/Training/PracticePlanner';
import ShotTracking from './pages/LiveTracking/ShotTracking';
// import DrawPlay from './pages/LiveTracking/DrawPlay'; // Tactical drawings hidden for MVP
import QuickStats from './pages/LiveTracking/QuickStats';
import { ToastProvider } from './contexts/ToastContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Login } from './components/Login';
import { FEATURE_FLAGS } from './config/featureFlags';

const AuthenticatedApp = () => {
  return (
    <Router>
      <Routes>
        {/* Main pages with layout */}
        <Route path="/" element={<Layout><Home /></Layout>} />
        <Route path="/teams" element={<Layout><Teams /></Layout>} />
        <Route path="/games" element={<Layout><Games /></Layout>} />
        <Route path="/live" element={<Layout><LiveTracking /></Layout>} />
        <Route path="/seasons" element={<Layout><Seasons /></Layout>} />
        <Route path="/analysis" element={<Layout><DataAnalysis /></Layout>} />

        {/* Training features - hidden for MVP, set ENABLE_TRAINING to true in featureFlags.ts to re-enable */}
        {/* <Route path="/training" element={<Layout><Training /></Layout>} /> */}

        {/* Live tracking subpages */}
        <Route path="/live/tracking" element={<ShotTracking />} />
        {/* Tactical drawings hidden for MVP - set ENABLE_TACTICAL_DRAWINGS to true in featureFlags.ts to re-enable */}
        {/* <Route path="/live/draw" element={<DrawPlay />} /> */}
        <Route path="/live/stats" element={<QuickStats />} />

        {/* Training subpages - hidden for MVP, uncomment to re-enable */}
        {/* <Route path="/training/drill-designer" element={<DrillDesigner />} /> */}
        {/* <Route path="/training/drill-designer/:id" element={<DrillDesigner />} /> */}
        {/* <Route path="/training/drill-designer-konva" element={<DrillDesignerKonva />} /> */}
        {/* <Route path="/training/drill-designer-konva/:id" element={<DrillDesignerKonva />} /> */}
        {/* <Route path="/training/practice-planner" element={<PracticePlanner />} /> */}
        {/* <Route path="/training/practice-planner/:id" element={<PracticePlanner />} /> */}
      </Routes>
    </Router>
  );
};

const AppContent = () => {
  const { currentUser } = useAuth();
  
  return currentUser ? <AuthenticatedApp /> : <Login />;
};

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
