// Popup.jsx
import React from "react";
import TodoForm from "./TodoForm";

function Popup({ saveTodo, closePopup, formData, handleInputChange }) {
  return (
    <div>
      <TodoForm
        saveTodo={saveTodo}
        closePopup={closePopup}
        formData={formData}
        handleInputChange={handleInputChange}
      />
    </div>
  );
}

export default Popup;
