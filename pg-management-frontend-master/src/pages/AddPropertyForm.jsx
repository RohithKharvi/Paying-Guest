import { useState, useEffect } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import { useNavigate } from "react-router-dom";

const AddPropertyForm = () => {
  const [locations, setLocations] = useState([]);
  const [errors, setErrors] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  let navigate = useNavigate();
  const owner = JSON.parse(sessionStorage.getItem("active-owner"));
  const owner_jwtToken = sessionStorage.getItem("owner-jwtToken");

  const retrieveAllLocation = async () => {
    const response = await axios.get(
      "http://localhost:8080/api/location/fetch/all"
    );
    return response.data;
  };

  useEffect(() => {
    const getAllLocation = async () => {
      const resLocation = await retrieveAllLocation();
      if (resLocation) {
        setLocations(resLocation.locations);
      }
    };

    getAllLocation();
  }, []);

  const [selectedImage, setSelectImage] = useState(null);

  const [propertyRequest, setPropertyRequest] = useState({
    name: "",
    description: "",
    address: "",
    locationId: "",
    ownerId: owner.id,
  });

  const validateForm = () => {
    const newErrors = {};
    
    if (!propertyRequest.name.trim()) {
      newErrors.name = "Property name is required";
    }
    
    if (!propertyRequest.description.trim()) {
      newErrors.description = "Property description is required";
    }
    
    if (!propertyRequest.address.trim()) {
      newErrors.address = "Address is required";
    }
    
    if (!propertyRequest.locationId) {
      newErrors.locationId = "Location is required";
    }
    
    if (!selectedImage) {
      newErrors.image = "Property image is required";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInput = (e) => {
    const { name, value } = e.target;
    setPropertyRequest({ ...propertyRequest, [name]: value });
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const saveProperty = (e) => {
    e.preventDefault();
    setIsSubmitted(true);
    
    if (!validateForm()) {
      toast.error("Please fill all required fields", {
        position: "top-center",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
      return;
    }

    const formData = new FormData();
    formData.append("name", propertyRequest.name);
    formData.append("description", propertyRequest.description);
    formData.append("address", propertyRequest.address);
    formData.append("locationId", propertyRequest.locationId);
    formData.append("image", selectedImage);
    formData.append("ownerId", owner.id);

    axios
      .post(
        "http://localhost:8080/api/property/add",
        formData
      )
      .then((resp) => {
        let response = resp.data;

        if (response.success) {
          toast.success(response.responseMessage, {
            position: "top-center",
            autoClose: 1000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
          });

          setTimeout(() => {
            navigate("/home");
          }, 2000);
        } else if (!response.success) {
          toast.error(response.responseMessage, {
            position: "top-center",
            autoClose: 1000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
          });
          setTimeout(() => {
            window.location.reload(true);
          }, 2000);
        } else {
          toast.error("It Seems Server is down!!!", {
            position: "top-center",
            autoClose: 1000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
          });
        }
      })
      .catch((error) => {
        console.error(error);
        toast.error("It seems server is down", {
          position: "top-center",
          autoClose: 1000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
      });
  };

  return (
    <div>
      <div class="mt-2 d-flex aligns-items-center justify-content-center mb-4">
        <div class="card form-card custom-bg" style={{ width: "60rem" }}>
          <div className="container-fluid">
            <div
              className="card-header bg-color custom-bg-text mt-2 text-center"
              style={{
                borderRadius: "1em",
                height: "45px",
              }}
            >
              <h5 class="card-title">Add Property</h5>
            </div>
            <div class="card-body text-color">
              <form className="row g-3">
                <div className="col-md-6 mb-3">
                  <label htmlFor="title" className="form-label">
                    <b>Property Name</b>
                  </label>
                  <input
                    type="text"
                    className={`form-control ${errors.name ? "is-invalid" : ""}`}
                    id="name"
                    name="name"
                    onChange={handleInput}
                    value={propertyRequest.name}
                  />
                  {errors.name && (
                    <div className="invalid-feedback">{errors.name}</div>
                  )}
                </div>

                <div className="col-md-6 mb-3">
                  <label htmlFor="description" className="form-label">
                    <b>Property Description</b>
                  </label>
                  <textarea
                    type="text"
                    className={`form-control ${errors.description ? "is-invalid" : ""}`}
                    id="description"
                    name="description"
                    onChange={handleInput}
                    value={propertyRequest.description}
                  />
                  {errors.description && (
                    <div className="invalid-feedback">{errors.description}</div>
                  )}
                </div>

                <div className="col-md-6 mb-3">
                  <label className="form-label">
                    <b>Property Location</b>
                  </label>
                  <select
                    name="locationId"
                    onChange={handleInput}
                    className={`form-control ${errors.locationId ? "is-invalid" : ""}`}
                    value={propertyRequest.locationId}
                  >
                    <option value="">Select Location</option>
                    {locations.map((location) => {
                      return (
                        <option key={location.id} value={location.id}>
                          {location.name}
                        </option>
                      );
                    })}
                  </select>
                  {errors.locationId && (
                    <div className="invalid-feedback">{errors.locationId}</div>
                  )}
                </div>

                <div className="col-md-6 mb-3">
                  <label className="form-label">
                    <b>Address</b>
                  </label>
                  <textarea
                    type="text"
                    className={`form-control ${errors.address ? "is-invalid" : ""}`}
                    name="address"
                    onChange={handleInput}
                    value={propertyRequest.address}
                  />
                  {errors.address && (
                    <div className="invalid-feedback">{errors.address}</div>
                  )}
                </div>

                <div className="col-md-6 mb-3">
                  <label for="formFile" class="form-label">
                    <b> Select Property Image</b>
                  </label>
                  <input
                    class={`form-control ${errors.image ? "is-invalid" : ""}`}
                    type="file"
                    id="image"
                    name="image"
                    onChange={(e) => {
                      setSelectImage(e.target.files[0]);
                      if (errors.image) {
                        setErrors({ ...errors, image: "" });
                      }
                    }}
                    required
                  />
                  {errors.image && (
                    <div className="invalid-feedback">{errors.image}</div>
                  )}
                </div>

                <div className="d-flex aligns-items-center justify-content-center mb-2">
                  <button
                    type="submit"
                    class="btn bg-color custom-bg-text"
                    onClick={saveProperty}
                  >
                    <b> Add Property</b>
                  </button>
                  <ToastContainer />
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddPropertyForm;