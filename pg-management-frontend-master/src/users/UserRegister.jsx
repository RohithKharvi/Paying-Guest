import { useState, useEffect } from "react";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const UserRegister = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState({
    firstName: "",
    lastName: "",
    emailId: "",
    password: "",
    phoneNo: "",
    street: "",
    city: "",
    pincode: "",
    role: "",
  });

  useEffect(() => {
    if (document.URL.indexOf("guest") !== -1) {
      setUser((prevUser) => ({ ...prevUser, role: "Guest" }));
    } else if (document.URL.indexOf("owner") !== -1) {
      setUser((prevUser) => ({ ...prevUser, role: "Owner" }));
    }
  }, []);

  const handleUserInput = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    const { firstName, lastName, emailId, password, phoneNo, street, city, pincode } = user;

    // Check for empty fields
    if (!firstName.trim()) {
      toast.error("First Name is required!", { position: "top-center", autoClose: 2000 });
      return false;
    }
    if (!lastName.trim()) {
      toast.error("Last Name is required!", { position: "top-center", autoClose: 2000 });
      return false;
    }
    if (!emailId.trim()) {
      toast.error("Email ID is required!", { position: "top-center", autoClose: 2000 });
      return false;
    }
    if (!password.trim()) {
      toast.error("Password is required!", { position: "top-center", autoClose: 2000 });
      return false;
    }
    if (!phoneNo.trim()) {
      toast.error("Phone Number is required!", { position: "top-center", autoClose: 2000 });
      return false;
    }
    if (!street.trim()) {
      toast.error("Street is required!", { position: "top-center", autoClose: 2000 });
      return false;
    }
    if (!city.trim()) {
      toast.error("City is required!", { position: "top-center", autoClose: 2000 });
      return false;
    }
    if (!pincode.trim()) {
      toast.error("Pincode is required!", { position: "top-center", autoClose: 2000 });
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailId)) {
      toast.error("Invalid email format!", { position: "top-center", autoClose: 2000 });
      return false;
    }

    
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters long!", { position: "top-center", autoClose: 2000 });
      return false;
    }

    
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(phoneNo)) {
      toast.error("Phone number must be 10 digits!", { position: "top-center", autoClose: 2000 });
      return false;
    }

    const startsWithRegex = /^[6-9]/;
    if (!startsWithRegex.test(phoneNo)) {
      toast.error("Phone number must start with 6-9!", { position: "top-center", autoClose: 2000 });
      return false;
    }


    
    const pincodeRegex = /^\d{6}$/;
    if (!pincodeRegex.test(pincode)) {
      toast.error("Pincode must be 6 digits!", { position: "top-center", autoClose: 2000 });
      return false;
    }

    return true;
  };

  const saveUser = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    fetch("http://localhost:8080/api/user/register", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(user),
    })
      .then((result) => {
        result.json().then((res) => {
          if (res.success) {
            toast.success(res.responseMessage, { position: "top-center", autoClose: 1000 });

            setTimeout(() => {
              navigate("/user/login");
            }, 1000);
          } else {
            toast.error(res.responseMessage, { position: "top-center", autoClose: 1000 });
          }
        });
      })
      .catch((error) => {
        console.error(error);
        toast.error("It seems the server is down", { position: "top-center", autoClose: 1000 });
      });
  };

  return (
    <div>
      <div className="mt-2 d-flex aligns-items-center justify-content-center ms-2 me-2 mb-2">
        <div className="form-card border-color text-color" style={{ width: "50rem" }}>
          <div className="container-fluid">
            <div
              className="card-header bg-color custom-bg-text mt-2 d-flex justify-content-center align-items-center"
              style={{
                borderRadius: "1em",
                height: "45px",
              }}
            >
              <h5 className="card-title">
                Register{" "}
                {document.URL.indexOf("guest") !== -1
                  ? "Guest"
                  : document.URL.indexOf("owner") !== -1
                  ? "Owner"
                  : "Here!!!"}
              </h5>
            </div>
            <div className="card-body mt-3">
              <form className="row g-3" onSubmit={saveUser}>
                <div className="col-md-6 mb-3 text-color">
                  <label htmlFor="firstName" className="form-label">
                    <b>First Name</b>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="firstName"
                    name="firstName"
                    onChange={handleUserInput}
                    value={user.firstName}
                  />
                </div>

                <div className="col-md-6 mb-3 text-color">
                  <label htmlFor="lastName" className="form-label">
                    <b>Last Name</b>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="lastName"
                    name="lastName"
                    onChange={handleUserInput}
                    value={user.lastName}
                  />
                </div>

                <div className="col-md-6 mb-3 text-color">
                  <b>
                    <label htmlFor="emailId" className="form-label">Email Id</label>
                  </b>
                  <input
                    type="email"
                    className="form-control"
                    id="emailId"
                    name="emailId"
                    onChange={handleUserInput}
                    value={user.emailId}
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label htmlFor="password" className="form-label">
                    <b>Password</b>
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    id="password"
                    name="password"
                    onChange={handleUserInput}
                    value={user.password}
                  />
                </div>

                <div className="col-md-6 mb-3">
                  <label htmlFor="phoneNo" className="form-label">
                    <b>Contact No</b>
                  </label>
                  <input
                    type="number"
                    className="form-control"
                    id="phoneNo"
                    name="phoneNo"
                    onChange={handleUserInput}
                    value={user.phoneNo}
                  />
                </div>

                <div className="col-md-6 mb-3">
                  <label htmlFor="street" className="form-label">
                    <b> Street</b>
                  </label>
                  <textarea
                    className="form-control"
                    id="street"
                    name="street"
                    rows="3"
                    onChange={handleUserInput}
                    value={user.street}
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label htmlFor="city" className="form-label">
                    <b>City</b>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="city"
                    name="city"
                    onChange={handleUserInput}
                    value={user.city}
                  />
                </div>

                <div className="col-md-6 mb-3">
                  <label htmlFor="pincode" className="form-label">
                    <b>Pincode</b>
                  </label>
                  <input
                    type="number"
                    className="form-control"
                    id="pincode"
                    name="pincode"
                    onChange={handleUserInput}
                    value={user.pincode}
                  />
                </div>

                <div className="d-flex aligns-items-center justify-content-center">
                  <input
                    type="submit"
                    className="btn bg-color custom-bg-text"
                    value="Register User"
                  />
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

export default UserRegister;
