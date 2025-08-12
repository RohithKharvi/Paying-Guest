import { useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const AddLocationForm = () => {
  const [name, setName] = useState("Bangalore"); // Default selection
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState({ name: "", description: "" });

  const admin_jwtToken = sessionStorage.getItem("admin-jwtToken");

  let navigate = useNavigate();

  const validateForm = () => {
    let valid = true;
    let errors = { name: "", description: "" };

    if (!name.trim()) {
      errors.name = "Location name is required.";
      valid = false;
    }
    if (!description.trim()) {
      errors.description = "Location description is required.";
      valid = false;
    }

    setErrors(errors);
    return valid;
  };

  const saveLocation = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    let data = { name, description };

    fetch("http://localhost:8080/api/location/add", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    })
      .then((result) => {
        result.json().then((res) => {
          if (res.success) {
            toast.success(res.responseMessage, {
              position: "top-center",
              autoClose: 1000,
            });

            setTimeout(() => {
              navigate("/home");
            }, 2000);
          } else {
            toast.error(res.responseMessage, {
              position: "top-center",
              autoClose: 1000,
            });
            setTimeout(() => {
              window.location.reload(true);
            }, 2000);
          }
        });
      })
      .catch((error) => {
        console.error(error);
        toast.error("It seems server is down", {
          position: "top-center",
          autoClose: 1000,
        });
        setTimeout(() => {
          window.location.reload(true);
        }, 1000);
      });
  };

  const bangaloreAreas = [
    "Adugodi", "Austin Town", "Banaswadi", "Banashankari", "Basavanagudi", "Bellandur", "Benson Town", "Bommanahalli", "BTM Layout", "CV Raman Nagar", "Electronic City", "Fraser Town", "Hebbal", "Hennur", "HSR Layout", "Indiranagar", "Jayanagar", "Jalahalli", "JP Nagar", "Kalyan Nagar", "Kammanahalli", "Koramangala", "KR Puram", "Malleshwaram", "Marathahalli", "MG Road", "Nagawara", "Rajajinagar", "RT Nagar", "Sarjapur", "Vijayanagar", "Whitefield", "Yelahanka", "Yeshwanthpur"
  ];

  return (
    <div>
      <div className="mt-2 d-flex aligns-items-center justify-content-center">
        <div className="form-card border-color" style={{ width: "25rem" }}>
          <div className="container-fluid">
            <div
              className="card-header bg-color custom-bg-text mt-2 d-flex justify-content-center align-items-center"
              style={{ borderRadius: "1em", height: "38px" }}
            >
              <h5 className="card-title">Add Location</h5>
            </div>
            <div className="card-body text-color mt-3">
              <form>
                <div className="mb-3">
                  <label htmlFor="location" className="form-label">
                    <b>Location Name</b>
                  </label>
                  <select
                    className="form-control"
                    id="location"
                    onChange={(e) => setName(e.target.value)}
                    value={name}
                  >
                    {bangaloreAreas.map((area) => (
                      <option key={area} value={area}>{area}</option>
                    ))}
                  </select>
                  {errors.name && <small className="text-danger">{errors.name}</small>}
                </div>
                <div className="mb-3">
                  <label htmlFor="description" className="form-label">
                    <b>Location Description</b>
                  </label>
                  <textarea
                    className="form-control"
                    id="description"
                    rows="3"
                    placeholder="Enter description.."
                    onChange={(e) => setDescription(e.target.value)}
                    value={description}
                  />
                  {errors.description && (
                    <small className="text-danger">{errors.description}</small>
                  )}
                </div>
                <div className="d-flex aligns-items-center justify-content-center mb-2">
                  <button
                    type="submit"
                    onClick={saveLocation}
                    className="btn bg-color custom-bg-text"
                  >
                    Add Location
                  </button>
                </div>
                <ToastContainer />
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddLocationForm;
