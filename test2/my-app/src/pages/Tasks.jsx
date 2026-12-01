import { useEffect, useState } from 'react'
import { Check, Circle, ListTodo, LoaderCircle, RefreshCw } from 'lucide-react'

function Tasks() {
  const [tasks, setTasks] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function fetchTasks() {
      setIsLoading(true)
      setError('')

      try {
        const response = await fetch('https://jsonplaceholder.typicode.com/todos', {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`The task list could not be loaded (HTTP ${response.status}).`)
        }

        const data = await response.json()
        if (!Array.isArray(data)) {
          throw new Error('The task service returned an unexpected response.')
        }

        setTasks(data)
      } catch (fetchError) {
        if (!controller.signal.aborted) {
          setError(fetchError instanceof Error ? fetchError.message : 'Something went wrong while loading tasks.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    fetchTasks()
    return () => controller.abort()
  }, [reloadCount])

  const completedCount = tasks.filter((task) => task.completed).length
  const pendingCount = tasks.length - completedCount

  return (
    <section className="tasks-page">
      <div className="page-heading-row">
        <div>
          <div className="welcome-eyebrow"><ListTodo size={15} /> YOUR WORKSPACE</div>
          <h1>Your tasks<span className="heading-period">.</span></h1>
          <p className="page-intro">A clear view of what’s done and what’s next.</p>
        </div>
        <button
          className="refresh-button"
          type="button"
          onClick={() => setReloadCount((count) => count + 1)}
          disabled={isLoading}
        >
          <RefreshCw size={16} className={isLoading ? 'refresh-spinning' : ''} />
          Refresh
        </button>
      </div>

      <div className="task-stats">
        <div className="task-stat">
          <span className="stat-icon total-icon"><ListTodo size={17} /></span>
          <span className="stat-copy"><strong>{isLoading ? '—' : tasks.length}</strong><span>Total tasks</span></span>
        </div>
        <div className="task-stat">
          <span className="stat-icon completed-icon"><Check size={17} /></span>
          <span className="stat-copy"><strong>{isLoading ? '—' : completedCount}</strong><span>Completed</span></span>
        </div>
        <div className="task-stat">
          <span className="stat-icon pending-icon"><Circle size={16} /></span>
          <span className="stat-copy"><strong>{isLoading ? '—' : pendingCount}</strong><span>Pending</span></span>
        </div>
      </div>

      <div className="task-table-card">
        <div className="table-card-heading">
          <div>
            <h2>All tasks</h2>
            <p>Your tasks, all in one place</p>
          </div>
          {!isLoading && !error && <span className="task-count">{tasks.length} tasks</span>}
        </div>

        {isLoading ? (
          <div className="state-message" role="status">
            <LoaderCircle className="loading-spinner" size={23} />
            <span>Loading your tasks…</span>
          </div>
        ) : error ? (
          <div className="state-message error-state" role="alert">
            <p>{error}</p>
            <button type="button" className="retry-button" onClick={() => setReloadCount((count) => count + 1)}>
              Try again <RefreshCw size={15} />
            </button>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="tasks-table">
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">TASK TITLE</th>
                  <th scope="col">STATUS</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task.id}>
                    <td className="task-id">#{String(task.id).padStart(3, '0')}</td>
                    <td className="task-title">{task.title}</td>
                    <td>
                      <span className={`status-badge ${task.completed ? 'status-completed' : 'status-pending'}`}>
                        {task.completed ? <Check size={13} /> : <Circle size={12} />}
                        {task.completed ? 'Completed' : 'Pending'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}

export default Tasks