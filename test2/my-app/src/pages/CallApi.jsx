import { useState } from 'react'

function CallApi() {
  const [formData, setFormData] = useState({
    title: '',
    userId: '1',
    body: '',
  })
  const [createdPost, setCreatedPost] = useState(null)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setFormData((currentData) => ({ ...currentData, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setIsSubmitting(true)
    setError('')
    setCreatedPost(null)

    try {
      const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=UTF-8',
        },
        body: JSON.stringify({
          title: formData.title,
          body: formData.body,
          userId: Number(formData.userId),
        }),
      })

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`)
      }

      const result = await response.json()
      setCreatedPost(result)
    } catch (requestError) {
      setError(requestError.message || 'Unable to create the post.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="create-post-page">
      <h1>Create a post</h1>
      <form className="create-post-form" onSubmit={handleSubmit}>
        <label>
          Title
          <input
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          User ID
          <input
            name="userId"
            type="number"
            min="1"
            value={formData.userId}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Body
          <textarea
            name="body"
            value={formData.body}
            onChange={handleChange}
            required
          />
        </label>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating...' : 'Create post'}
        </button>
      </form>

      <div className="create-post-result" aria-live="polite">
        {error && <p role="alert">Error: {error}</p>}
        {createdPost && (
          <section>
            <h2>Post created</h2>
            <pre>{JSON.stringify(createdPost, null, 2)}</pre>
          </section>
        )}
      </div>
    </main>
  )
}

export default CallApi