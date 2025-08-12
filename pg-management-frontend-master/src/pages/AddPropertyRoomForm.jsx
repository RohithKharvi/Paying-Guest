import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import { ToastContainer, toast } from "react-toastify";

const AddPropertyRoomForm = () => {
  const { propertyId } = useParams();
  const owner_jwtToken = sessionStorage.getItem("owner-jwtToken");
  const navigate = useNavigate();

  const [errors, setErrors] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  const [roomDetails, setRoomDetails] = useState({
    roomNo: "",
    description: "",
    roomFor: "",
    type: "",
    privateRoomPrice: "",
    sharedRoomOneBedPrice: "",
    totalBeds: "",
    sharedBedsNos: "",
    propertyId: propertyId,
  });

  const validateForm = () => {
    const newErrors = {};
    
    if (!roomDetails.roomNo.trim()) {
      newErrors.roomNo = "Room number is required";
    }
    
    if (!roomDetails.description.trim()) {
      newErrors.description = "Description is required";
    }
    
    if (!roomDetails.roomFor) {
      newErrors.roomFor = "Please specify who the room is for";
    }
    
    if (!roomDetails.type) {
      newErrors.type = "Room type is required";
    }
    
    if (roomDetails.type === "Private" && !roomDetails.privateRoomPrice) {
      newErrors.privateRoomPrice = "Private room price is required";
    } else if (roomDetails.type === "Private" && parseFloat(roomDetails.privateRoomPrice) <= 0) {
      newErrors.privateRoomPrice = "Price must be greater than 0";
    }
    
    if (roomDetails.type === "Shared") {
      if (!roomDetails.sharedRoomOneBedPrice) {
        newErrors.sharedRoomOneBedPrice = "Shared room price is required";
      } else if (parseFloat(roomDetails.sharedRoomOneBedPrice) <= 0) {
        newErrors.sharedRoomOneBedPrice = "Price must be greater than 0";
      }
      
      if (!roomDetails.totalBeds) {
        newErrors.totalBeds = "Total beds is required";
      } else if (parseInt(roomDetails.totalBeds) <= 0) {
        newErrors.totalBeds = "Must have at least 1 bed";
      }
      
      if (!roomDetails.sharedBedsNos) {
        newErrors.sharedBedsNos = "Bed numbers are required";
      } else {
        // Validate bed numbers format (e.g., 101-1,101-2)
        const bedPattern = /^\d+-\d+(,\d+-\d+)*$/;
        if (!bedPattern.test(roomDetails.sharedBedsNos)) {
          newErrors.sharedBedsNos = "Invalid format. Use: roomNo-BedNo (e.g., 101-1,101-2)";
        }
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setRoomDetails((prevDetails) => {
      const updatedDetails = { ...prevDetails, [name]: value };

      if (name === "type") {
        if (value === "Private") {
          updatedDetails.sharedRoomOneBedPrice = "0";
          updatedDetails.totalBeds = "0";
          updatedDetails.sharedBedsNos = "";
        } else if (value === "Shared") {
          updatedDetails.privateRoomPrice = "0";
        }
      }

      // Clear error when user starts typing
      if (errors[name]) {
        setErrors({ ...errors, [name]: "" });
      }

      return updatedDetails;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitted(true);
    
    if (!validateForm()) {
      toast.error("Please fill all required fields correctly", {
        position: "top-center",
        autoClose: 3000,
      });
      return;
    }

    // Prepare data for submission
    const submissionData = { ...roomDetails };
    
    // Convert string numbers to actual numbers
    if (submissionData.type === "Private") {
      submissionData.privateRoomPrice = parseFloat(submissionData.privateRoomPrice);
    } else {
      submissionData.sharedRoomOneBedPrice = parseFloat(submissionData.sharedRoomOneBedPrice);
      submissionData.totalBeds = parseInt(submissionData.totalBeds);
    }

    fetch("http://localhost:8080/api/property/room/add", {
      method: "PUT",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: "Bearer " + owner_jwtToken,
      },
      body: JSON.stringify(submissionData),
    })
      .then((result) => {
        if (!result.ok) {
          throw new Error("Network response was not ok");
        }
        return result.json();
      })
      .then((res) => {
        if (res.success) {
          toast.success(res.responseMessage, {
            position: "top-center",
            autoClose: 1000,
          });
          setTimeout(() => {
            navigate("/home");
          }, 1000);
        } else {
          toast.error(res.responseMessage, {
            position: "top-center",
            autoClose: 2000,
          });
        }
      })
      .catch((error) => {
        console.error("Error:", error);
        toast.error("Failed to add room. Please try again.", {
          position: "top-center",
          autoClose: 2000,
        });
      });
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 mb-5">
      <div className="card shadow-lg p-4" style={{ width: "30rem" }}>
        <h3 className="text-center mb-4">Add Room Details</h3>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="roomNo" className="form-label">
              Room Number
            </label>
            <input
              type="text"
              id="roomNo"
              name="roomNo"
              className={`form-control ${errors.roomNo ? "is-invalid" : ""}`}
              value={roomDetails.roomNo}
              onChange={handleChange}
            />
            {errors.roomNo && (
              <div className="invalid-feedback">{errors.roomNo}</div>
            )}
          </div>

          <div className="mb-3">
            <label htmlFor="description" className="form-label">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              className={`form-control ${errors.description ? "is-invalid" : ""}`}
              value={roomDetails.description}
              onChange={handleChange}
            ></textarea>
            {errors.description && (
              <div className="invalid-feedback">{errors.description}</div>
            )}
          </div>

          <div className="mb-3">
            <label htmlFor="roomFor" className="form-label">
              Room For
            </label>
            <select
              id="roomFor"
              name="roomFor"
              className={`form-control ${errors.roomFor ? "is-invalid" : ""}`}
              value={roomDetails.roomFor}
              onChange={handleChange}
            >
              <option value="">Select</option>
              <option value="Boys">Boys</option>
              <option value="Girls">Girls</option>
              <option value="Family">Family</option>
            </select>
            {errors.roomFor && (
              <div className="invalid-feedback">{errors.roomFor}</div>
            )}
          </div>

          <div className="mb-3">
            <label htmlFor="type" className="form-label">
              Type
            </label>
            <select
              id="type"
              name="type"
              className={`form-control ${errors.type ? "is-invalid" : ""}`}
              value={roomDetails.type}
              onChange={handleChange}
            >
              <option value="">Select Room Type</option>
              <option value="Shared">Shared</option>
              <option value="Private">Private</option>
            </select>
            {errors.type && (
              <div className="invalid-feedback">{errors.type}</div>
            )}
          </div>

          {roomDetails.type === "Private" && (
            <div className="mb-3">
              <label htmlFor="privateRoomPrice" className="form-label">
                Private Room Price
              </label>
              <input
                type="number"
                id="privateRoomPrice"
                name="privateRoomPrice"
                className={`form-control ${errors.privateRoomPrice ? "is-invalid" : ""}`}
                value={roomDetails.privateRoomPrice}
                onChange={handleChange}
                min="1"
                step="0.01"
              />
              {errors.privateRoomPrice && (
                <div className="invalid-feedback">{errors.privateRoomPrice}</div>
              )}
            </div>
          )}

          {roomDetails.type === "Shared" && (
            <>
              <div className="mb-3">
                <label htmlFor="sharedRoomOneBedPrice" className="form-label">
                  Shared Room One Bed Price
                </label>
                <input
                  type="number"
                  id="sharedRoomOneBedPrice"
                  name="sharedRoomOneBedPrice"
                  className={`form-control ${errors.sharedRoomOneBedPrice ? "is-invalid" : ""}`}
                  value={roomDetails.sharedRoomOneBedPrice}
                  onChange={handleChange}
                  min="1"
                  step="0.01"
                />
                {errors.sharedRoomOneBedPrice && (
                  <div className="invalid-feedback">{errors.sharedRoomOneBedPrice}</div>
                )}
              </div>

              <div className="mb-3">
                <label htmlFor="totalBeds" className="form-label">
                  Total Beds
                </label>
                <input
                  type="number"
                  id="totalBeds"
                  name="totalBeds"
                  className={`form-control ${errors.totalBeds ? "is-invalid" : ""}`}
                  value={roomDetails.totalBeds}
                  onChange={handleChange}
                  min="1"
                />
                {errors.totalBeds && (
                  <div className="invalid-feedback">{errors.totalBeds}</div>
                )}
              </div>

              <div className="mb-3">
                <label htmlFor="sharedBedsNos" className="form-label">
                  Shared Beds Numbers
                </label>
                <input
                  type="text"
                  id="sharedBedsNos"
                  name="sharedBedsNos"
                  className={`form-control ${errors.sharedBedsNos ? "is-invalid" : ""}`}
                  value={roomDetails.sharedBedsNos}
                  onChange={handleChange}
                  placeholder="e.g., 101-1,101-2,101-3"
                />
                {errors.sharedBedsNos ? (
                  <div className="invalid-feedback">{errors.sharedBedsNos}</div>
                ) : (
                  <small className="text-muted">
                    Format: roomNo-BedNo (e.g., 101-1,101-2,101-3)
                  </small>
                )}
              </div>
            </>
          )}

          <button type="submit" className="btn bg-color custom-bg-text w-100 mt-3">
            Add Room
          </button>
        </form>
      </div>
      <ToastContainer />
    </div>
  );
};

export default AddPropertyRoomForm;