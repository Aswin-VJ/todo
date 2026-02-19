import React from "react";
import axios from "axios";
import TodoList from "./TodoList";
import Popup from "./Popup";
import User from "./User";
import Friends from "./Friends";
import { useNavigate } from "react-router-dom";
import "./TodoMain.css"; // Un-comment this if you have custom styles for the component

/* ---------------- LOGOUT ---------------- */
const logout = async (navigate) => {
  try {
    // Notify the backend about the logout (if necessary)
    await axios.post(
      "http://localhost:5000/api/logout",
      {},
      { withCredentials: true } // Send cookies if using HTTP-only cookies
    );
  } catch (err) {
    console.error("Logout error", err);
  } finally {
    // Clear the auth token and any other session data from localStorage
    localStorage.removeItem("authToken");
    localStorage.removeItem("user"); // You can clear user data if stored

    // Navigate to the login page
    navigate("/login");
  }
};

const TodoMain = ({
  data,
  saveTodo,
  closePopup,
  handleInputChange,
  formData,
  setPopup,
  popup,
  deleteTodo,
  editTodo,
}) => {
  const navigate = useNavigate(); // React Router's hook for programmatic navigation
  const [friendRequests, setFriendRequests] = React.useState([]);
  const [friends, setFriends] = React.useState([]);
  const [viewingFriend, setViewingFriend] = React.useState(null); // null means viewing own todos
  const [friendTodos, setFriendTodos] = React.useState([]);

  React.useEffect(() => {
    fetchFriendRequests();
    fetchFriends();
  }, []);

  const fetchFriendRequests = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const res = await axios.get('http://localhost:5000/api/friends/requests', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFriendRequests(res.data);
    } catch (err) {
      console.error("Error fetching friend requests", err);
    }
  };

  const fetchFriends = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const res = await axios.get('http://localhost:5000/api/friends', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFriends(res.data);
    } catch (err) {
      console.error("Error fetching friends", err);
    }
  };

  const acceptFriendRequest = async (requestId) => {
    try {
      const token = localStorage.getItem('authToken');
      await axios.put(`http://localhost:5000/api/friends/accept/${requestId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Friend request accepted!");
      fetchFriendRequests();
      fetchFriends();
    } catch (err) {
      console.error("Error accepting friend request", err);
    }
  };

  const fetchFriendTodos = async (friend) => {
    try {
      const token = localStorage.getItem('authToken');
      const res = await axios.get(`http://localhost:5000/api/friends/${friend.user_id}/todos`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFriendTodos(res.data);
      setViewingFriend(friend);
    } catch (err) {
      console.error("Error fetching friend's todos", err);
    }
  };

  return (
    <div className="app-container">
      {/* ---------------- LEFT SIDEBAR ---------------- */}
      <aside className="sidebar left-sidebar">
        <div className="nav-section">
          <h2>Menu</h2>
          <button
            className={`nav-btn ${!viewingFriend ? "active" : ""}`}
            onClick={() => setViewingFriend(null)}
          >
            My Tasks
          </button>
        </div>

        {/* Friend Requests */}
        {friendRequests.length > 0 && (
          <div className="friend-requests">
            <h3>Friend Requests</h3>
            <ul>
              {friendRequests.map(req => (
                <li key={req.id}>
                  {req.username}
                  <button onClick={() => acceptFriendRequest(req.id)}>Accept</button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Friends List */}
        <div className="friends-list-section">
          <h3>My Friends</h3>
          {friends.length === 0 ? <p className="empty-msg">No friends yet.</p> : (
            <ul className="friends-list">
              {friends.map(friend => (
                <li
                  key={friend.user_id}
                  onClick={() => fetchFriendTodos(friend)}
                  className={viewingFriend?.user_id === friend.user_id ? "active-friend" : ""}
                >
                  {friend.username}
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      {/* ---------------- MAIN CONTENT ---------------- */}
      <main className="main-content">
        <header className="todo-header">
          <h1>{viewingFriend ? `${viewingFriend.username}'s Tasks` : "My Tasks"}</h1>
          <button className="logout-btn" onClick={() => logout(navigate)}>
            Logout
          </button>
        </header>

        {/* ADD TODO (Only for My Tasks) */}
        {!viewingFriend && (
          <div className="add-section">
            <button className="add-btn" onClick={() => setPopup(true)}>
              + Add Task
            </button>
          </div>
        )}

        {/* TODO LIST */}
        <div className="todo-list-wrapper">
          <TodoList
            todos={viewingFriend ? friendTodos : data}
            deleteTodo={viewingFriend ? () => { } : deleteTodo}
            editTodo={viewingFriend ? () => { } : editTodo}
            readOnly={!!viewingFriend}
          />
        </div>

        {/* User Global Feed (Optional - keeping at bottom of main) */}
        <User />
      </main>

      {/* ---------------- RIGHT SIDEBAR ---------------- */}
      <aside className="sidebar right-sidebar">
        <Friends />
      </aside>

      {/* ---------------- POPUP (OVERLAY) ---------------- */}
      {popup && (
        <Popup
          saveTodo={saveTodo}
          closePopup={closePopup}
          formData={formData}
          handleInputChange={handleInputChange}
        />
      )}
    </div>

  );
};

export default TodoMain;
