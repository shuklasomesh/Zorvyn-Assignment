import { ShieldCheck, Code2, Database, Lock, BarChart2, Users, Zap, Globe } from 'lucide-react'

const features = [
  { icon: Lock, label: 'JWT Authentication', desc: 'Stateless token-based auth with Spring Security' },
  { icon: ShieldCheck, label: 'Role-Based Access', desc: 'ADMIN / ANALYST / VIEWER with @PreAuthorize enforcement' },
  { icon: Database, label: 'Financial Records', desc: 'Full CRUD with BigDecimal precision and soft delete' },
  { icon: BarChart2, label: 'Dashboard Analytics', desc: 'Real-time summaries, trends, and category breakdowns' },
  { icon: Users, label: 'User Management', desc: 'Admin-controlled role and status management' },
  { icon: Code2, label: 'Audit Trail', desc: 'Every mutation logged with before/after state' },
  { icon: Zap, label: 'Spring Boot 3.x', desc: 'Java 17 backend with JPA, Validation, and OpenAPI docs' },
  { icon: Globe, label: 'React + Tailwind', desc: 'Zorvyn dark-mode aesthetic with glassmorphism UI' },
]

export default function About() {
  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">About This Project</h1>
          <p className="text-zorvyn-muted text-sm mt-1">Finance Data Processing & Access Control System</p>
        </div>
      </div>

      {/* Hero card */}
      <div className="glass-card p-8 relative overflow-hidden border-zorvyn-blue/20">
        <div className="absolute top-0 right-0 w-64 h-64 bg-zorvyn-blue/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl pointer-events-none" />
        <div className="relative">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-zorvyn-blue/10 border border-zorvyn-blue/20 mb-5">
            <ShieldCheck className="w-7 h-7 text-zorvyn-blue" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">
            Zorvyn Finance Platform
          </h2>
          <p className="text-zorvyn-muted text-sm leading-relaxed max-w-2xl">
            A full-stack finance data processing and access control backend built as a backend engineering
            assessment for Zorvyn. The system implements role-based access control, financial record management,
            real-time dashboard analytics, and an immutable audit trail — all designed around Zorvyn's
            secure, compliant, and intelligent financial systems philosophy.
          </p>

          <div className="mt-6 pt-5 border-t border-zorvyn-border/60">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-zorvyn-blue/10 border border-zorvyn-blue/20 flex items-center justify-center">
                  <Code2 className="w-6 h-6 text-zorvyn-blue" />
                </div>
                <div>
                  <div className="text-white font-semibold text-base">Somesh Shukla</div>
                  <div className="text-zorvyn-blue text-sm font-medium">Backend Engineer</div>
                </div>
              </div>
              <div className="sm:ml-4 pl-0 sm:pl-6 sm:border-l border-zorvyn-border/60">
                <div className="text-xs text-zorvyn-muted uppercase tracking-wider mb-1">Assignment For</div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-zorvyn-blue/10 border border-zorvyn-blue/20 flex items-center justify-center">
                    <ShieldCheck className="w-3.5 h-3.5 text-zorvyn-blue" />
                  </div>
                  <span className="text-white font-semibold">Zorvyn</span>
                  <span className="text-zorvyn-muted text-sm">— Backend Engineer Assignment</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tech stack */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Backend', value: 'Java 17 + Spring Boot 3.x', color: 'text-zorvyn-blue' },
          { label: 'Security', value: 'Spring Security + JWT', color: 'text-zorvyn-purple' },
          { label: 'Database', value: 'PostgreSQL + H2', color: 'text-zorvyn-green' },
          { label: 'Frontend', value: 'React 18 + Tailwind CSS', color: 'text-zorvyn-amber' },
        ].map((t) => (
          <div key={t.label} className="glass-card p-4">
            <div className="text-xs text-zorvyn-muted uppercase tracking-wider mb-1">{t.label}</div>
            <div className={`text-sm font-semibold ${t.color}`}>{t.value}</div>
          </div>
        ))}
      </div>

      {/* Features grid */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-white mb-4">System Features</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {features.map((f) => (
            <div key={f.label} className="p-3 rounded-lg bg-zorvyn-surface border border-zorvyn-border/60 hover:border-zorvyn-blue/30 transition-colors">
              <div className="flex items-center gap-2 mb-2">
                <f.icon className="w-4 h-4 text-zorvyn-blue" />
                <span className="text-xs font-semibold text-white">{f.label}</span>
              </div>
              <p className="text-xs text-zorvyn-muted leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Default credentials */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Default Access Credentials</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { role: 'Admin', username: 'zorvyn123', password: 'zorvyn1234', badge: 'badge-admin', perms: 'Full system access' },
            { role: 'Analyst', username: 'analyst', password: 'password123', badge: 'badge-analyst', perms: 'View + Analytics' },
            { role: 'Viewer', username: 'viewer', password: 'password123', badge: 'badge-viewer', perms: 'Read-only access' },
          ].map((c) => (
            <div key={c.role} className="p-4 rounded-lg bg-zorvyn-surface border border-zorvyn-border/60">
              <span className={`${c.badge} mb-3 inline-block`}>{c.role}</span>
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zorvyn-muted">Username</span>
                  <span className="text-white font-mono font-medium">{c.username}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zorvyn-muted">Password</span>
                  <span className="text-white font-mono font-medium">{c.password}</span>
                </div>
                <div className="flex items-center justify-between text-xs mt-2 pt-2 border-t border-zorvyn-border/40">
                  <span className="text-zorvyn-muted">Access</span>
                  <span className="text-zorvyn-text text-xs">{c.perms}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* API docs link */}
      <div className="glass-card p-5 border-zorvyn-blue/20 bg-zorvyn-blue/5">
        <div className="flex items-center gap-3">
          <Globe className="w-5 h-5 text-zorvyn-blue flex-shrink-0" />
          <div>
            <div className="text-sm font-semibold text-white">Swagger API Documentation</div>
            <div className="text-xs text-zorvyn-muted mt-0.5">
              Once backend is running, visit{' '}
              <code className="text-zorvyn-blue font-mono bg-zorvyn-blue/10 px-1.5 py-0.5 rounded text-xs">
                http://localhost:8080/swagger-ui.html
              </code>
            </div>
          </div>
        </div>
      </div>

      <p className="text-center text-zorvyn-muted text-xs pb-4">
        Developed by{' '}
        <span className="text-zorvyn-blue font-semibold">Somesh Shukla</span>
        {' '}— Backend Engineer Assignment for{' '}
        <span className="text-white font-semibold">Zorvyn</span>
      </p>
    </div>
  )
}
