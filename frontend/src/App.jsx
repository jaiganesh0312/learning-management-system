import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuth, ProtectedRoute } from '@/context/AuthContext';
import { Providers } from '@/Providers';
import MainLayout from '@/layouts/MainLayout';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { ErrorBoundary } from '@/components/common';

// Auth pages
import Login from '@/pages/auth/Login';

// Each page is its own chunk, loaded when first visited
const Register = lazy(() => import('@/pages/auth/Register'));
const VerifyOTP = lazy(() => import('@/pages/auth/VerifyOTP'));
const RoleSelection = lazy(() => import('@/pages/auth/RoleSelection'));
const LearnerDashboard = lazy(() => import('@/pages/dashboards/LearnerDashboard'));
const SuperAdminDashboard = lazy(() => import('@/pages/dashboards/SuperAdminDashboard'));
const ContentCreatorDashboard = lazy(() => import('@/pages/dashboards/ContentCreatorDashboard'));
const ComplianceOfficerDashboard = lazy(() => import('@/pages/dashboards/ComplianceDashboard'));
const DepartmentManagerDashboard = lazy(() => import('@/pages/dashboards/DepartmentManagerDashboard'));
const AuditorDashboard = lazy(() => import('@/pages/dashboards/AuditorDashboard'));
const MyCourses = lazy(() => import('@/pages/learner/MyCourses'));
const MyCertificates = lazy(() => import('@/pages/learner/MyCertificates'));
const CertificateView = lazy(() => import('@/pages/learner/CertificateView'));
const CoursePlayer = lazy(() => import('@/pages/learner/CoursePlayer'));
const CourseList = lazy(() => import('@/pages/courses/CourseList'));
const CourseDetail = lazy(() => import('@/pages/courses/CourseDetail'));
const TakeQuiz = lazy(() => import('@/pages/learner/TakeQuiz'));
const SubmitAssignment = lazy(() => import('@/pages/learner/SubmitAssignment'));
const UserManagement = lazy(() => import('@/pages/admin/UserManagement'));
const DepartmentManagement = lazy(() => import('@/pages/admin/DepartmentManagement'));
const RoleManagementPage = lazy(() => import('@/pages/RoleManagementPage'));
const AdminAuditLogs = lazy(() => import('@/pages/admin/AdminAuditLogs'));
const SystemSettings = lazy(() => import('@/pages/admin/SystemSettings'));
const CreatorCourseList = lazy(() => import('@/pages/creator/CreatorCourseList'));
const CreateCourse = lazy(() => import('@/pages/creator/CreateCourse'));
const EditCourse = lazy(() => import('@/pages/creator/EditCourse'));
const CourseDetailView = lazy(() => import('@/pages/creator/CourseDetailView'));
const ManageCourseMaterials = lazy(() => import('@/pages/creator/ManageCourseMaterials'));
const ManageCourseQuizzes = lazy(() => import('@/pages/creator/ManageCourseQuizzes'));
const ManageCourseAssignments = lazy(() => import('@/pages/creator/ManageCourseAssignments'));
const CreateCourseMaterial = lazy(() => import('@/pages/creator/CreateCourseMaterial'));
const CreateCourseQuiz = lazy(() => import('@/pages/creator/CreateCourseQuiz'));
const EditCourseQuiz = lazy(() => import('@/pages/creator/EditCourseQuiz'));
const CreateQuizQuestion = lazy(() => import('@/pages/creator/CreateQuizQuestion'));
const ViewQuizQuestions = lazy(() => import('@/pages/creator/ViewQuizQuestions'));
const CreateCourseAssignment = lazy(() => import('@/pages/creator/CreateCourseAssignment'));
const EditCourseAssignment = lazy(() => import('@/pages/creator/EditCourseAssignment'));
const CreatorAnalytics = lazy(() => import('@/pages/creator/CreatorAnalytics'));
const LearningPathManager = lazy(() => import('@/pages/creator/LearningPathManager'));
const CreateLearningPath = lazy(() => import('@/pages/creator/CreateLearningPath'));
const EditLearningPath = lazy(() => import('@/pages/creator/EditLearningPath'));
const GradingDashboard = lazy(() => import('@/pages/creator/GradingDashboard'));
const ComplianceDashboard = lazy(() => import('@/pages/compliance/ComplianceDashboard'));
const ComplianceReports = lazy(() => import('@/pages/compliance/ComplianceReports'));
const LearningPathManager_Compliance = lazy(() => import('@/pages/compliance/LearningPathManager'));
const ComplianceTrackingView = lazy(() => import('@/pages/compliance/ComplianceTrackingView'));
const ReminderManager = lazy(() => import('@/pages/compliance/ReminderManager'));
const AuditLogViewer = lazy(() => import('@/pages/compliance/AuditLogViewer'));
const UserAccessManager = lazy(() => import('@/pages/compliance/UserAccessManager'));
const TeamManagement = lazy(() => import('@/pages/manager/TeamManagement'));
const LearningPaths = lazy(() => import('@/pages/manager/LearningPaths'));
const ManagerReports = lazy(() => import('@/pages/manager/ManagerReports'));
const AuditorLogs = lazy(() => import('@/pages/auditor/AuditorLogs'));
const AuditorComplianceView = lazy(() => import('@/pages/auditor/AuditorComplianceView'));
const SystemSettingsView = lazy(() => import('@/pages/auditor/SystemSettingsView'));
const ProfilePage = lazy(() => import('@/pages/common/ProfilePage'));
const SettingsPage = lazy(() => import('@/pages/common/SettingsPage'));
const EnquiryPage = lazy(() => import('@/pages/common/EnquiryPage'));
const ChangePassword = lazy(() => import('@/pages/common/ChangePassword'));
const NotFound = lazy(() => import('@/pages/common/NotFound'));

