import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const PropertyRoomBookingPage = () => {
  const guest = JSON.parse(sessionStorage.getItem("active-guest"));
  const guest_jwtToken = sessionStorage.getItem("guest-jwtToken");

  const { propertyId, roomNo } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState({
    id: "",
    name: "",
    description: "",
    address: "",
    image: "",
    facilities: [
      {
        id: "",
        name: "",
        description: "",
      },
    ],
    owner: {
      id: "",
      firstName: "",
      lastName: "",
      emailId: "",
      phoneNo: "",
    },
    location: {
      id: "",
      name: "",
    },
    rooms: [
      {
        id: "",
        roomNo: "",
        description: "",
        roomFor: "",
        type: "",
        totalBeds: "",
        privateRoomPrice: "",
        sharedRoomOneBedPrice: "",
        sharedRoomBeds: [
          {
            id: "",
            bedNo: "",
          },
        ],
      },
    ],
  });

  const [roommatePreferences, setRoommatePreferences] = useState({
    occupationType: "",
    institutionName: "",
    location: "",
    hobbies: "",
  });

  const [matches, setMatches] = useState([]);
  const [showMatches, setShowMatches] = useState(false);

  // State for current date that updates automatically
  const [currentDate, setCurrentDate] = useState(new Date());
  const currentMonth = currentDate.toLocaleString('default', { month: 'long' });
  const currentYear = currentDate.getFullYear();

  // Update date every minute to check for month/year changes
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      if (now.getMonth() !== currentDate.getMonth() || now.getFullYear() !== currentDate.getFullYear()) {
        setCurrentDate(now);
      }
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [currentDate]);

  const room = property.rooms.find((r) => r.roomNo === roomNo);

  const [bookingDetails, setBookingDetails] = useState({
    startMonth: currentMonth,
    startYear: currentYear.toString(),
    endMonth: "",
    endYear: "",
    selectedBed: 0,
    propertyId: propertyId,
    roomId: room ? room.id : "",
    roomType: room ? room.type : "",
  });

  // Update booking details when current month/year changes
  useEffect(() => {
    setBookingDetails(prev => ({
      ...prev,
      startMonth: currentMonth,
      startYear: currentYear.toString()
    }));
  }, [currentMonth, currentYear]);

  const handleBookingChange = (e) => {
    setBookingDetails({ ...bookingDetails, [e.target.name]: e.target.value });
  };

  const handleRoommatePrefChange = (e) => {
    setRoommatePreferences({ ...roommatePreferences, [e.target.name]: e.target.value });
  };

  useEffect(() => {
    const getProperty = async () => {
      const fetchPropertyResponse = await retrieveProperty();
      if (fetchPropertyResponse) {
        setProperty(fetchPropertyResponse.properties[0]);
      }
    };
    getProperty();
  }, [propertyId]);

  const retrieveProperty = async () => {
    try {
      const response = await axios.get(
        `http://localhost:8080/api/property/fetch/id-wise?propertyId=${propertyId}`
      );
      console.log(response.data);
      return response.data;
    } catch (error) {
      toast.error("Failed to fetch property details", {
        position: "top-center",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
      return null;
    }
  };

  const fetchRoommateMatches = async () => {
    try {
      if (!guest || !guest.id) {
        toast.error("Please login to view matches", {
          position: "top-center",
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
        return;
      }

      if (!room || !room.id) {
        toast.error("Room information not available", {
          position: "top-center",
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
        return;
      }

      const response = await axios.get(
        `http://localhost:8080/api/roommate/matches?guestId=${guest.id}&propertyId=${propertyId}&roomId=${room.id}`
      );
      
      if (response.data && response.data.success) {
        setMatches(response.data.data || []);
        setShowMatches(true);
      } else {
        setMatches([]);
        toast.info(response.data?.message || "No matches found", {
          position: "top-center",
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
      }
    } catch (error) {
      console.error("Error fetching matches:", error);
      setMatches([]);
      toast.error(error.response?.data?.error || "Failed to fetch roommate matches", {
        position: "top-center",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
    }
  };

  const submitRoommatePreferences = async (e) => {
    e.preventDefault();
    
    if (!guest || !guest.id) {
      toast.error("Please login to submit preferences", {
        position: "top-center",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
      return;
    }

    if (!room || !room.id) {
      toast.error("Room information not available", {
        position: "top-center",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
      return;
    }

    try {
      const response = await axios.post(
        `http://localhost:8080/api/roommate/preferences`,
        {
          guestId: guest.id,
          propertyId: propertyId,
          roomId: room.id,
          ...roommatePreferences
        },
        {
          headers: {
            Authorization: `Bearer ${guest_jwtToken}`
          }
        }
      );

      if (response.data.success) {
        toast.success("Preferences submitted successfully!", {
          position: "top-center",
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
        fetchRoommateMatches();
      } else {
        toast.error(response.data.message || "Failed to submit preferences", {
          position: "top-center",
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
      }
    } catch (error) {
      console.error("Error submitting preferences:", error);
      toast.error(error.response?.data?.error || "Failed to submit preferences", {
        position: "top-center",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
    }
  };

  if (!room) {
    return <p>Room not found</p>;
  }

  const checkRoomAvailabity = (e) => {
    e.preventDefault();

    if (
      bookingDetails.startMonth === "" ||
      bookingDetails.startYear === "" ||
      bookingDetails.endYear === "" ||
      bookingDetails.endMonth === ""
    ) {
      toast.error("Please select the Time Range to check Room Availability!!!", {
        position: "top-center",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
    } else {
      let startDate =
        bookingDetails.startMonth + " " + bookingDetails.startYear;
      let endDate = bookingDetails.endMonth + " " + bookingDetails.endYear;
      let roomId = room.id;
      let roomType = room.type;

      fetch(
        `http://localhost:8080/api/property/booking/availability/check?propertyId=${bookingDetails.propertyId}&roomId=${roomId}&bedId=${bookingDetails.selectedBed}&roomType=${roomType}&startDate=${startDate}&endDate=${endDate}`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${guest_jwtToken}`
          },
        }
      )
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
              autoClose: 5000,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
              progress: undefined,
            });
          } else {
            toast.error(res.responseMessage, {
              position: "top-center",
              autoClose: 5000,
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
          toast.error("Failed to check room availability", {
            position: "top-center",
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
          });
        });
    }
  };

  const bookRoom = (e) => {
    e.preventDefault();

    if (!guest || !guest.id) {
      toast.error("Please login to book the room", {
        position: "top-center",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
      return;
    }

    if (
      bookingDetails.startMonth === "" ||
      bookingDetails.startYear === "" ||
      bookingDetails.endYear === "" ||
      bookingDetails.endMonth === ""
    ) {
      toast.error("Please select the Time Range to book the room!!!", {
        position: "top-center",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
      return;
    }

    let startDate = bookingDetails.startMonth + " " + bookingDetails.startYear;
    let endDate = bookingDetails.endMonth + " " + bookingDetails.endYear;
    let roomId = room.id;
    let roomType = room.type;

    let data = {
      guestId: guest.id,
      propertyId: property.id,
      roomId: roomId,
      type: roomType,
      bedId: bookingDetails.selectedBed,
      startDate: startDate,
      endDate: endDate,
    };

    fetch(`http://localhost:8080/api/property/booking/add`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${guest_jwtToken}`
      },
      body: JSON.stringify(data),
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
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
          });

          setTimeout(() => {
            navigate("/home");
          }, 2000);
          // Optionally redirect after successful booking
          // navigate("/booking-confirmation");
        } else {
          toast.error(res.responseMessage, {
            position: "top-center",
            autoClose: 5000,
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
        toast.error("Failed to book room", {
          position: "top-center",
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
      });
  };

  return (
    <div className="mb-3">
      <div className="col ml-5 mt-3 ms-5 me-5">
        <div className="card rounded-card h-100 shadow-lg ">
          <h2 className="card-title text-center text-color ms-4 mb-4">
            Room Booking Page
          </h2>

          <div className="row g-0">
            <div className="col-md-6">
              <div className="card-body">
                <div className="d-flex align-items-center justify-content-center">
                  <img
                    src={"http://localhost:8080/api/property/" + property.image}
                    className="d-block w-100"
                    alt="..."
                    style={{
                      height: "auto",
                      width: "100%",
                      borderRadius: "15px",
                      objectFit: "cover",
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="col-md-6 text-dark">
              <div className="card-body text-color">
                <h3 className="card-title d-flex justify-content-between text-color-second">
                  <div>
                    <b>{property.name}</b>
                  </div>
                </h3>
                <p className="card-text text-dark">{property.description}</p>

                <b className="card-text">
                  <div className="col-md-4 d-flex justify-content-between">
                    <div>
                      <span className="text-dark">Location:</span>
                      <span className="text-color ms-2">
                        {property.location.name + " "}
                      </span>
                    </div>
                  </div>
                </b>
                <div className="row mt-3">
                  <div className="col-md-12">
                    <p className="mb-2">
                      <b>Property Address:</b>
                      <span className="text-color"> {property.address}</span>
                    </p>
                  </div>
                </div>
                <div className="row mt-3">
                  <div className="col-md-6">
                    <p className="mb-2">
                      <b>Owner Name:</b>
                      <span className="text-color">
                        {" "}
                        {property.owner.firstName}
                      </span>
                    </p>
                  </div>
                  <div className="col-md-6">
                    <p className="mb-2">
                      <b>Last Name:</b>
                      <span className="text-color">
                        {" "}
                        {property.owner.lastName}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="row mt-3">
                  <div className="col-md-6">
                    <p className="mb-2">
                      <b>Contact No.:</b>
                      <span className="text-color">
                        {" "}
                        {property.owner.phoneNo}
                      </span>
                    </p>
                  </div>
                  <div className="col-md-6">
                    <p className="mb-2">
                      <b>Email Id:</b>
                      <span className="text-color">
                        {" "}
                        {property.owner.emailId}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="row g-0 mt-3">
            <div className="col-md-6">
              <div className="card-body text-dark">
                <h4 className="card-title">
                  Room No: {room.roomNo} ({room.type} Room)
                </h4>
                <p>
                  <b>Description:</b> {room.description}
                </p>
                <p>
                  <b>Room For:</b> {room.roomFor}
                </p>
                <p>
                  <b>Price:</b> ₹
                  {room.type === "Private"
                    ? room.privateRoomPrice
                    : room.sharedRoomOneBedPrice}
                </p>

                {room.type === "Shared" && room.sharedRoomBeds.length > 0 && (
                  <div>
                    <p>
                      <b>Shared Beds:</b> <br></br>
                      <span style={{ color: 'green' }}>{room.sharedRoomBeds.length} beds available</span>
                    </p>
                    <select
                      className="form-select"
                      name="selectedBed"
                      value={bookingDetails.selectedBed}
                      onChange={handleBookingChange}
                    >
                      <option value="">Select Bed</option>
                      {room.sharedRoomBeds.map((bed) => (
                        <option key={bed.id} value={bed.id}>
                          Bed {bed.bedNo}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>
            
            <div className="col-md-6">
              <div className="card-body">
                <h4 className="card-title mb-4">Booking Details</h4>

                <div className="row">
                  <div className="col-md-6">
                    <label>Start Month</label>
                    <input
                      type="text"
                      className="form-control"
                      value={currentMonth}
                      readOnly
                    />
                  </div>

                  <div className="col-md-6">
                    <label>Start Year</label>
                    <input
                      type="text"
                      className="form-control"
                      value={currentYear}
                      readOnly
                    />
                  </div>
                </div>

                {/* Hidden inputs to store the actual values */}
                <input type="hidden" name="startMonth" value={currentMonth} />
                <input type="hidden" name="startYear" value={currentYear} />

                <div className="row mt-3">
                  <div className="col-md-6">
                    <label>End Month</label>
                    <select
                      className="form-select"
                      name="endMonth"
                      onChange={handleBookingChange}
                    >
                      <option value="">Select Month</option>
                      <option value="January">January</option>
                      <option value="February">February</option>
                      <option value="March">March</option>
                      <option value="April">April</option>
                      <option value="May">May</option>
                      <option value="June">June</option>
                      <option value="July">July</option>
                      <option value="August">August</option>
                      <option value="September">September</option>
                      <option value="October">October</option>
                      <option value="November">November</option>
                      <option value="December">December</option>
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label>End Year</label>
                    <select
                      id="endYear"
                      className="form-select"
                      name="endYear"
                      onChange={handleBookingChange}
                    >
                      <option value="">Select Year</option>
                      <option value={currentYear}>{currentYear}</option>
                      <option value={currentYear + 1}>{currentYear + 1}</option>
                      <option value={currentYear + 2}>{currentYear + 2}</option>
                      <option value={currentYear + 3}>{currentYear + 3}</option>
                      <option value={currentYear + 4}>{currentYear + 4}</option>
                      <option value={currentYear + 5}>{currentYear + 5}</option>
                    </select>
                  </div>
                </div>

                <div className="mt-4 d-flex justify-content-between">
                  <button
                    className="btn bg-color custom-bg-text"
                    onClick={bookRoom}
                  >
                    Book Room
                  </button>
                  <button
                    className="btn btn-outline-dark ms-2"
                    onClick={checkRoomAvailabity}
                  >
                    Check Room Availability
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Roommate Preferences Section */}
          <div className="row g-0 mt-3">
            <div className="col-md-12">
              <div className="card-body">
                <h4 className="card-title mb-4">Roommate Preferences</h4>
                <form onSubmit={submitRoommatePreferences}>
                  <div className="row">
                    <div className="col-md-6">
                      <label>Occupation Type</label>
                      <select
                        className="form-select"
                        name="occupationType"
                        value={roommatePreferences.occupationType}
                        onChange={handleRoommatePrefChange}
                        required
                      >
                        <option value="">Select</option>
                        <option value="Student">Student</option>
                        <option value="Working Professional">Working Professional</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label>Institution/Company Name</label>
                      <input
                        type="text"
                        className="form-control"
                        name="institutionName"
                        value={roommatePreferences.institutionName}
                        onChange={handleRoommatePrefChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="row mt-3">
                    <div className="col-md-6">
                      <label>Location</label>
                      <input
                        type="text"
                        className="form-control"
                        name="location"
                        value={roommatePreferences.location}
                        onChange={handleRoommatePrefChange}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label>Hobbies (comma separated)</label>
                      <input
                        type="text"
                        className="form-control"
                        name="hobbies"
                        value={roommatePreferences.hobbies}
                        onChange={handleRoommatePrefChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="mt-3">
                    <button type="submit" className="btn btn-primary me-2">
                      Submit Preferences
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={fetchRoommateMatches}
                    >
                      View Potential Matches
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* Roommate Matches Section */}
          {showMatches && (
            <div className="row g-0 mt-3">
              <div className="col-md-12">
                <div className="card-body">
                  <h4 className="card-title mb-4">Potential Roommate Matches</h4>
                  {matches.length > 0 ? (
                    <div className="table-responsive">
                      <table className="table table-striped">
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Occupation</th>
                            <th>Institution/Company</th>
                            <th>Location</th>
                            <th>Hobbies</th>
                            <th>Match Score</th>
                          </tr>
                        </thead>
                        <tbody>
                          {matches.map((match, index) => (
                            <tr key={index}>
                              <td>{match.guestName}</td>
                              <td>{match.occupationType}</td>
                              <td>{match.institutionName}</td>
                              <td>{match.location}</td>
                              <td>{match.hobbies}</td>
                              <td>{match.matchScore}%</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p>No roommate matches found yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <ToastContainer />
    </div>
  );
};

export default PropertyRoomBookingPage;