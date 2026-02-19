// TodoForm.jsx
import React from "react";

function TodoForm({ saveTodo, closePopup, formData, handleInputChange }) {
  return (
    <div id="popup">
      <div className="popup-content">
        <h2>Title</h2>
        <input
          type="text"
          name="title"
          placeholder="Enter title"
          value={formData.title}
          onChange={handleInputChange}
        />

        <h2>Description</h2>
        <input
          type="text"
          name="description"
          placeholder="Enter description"
          value={formData.description}
          onChange={handleInputChange}
        />

        <div className="popup-actions">
          <button id="savebtn" onClick={saveTodo}>
            SAVE
          </button>
          <button id="closebtn" onClick={closePopup}>
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
}

export default TodoForm;
