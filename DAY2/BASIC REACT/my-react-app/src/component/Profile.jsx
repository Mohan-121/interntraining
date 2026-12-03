import {useContext} from 'react';
import UserContext from '../UserContext';

function Profile() {
    const { username, age } = useContext(UserContext);
    return (
        <div>
            <h2>Welcome, {username}!</h2>
            <p>Age: {age}</p>
        </div>
    );
}

export default Profile;