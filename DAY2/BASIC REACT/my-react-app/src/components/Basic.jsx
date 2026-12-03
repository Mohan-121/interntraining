import { useEffect, useState } from "react";

function Basic() {
    const[data, setData] = useState(null);
    useEffect(()=> {
        async function getApp() {
                try{
                    const response = await fetch("http://jsonplaceholder.typicode.com/posts");
                    const posts = await response.json();
                    setData(posts[10]);
                }
                catch(error){
                    console.error("Error fetching data:", error);
                }
        }
        getApp();
    }, [])
    return (
        <>
            <h1> HI </h1>
            {data && (
                <div>
                    <p>{data.title}</p>
                    <p>{data.id}</p>
                </div>
            )}

        </>
    )
    }
    export default Basic;
