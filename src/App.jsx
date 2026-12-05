import { Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ProjectsProvider } from './context/ProjectsProvider'
import { ProfileProvider } from './context/ProfileProvider'
import ErrorBoundary from './components/common/ErrorBoundary'
import Layout from './components/layout/Layout'
import { lazyWithRetry } from './utils/lazyWithRetry'

const Home = lazyWithRetry(() => import('./pages/Home/Home'))
const Projects = lazyWithRetry(() => import('./pages/Projects/Projects'))
const Contact = lazyWithRetry(() => import('./pages/Contact/Contact'))
const Admin = lazyWithRetry(() => import('./pages/Admin/Admin'))
const ProjectDetail = lazyWithRetry(() => import('./pages/ProjectDetail/ProjectDetail'))
const NotFound = lazyWithRetry(() => import('./pages/NotFound'))

function RouteFallback() {
  return (
    <div className="container page-section route-fallback" role="status">
      Loading…
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ProjectsProvider>
        <ProfileProvider>
          <Layout>
            <ErrorBoundary>
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/projects" element={<Projects />} />
                  <Route path="/projects/:slug" element={<ProjectDetail />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/login" element={<Admin />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </Layout>
        </ProfileProvider>
      </ProjectsProvider>
    </BrowserRouter>
  )
}
