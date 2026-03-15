import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';
import Dashboard from './pages/Dashboard';
import Members from './pages/Members';
import MemberDetail from './pages/MemberDetail';
import Contracts from './pages/Contracts';
import ContractDetail from './pages/ContractDetail';
import Schedule from './pages/Schedule';
import Exercises from './pages/Exercises';
import EditExercise from './pages/EditExercise';
import CreateExercise from './pages/CreateExercise';
import ManageCategoriesAndMuscleGroups from './pages/ManageCategoriesAndMuscleGroups';
import Packages from './pages/Packages';
import TrainingProgramTemplates from './pages/TrainingProgramTemplates';
import TrainingProgramTemplateDetail from './pages/TrainingProgramTemplateDetail';
import CreateTrainingProgramTemplate from './pages/CreateTrainingProgramTemplate';
import CreateTrainingProgram from './pages/CreateTrainingProgram';
import TrainingProgramDetail from './pages/TrainingProgramDetail';
import WorkoutPlan from './pages/WorkoutPlan';
import CheckIn from './pages/CheckIn';
import MealPlans from './pages/MealPlans';
import MealPlanDetail from './pages/MealPlanDetail';
import AddMealItems from './pages/AddMealItems';
import Revenue from './pages/Revenue';
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public routes - redirect to dashboard if already authenticated */}
        <Route
          path="/"
          element={
            <PublicRoute>
              <Navigate to="/login" replace />
            </PublicRoute>
          }
        />
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        
        {/* Protected routes - require authentication */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="members" element={<Members />} />
          <Route path="members/:id" element={<MemberDetail />} />
          <Route path="contracts" element={<Contracts />} />
          <Route path="contracts/:id" element={<ContractDetail />} />
          <Route path="schedule" element={<Schedule />} />
          <Route path="exercises" element={<Exercises />} />
          <Route path="exercises/new" element={<CreateExercise />} />
          <Route path="exercises/:id/edit" element={<EditExercise />} />
          <Route path="exercises/manage" element={<ManageCategoriesAndMuscleGroups />} />
          <Route path="packages" element={<Packages />} />
          <Route path="training-templates" element={<TrainingProgramTemplates />} />
          <Route path="training-templates/:id" element={<TrainingProgramTemplateDetail />} />
          <Route path="training-templates/:id/create-sections" element={<CreateTrainingProgramTemplate />} />
          <Route path="workout-plan" element={<WorkoutPlan />} />
          <Route path="workout-plan/:id" element={<TrainingProgramDetail />} />
          <Route path="workout-plan/:id/create-sections" element={<CreateTrainingProgram />} />
          <Route path="checkin" element={<CheckIn />} />
          <Route path="meal-plans" element={<MealPlans />} />
          <Route path="meal-plans/:id" element={<MealPlanDetail />} />
          <Route path="meal-plans/:id/add-items" element={<AddMealItems />} />
          <Route path="revenue" element={<Revenue />} />
        </Route>
        
        {/* Catch all - redirect to login */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
