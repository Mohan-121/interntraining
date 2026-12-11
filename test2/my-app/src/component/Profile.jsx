import { useContext } from "react";
import userContext from "../userContext";

function Profile(){
    const { username, age } = useContext(userContext);
    return(
        <h2>hello {username}, you are {age} years old</h2>
    )
}
export default Profile;