function App() {
  return (
    <Providers>
      <ErrorBoundary>
        <Routes>
          <Route element={<MainLayout><Suspense fallback={<LoadingSpinner />}><Outlet /></Suspense></MainLayout>} >
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/verify-otp" element={<VerifyOTP />} />
            <Route path="/select-role" element={<RoleSelection />} />

            {/* Protected Routes */}
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <Routes>
                    {/* Dashboard Routes - Role-based */}
                    <Route path="/dashboard" element={<DashboardRouter />} />

                    {/* Learner Routes */}
                    <Route path="/my-courses" element={<MyCourses />} />
                    <Route path="/courses" element={<CourseList />} />
                    <Route path="/courses/:id" element={<CourseDetail />} />
                    <Route path="/course-player/:courseId" element={<CoursePlayer />} />
                    <Route path="/certificates" element={<MyCertificates />} />
                    <Route path="/certificates/:id" element={<CertificateView />} />

                    {/* Learner Assessment Routes */}
                    <Route path="/learner/quiz/:quizId" element={<TakeQuiz />} />
                    <Route path="/learner/assignment/:assignmentId" element={<SubmitAssignment />} />

                    {/* Admin Routes */}
                    <Route
                      path="/admin/*"
                      element={
                        <ProtectedRoute requiredRoles={['super_admin']}>
                          <Routes>
                            <Route path="users" element={<UserManagement />} />
                            <Route path="departments" element={<DepartmentManagement />} />
                            <Route path="roles" element={<RoleManagementPage />} />
                            <Route path="audit-logs" element={<AdminAuditLogs />} />
                            <Route path="settings" element={<SystemSettings />} />
                          </Routes>
                        </ProtectedRoute>
                      }
                    />

                    {/* Content Creator Routes */}
                    <Route
                      path="/creator/*"
                      element={
                        <ProtectedRoute requiredRoles={['content_creator']}>
                          <Routes>
                            <Route path="courses" element={<CreatorCourseList />} />
                            <Route path="courses/create" element={<CreateCourse />} />
                            <Route path="courses/:id/view" element={<CourseDetailView />} />
                            <Route path="courses/:id/edit" element={<EditCourse />} />
                            <Route path="courses/:id/materials" element={<ManageCourseMaterials />} />
                            <Route path="courses/:id/materials/create" element={<CreateCourseMaterial />} />
                            <Route path="courses/:id/quizzes" element={<ManageCourseQuizzes />} />
                            <Route path="courses/:id/quizzes/create" element={<CreateCourseQuiz />} />
                            <Route path="courses/:id/quizzes/:quizId/edit" element={<EditCourseQuiz />} />
                            <Route path="courses/:id/quizzes/:quizId/questions" element={<ViewQuizQuestions />} />
                            <Route path="courses/:id/quizzes/:quizId/questions/create" element={<CreateQuizQuestion />} />
                            <Route path="courses/:id/assignments" element={<ManageCourseAssignments />} />
                            <Route path="courses/:id/assignments/create" element={<CreateCourseAssignment />} />
                            <Route path="courses/:id/assignments/:assignmentId/edit" element={<EditCourseAssignment />} />
                            <Route path="learning-paths" element={<LearningPathManager />} />
                            <Route path="learning-paths/create" element={<CreateLearningPath />} />
                            <Route path="learning-paths/:id/edit" element={<EditLearningPath />} />
                            <Route path="grading" element={<GradingDashboard />} />
                            <Route path="analytics" element={<CreatorAnalytics />} />
                          </Routes>
                        </ProtectedRoute>
                      }
                    />

                    {/* Compliance Officer Routes */}
                    <Route
                      path="/compliance/*"
                      element={
                        <ProtectedRoute requiredRoles={['compliance_officer']}>
                          <Routes>
                            <Route index element={<ComplianceDashboard />} />
                            <Route path="reports" element={<ComplianceReports />} />
                            <Route path="learning-paths" element={<LearningPathManager_Compliance />} />
                            <Route path="tracking" element={<ComplianceTrackingView />} />
                            <Route path="reminders" element={<ReminderManager />} />
                            <Route path="audit-logs" element={<AuditLogViewer />} />
                            <Route path="users" element={<UserAccessManager />} />
                          </Routes>
                        </ProtectedRoute>
                      }
                    />

                    {/* Department Manager Routes */}
                    <Route
                      path="/manager/*"
                      element={
                        <ProtectedRoute requiredRoles={['department_manager']}>
                          <Routes>
                            <Route path="team" element={<TeamManagement />} />
                            <Route path="learning-paths" element={<LearningPaths />} />
                            <Route path="reports" element={<ManagerReports />} />
                          </Routes>
                        </ProtectedRoute>
                      }
                    />

                    {/* Auditor Routes */}
                    <Route
                      path="/auditor/*"
                      element={
                        <ProtectedRoute requiredRoles={['auditor']}>
                          <Routes>
                            <Route path="logs" element={<AuditorLogs />} />
                            <Route path="compliance" element={<AuditorComplianceView />} />
                            <Route path="system-settings" element={<SystemSettingsView />} />
                          </Routes>
                        </ProtectedRoute>
                      }
                    />

                    {/* Common Routes */}
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/change-password" element={<ChangePassword />} />
                    <Route path="/settings" element={<SettingsPage />} />
                    <Route path="/enquiry" element={<EnquiryPage />} />
                    <Route path="/roles" element={<RoleManagementPage />} />

                    {/* Default redirect */}
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
      </ErrorBoundary>
    </Providers>
  );
}

// Dashboard Router - Routes to correct dashboard based on role
function DashboardRouter() {
  const { activeRole } = useAuth();

  if (!activeRole) {
    return <LoadingSpinner fullPage />;
  }

  switch (activeRole.name) {
    case 'learner':
      return <LearnerDashboard />;
    case 'super_admin':
      return <SuperAdminDashboard />;
    case 'content_creator':
      return <ContentCreatorDashboard />;
    case 'compliance_officer':
      return <ComplianceOfficerDashboard />;
    case 'department_manager':
      return <DepartmentManagerDashboard />;
    case 'auditor':
      return <AuditorDashboard />;
    default:
      return <LearnerDashboard />;
  }
}

export default App;

