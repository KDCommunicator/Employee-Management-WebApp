import { Navigate, Route, Routes } from 'react-router-dom';
import MyTasks from '../components/tasks/MyTasks';
import ProjectDetail from '../components/tasks/ProjectDetail';
import ProjectForm from '../components/tasks/ProjectForm';
import ProjectManagement from '../components/tasks/ProjectManagement';
import TaskBoard from '../components/tasks/TaskBoard';
import TaskDetail from '../components/tasks/TaskDetail';
import TaskForm from '../components/tasks/TaskForm';
import { useAuth } from '../contexts/AuthContext';

const TasksPage = () => {
    const { user } = useAuth();
    const isAdmin = user?.role === 'ADMIN';

    return (
        <Routes>
            <Route index element={isAdmin ? <TaskBoard /> : <Navigate to="my-tasks" replace />} />
            <Route path="my-tasks" element={<MyTasks />} />
            <Route path="projects" element={<ProjectManagement />} />
            <Route path="projects/new" element={<ProjectForm />} />
            <Route path="projects/edit/:id" element={<ProjectForm />} />
            <Route path="projects/:id" element={<ProjectDetail />} />
            <Route path="new" element={<TaskForm />} />
            <Route path=":id" element={<TaskDetail />} />
            <Route path=":id/edit" element={<TaskForm />} />
            <Route path="*" element={<Navigate to="" />} />
        </Routes>
    );
};

export default TasksPage;