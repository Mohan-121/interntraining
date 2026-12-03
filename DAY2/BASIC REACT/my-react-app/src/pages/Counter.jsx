import { useEffect, useState } from "react";

function Counter() {
useEffect( () => {
    console.log("Hi from useEffect");
    const timer = setInterval(() => {
        console.log("Hi from setInterval")},1000)
        return() => {
            clearInterval(timer);
            console.log("TIMER STOPPED");
        }
},[])
return (
    <>
    <h1> Timer console </h1>
    <h2> CHECK THE CONSOLE </h2>
    </>
)
}

export default Counter;