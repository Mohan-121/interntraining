import { useState } from 'react';

function CallApi() {
    const [data, setData] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function fetchData() {
        setLoading(true);
        setError('');

        try {
            const response = await fetch(
                'https://jsonplaceholder.typicode.com/posts/1'
            );
            if (!response.ok) {
                throw new Error(`Request failed with status ${response.status}`);
            }

            const result = await response.json();
            setData(result);
        } catch (error) {
            console.error('Error fetching data:', error);
            setError('Could not fetch data. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <>
            <h2>API Data</h2>
            <button type="button" onClick={fetchData} disabled={loading}>
                {loading ? 'Loading...' : 'Submit'}
            </button>
            {error && <p role="alert">{error}</p>}

            {data && (
                <div>
                    <p>ID: {data.id}</p>
                    <p>Title: {data.title}</p>
                    <p>Body: {data.body}</p>
                </div>
            )}
        </>
    );
}

export default CallApi;