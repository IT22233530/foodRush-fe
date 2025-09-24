import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import authApi from "../../api/authApi.js";
import { showSuccess, showError } from "../../utils/alertService.js";
import { sanitizeInput } from "../../utils/sanitize.js";

const UserPage = () => {
  const { id } = useParams(); // Get user id from URL
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedUser, setEditedUser] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [password, setPassword] = useState("");

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const response = await authApi.get(`/auth/getuser/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        // sanitize all fields
        const cleanData = {};
        for (let key in response.data) {
          cleanData[key] = sanitizeInput(response.data[key]);
        }

        setUser(cleanData);
        setEditedUser(cleanData);
        setError(null);
      } catch (error) {
        console.error("Failed to fetch user:", error);
        setError("Failed to load user details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [id]);


  const handleEditToggle = () => {
    if (isEditing) {
      // Cancel editing, reset to original values
      setEditedUser(user);
    }
    setIsEditing(!isEditing);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditedUser({ ...editedUser, [name]: sanitizeInput(value) });
  };

  const handleSaveChanges = async () => {
    try {
      setIsSaving(true);
      const token = localStorage.getItem("token");
      await authApi.put(`/auth/update/${id}`, editedUser, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setUser(editedUser);
      showSuccess("User data updated successfully");
      setIsEditing(false);
      setError(null);
    } catch (error) {
      console.error("Failed to update user:", error);
      setError("Failed to update user. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      const token = localStorage.getItem("token");

      // Validate password with the server (create a /verify-password endpoint or use your login API for validation)
      const verifyResponse = await authApi.post(
        "/auth/verify-password",
        { password },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (verifyResponse.data.valid) {
        // If password matches, proceed to delete
        await authApi.delete(`/auth/delete/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        showSuccess("User deleted successfully!");
        navigate("/admin/users"); // Redirect after deletion
      } else {
        showError("Incorrect password. Please try again.");
      }
    } catch (err) {
      console.error(err);
      showError(err.response?.data?.message || "Failed to delete User.");
    } finally {
      setShowDeleteModal(false); // Close the modal
    }
  };

  // Format the role name for better display
  const formatRoleName = (role) => {
    if (!role) return "";
    return role
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (str) => str.toUpperCase())
      .replace("restaurant Owner", "Restaurant Owner")
      .replace("delivery Person", "Delivery Person");
  };

  // Get user initials for the avatar
  const getUserInitials = () => {
    if (!user) return "";
    const firstInitial = user.firstname ? user.firstname[0].toUpperCase() : "";
    const lastInitial = user.lastname ? user.lastname[0].toUpperCase() : "";
    return `${firstInitial}${lastInitial}`;
  };

  // Get color class based on the user role
  const getRoleColorClass = (role) => {
    switch (role) {
      case "customer":
        return "bg-blue-100 text-blue-800";
      case "restaurantOwner":
        return "bg-green-100 text-green-800";
      case "deliveryPerson":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 px-8 py-12">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <h3 className="text-red-500 text-lg font-medium mb-2">Error</h3>
          <p className="text-red-600">{error}</p>
          <button
            onClick={() => navigate(-1)}
            className="mt-4 px-4 py-2 bg-primary text-white rounded-md hover:bg-red-900 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 px-8 py-12">
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
          <h3 className="text-gray-700 text-lg font-medium mb-2">
            User Not Found
          </h3>
          <p className="text-gray-600">
            The requested user could not be found or you may not have permission
            to view this user.
          </p>
          <button
            onClick={() => navigate(-1)}
            className="mt-4 px-4 py-2 bg-primary text-white rounded-md hover:bg-red-900 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-8 py-6">
      {/* Back button */}
      <div className="mb-6 flex justify-between items-center">
        <h2 className="text-2xl font-bold text-secondary">User Profile</h2>

        <button
          onClick={() => navigate(-1)}
          className="mb-6 text-primary hover:text-secondary transition-all flex items-center"
        >
          <svg
            className="w-5 h-5 mr-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          Back to Users
        </button>
      </div>
      <hr className="mb-6 rounded-md" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Summary Card */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="bg-primary text-white p-6 flex flex-col items-center">
            <div className="w-24 h-24 rounded-full bg-white text-primary flex items-center justify-center text-3xl font-bold mb-4">
              {getUserInitials()}
            </div>
            <h3 className="text-xl font-semibold">
              {user.firstname} {user.lastname}
            </h3>
            <span
              className={`mt-2 px-3 py-1 rounded-full text-sm font-medium ${getRoleColorClass(
                user.role
              )}`}
            >
              {formatRoleName(user.role)}
            </span>
          </div>

          <div className="p-6">
            <div className="flex flex-col space-y-4">
              <div className="flex items-center">
                <svg
                  className="w-5 h-5 text-gray-500 mr-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  ></path>
                </svg>
                <span className="text-gray-700">{user.email}</span>
              </div>

              {user.mobileno && (
                <div className="flex items-center">
                  <svg
                    className="w-5 h-5 text-gray-500 mr-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                    ></path>
                  </svg>
                  <span className="text-gray-700">{user.mobileno}</span>
                </div>
              )}

              <div className="flex items-center">
                <svg
                  className="w-5 h-5 text-gray-500 mr-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  ></path>
                </svg>
                <span className="text-gray-700">
                  Joined{" "}
                  {new Date(user.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
              </div>

              <div className="flex items-center">
                <svg
                  className="w-5 h-5 text-gray-500 mr-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  ></path>
                </svg>
                <span className="text-gray-700">
                  {user.isVerified ? (
                    <span className="text-green-600">Verified Account</span>
                  ) : (
                    <span className="text-red-500">Unverified Account</span>
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* User Details Form/Card */}
        <div className="bg-white rounded-lg shadow-md p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold text-secondary mb-6 pb-2 border-b border-gray-200">
            {isEditing ? "Edit Profile Information" : "Profile Information"}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                First Name
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="firstname"
                  value={editedUser.firstname || ""}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              ) : (
                <p className="text-gray-800">
                  {user.firstname || "Not provided"}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Last Name
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="lastname"
                  value={editedUser.lastname || ""}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              ) : (
                <p className="text-gray-800">
                  {user.lastname || "Not provided"}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              {isEditing ? (
                <input
                  type="email"
                  name="email"
                  value={editedUser.email || ""}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              ) : (
                <p className="text-gray-800">{user.email || "Not provided"}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mobile Number
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="mobileno"
                  value={editedUser.mobileno || ""}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              ) : (
                <p className="text-gray-800">
                  {user.mobileno || "Not provided"}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                NIC
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="nic"
                  value={editedUser.nic || ""}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              ) : (
                <p className="text-gray-800">{user.nic || "Not provided"}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date of Birth
              </label>
              {isEditing ? (
                <input
                  type="date"
                  name="dateofbirth"
                  value={
                    editedUser.dateofbirth
                      ? new Date(editedUser.dateofbirth)
                          .toISOString()
                          .split("T")[0]
                      : ""
                  }
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              ) : (
                <p className="text-gray-800">
                  {user.dateofbirth
                    ? new Date(user.dateofbirth).toLocaleDateString()
                    : "Not provided"}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Role
              </label>
              {isEditing ? (
                <select
                  name="role"
                  value={editedUser.role || ""}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="customer">Customer</option>
                  <option value="restaurantOwner">Restaurant Owner</option>
                  <option value="deliveryPerson">Delivery Person</option>
                  <option value="admin">Admin</option>
                </select>
              ) : (
                <p className="text-gray-800">
                  {formatRoleName(user.role) || "Not assigned"}
                </p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address
              </label>
              {isEditing ? (
                <textarea
                  name="address"
                  value={editedUser.address || ""}
                  onChange={handleInputChange}
                  rows="3"
                  className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              ) : (
                <p className="text-gray-800">
                  {user.address || "Not provided"}
                </p>
              )}
            </div>
          </div>
          <div className="mb-6 flex justify-between items-center">
            <div className="mt-4">
              <button
                onClick={handleEditToggle}
                className={`px-4 py-2 rounded-md flex items-center ${
                  isEditing
                    ? "bg-gray-500 hover:bg-gray-600"
                    : "bg-primary hover:bg-red-900"
                } text-white transition-colors`}
                disabled={isSaving}
              >
                {isEditing ? (
                  <>
                    <svg
                      className="w-5 h-5 mr-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                    Cancel
                  </>
                ) : (
                  <>
                    <svg
                      className="w-5 h-5 mr-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                      />
                    </svg>
                    Edit Profile
                  </>
                )}
              </button>
            </div>

            {isEditing && (
              <div className="mt-8 flex justify-end">
                <button
                  onClick={handleSaveChanges}
                  className="px-6 py-2 bg-primary text-white rounded-md hover:bg-red-900 transition-colors flex items-center"
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <>
                      <svg
                        className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Saving...
                    </>
                  ) : (
                    <>
                      <svg
                        className="w-5 h-5 mr-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      Save Changes
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(true)}
                  className="bg-red-600 hover:bg-red-700 text-white font-semibold mx-2 py-2 px-4 rounded transition-all"
                >
                  Delete User
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg p-6 w-80">
            <h3 className="text-lg font-semibold mb-4">Confirm Deletion</h3>

            <p className="text-sm mb-4 text-gray-600">
              Please enter your password to confirm deleting the User.
            </p>

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-2 mb-4 border border-gray-300 rounded"
            />

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 rounded bg-gray-300 text-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 rounded bg-red-600 text-white"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserPage;
