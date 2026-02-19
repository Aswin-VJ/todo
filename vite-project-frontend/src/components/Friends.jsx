import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Friends.css'; // Assuming you might want some styles

export default function Friends() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('authToken');
            const response = await axios.get('http://localhost:5000/api/users', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(response.data);
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    const sendFriendRequest = async (friendId) => {
        try {
            const token = localStorage.getItem('authToken');
            await axios.post('http://localhost:5000/api/friends/request',
                { friendId },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            alert('Friend request sent!');
            // Refresh list to remove the user we just requested
            fetchUsers();
        } catch (error) {
            console.error('Error sending friend request:', error);
            alert('Failed to send request');
        }
    };

    return (
        <div className="friends-container">
            <h3>Friends Suggestion</h3>
            {loading ? <p>Loading...</p> : (
                <table className="friends-table">
                    <thead>
                        <tr>
                            <th>Username</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user.user_id}>
                                <td>{user.username}</td>
                                <td>
                                    {user.friend_status === 'accepted' ? (
                                        <span className="status-friend">Friend</span>
                                    ) : user.friend_status === 'pending' ? (
                                        <span className="status-pending">Request Sent</span>
                                    ) : (
                                        <button onClick={() => sendFriendRequest(user.user_id)}>
                                            Add Friend
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}
