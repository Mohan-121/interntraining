import { useEffect, useState } from 'react'

const TASKS_URL = 'https://jsonplaceholder.typicode.com/todos'

function Tasks() {
  const [tasks, setTasks] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function fetchTasks() {
      try {
        const response = await fetch(TASKS_URL, { signal: controller.signal })
        if (!response.ok) {
          throw new Error(`Unable to load tasks (HTTP ${response.status}).`)
        }

        const data = await response.json()
        setTasks(data)
      } catch (fetchError) {
        if (fetchError.name !== 'AbortError') {
          setError(fetchError.message || 'Unable to load tasks. Please try again.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    fetchTasks()
    return () => controller.abort()
  }, [])

  return (
    <section className="page-content tasks-page">
      <p className="page-eyebrow">YOUR WORK</p>
      <h1>Tasks</h1>
      <p className="page-description">A list of tasks and their current status.</p>

      <div className="tasks-table-card">
        {isLoading ? (
          <p className="table-message" role="status">Loading tasks…</p>
        ) : error ? (
          <p className="table-message error-message" role="alert">{error}</p>
        ) : (
          <div className="table-scroll">
            <table className="tasks-table">
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Task Title</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task.id}>
                    <td className="task-id">{task.id}</td>
                    <td>{task.title}</td>
                    <td>
                      <span className={`status-badge ${task.completed ? 'completed' : 'pending'}`}>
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
