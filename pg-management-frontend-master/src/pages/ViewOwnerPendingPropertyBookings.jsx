import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import { Link } from "react-router-dom";

const ViewOwnerPendingPropertyBookings = () => {
  const [showModal, setShowModal] = useState(false);
  const [payments, setPayments] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [unavailableBeds, setUnavailableBeds] = useState(new Set());

  const owner = JSON.parse(sessionStorage.getItem("active-owner"));
  const owner_jwtToken = sessionStorage.getItem("owner-jwtToken");
  const navigate = useNavigate();

  useEffect(() => {
    const getBookings = async () => {
      try {
        const res = await retrieveBookings();
        if (res) {
          setBookings(res.bookings);

          const savedUnavailableBeds = localStorage.getItem('unavailableBeds');
          if (savedUnavailableBeds) {
            setUnavailableBeds(new Set(JSON.parse(savedUnavailableBeds)));
          }
        }
      } catch (error) {
        console.error("Error fetching bookings:", error);
        toast.error("Failed to load bookings");
      }
    };

    getBookings();
  }, []);

  const retrieveBookings = async () => {
    try {
      const response = await axios.get(
        `http://localhost:8080/api/property/booking/fetch/owner-wise?status=PENDING&ownerId=${owner.id}`,
        {
          headers: {
            Authorization: "Bearer " + owner_jwtToken,
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error("Error retrieving bookings:", error);
      throw error;
    }
  };

  const formatDateFromEpoch = (epochTime) => {
    return new Date(Number(epochTime)).toLocaleString();
  };

 const updateBookingStatus = async (bookingId, status, bedId, roomType, bedNo) => {
  try {
    // First update the booking status
    const bookingResponse = await axios.put(
      `http://localhost:8080/api/property/booking/update/status`,
      null,
      {
        params: {
          bookingId,
          status,
          bedId: roomType === "Shared" ? bedId : null
        },
        headers: {
          Authorization: "Bearer " + owner_jwtToken,
        },
      }
    );

    const bookingData = bookingResponse.data;

    if (bookingData.success) {
      // For shared rooms, handle bed deletion
      if (status === "APPROVED" && roomType === "Shared" && bedId) {
        try {
          const deleteBedResponse = await axios.delete(
            `http://localhost:8080/api/property/bed/delete`,
            {
              params: { id: bedId },
              headers: {
                Authorization: "Bearer " + owner_jwtToken,
              },
            }
          );

          if (deleteBedResponse.data.success) {
            setUnavailableBeds(prev => {
              const updated = new Set(prev);
              updated.add(bedId);
              localStorage.setItem('unavailableBeds', JSON.stringify(Array.from(updated)));
              return updated;
            });
            
          }
        } catch (error) {
          toast.error(error.response?.data?.responseMessage || "Failed to remove bed");
          return;
        }
      }

      setBookings(prev => prev.filter(booking => booking.id !== bookingId));
      toast.success(bookingData.responseMessage);
    } else {
      toast.error(bookingData.responseMessage);
    }
  } catch (error) {
    console.error("Error updating booking status:", error);
    toast.error(error.response?.data?.responseMessage || "Failed to update booking status");
  }
};

  return (
    <div className="mt-3">
      <div className="card form-card ms-2 me-2 mb-5 shadow-lg" style={{ height: "45rem" }}>
        <div className="card-header custom-bg-text text-center bg-color" style={{ borderRadius: "1em", height: "50px" }}>
          <h2>Pending Bookings</h2>
        </div>
        <div className="card-body" style={{ overflowY: "auto" }}>
          <div className="table-responsive">
            <table className="table table-hover text-color text-center">
              <thead className="table-bordered border-color bg-color custom-bg-text">
                <tr>
                  <th>Booking Id</th>
                  <th>Property</th>
                  <th>Name</th>
                  <th>Location</th>
                  <th>Owner</th>
                  <th>Customer</th>
                  <th>Room Type</th>
                  <th>Room No</th>
                  <th>Amount (per Month)</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Total Stay (Months)</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td><b>{booking.bookingId}</b></td>
                    <td>
                      <img
                        src={`http://localhost:8080/api/property/${booking.property.image}`}
                        className="img-fluid"
                        alt="property"
                        style={{ maxWidth: "90px" }}
                      />
                    </td>
                    <td><b>{booking.property.name}</b></td>
                    <td><b>{booking.property.location.name}</b></td>
                    <td>
                      <Link to={`/user/owner/${booking.property.owner.id}/profile/detail`}>
                        <b>{booking.property.owner.firstName}</b>
                      </Link>
                    </td>
                    <td>
                      <Link to={`/user/owner/${booking.guest.id}/profile/detail`}>
                        <b>{booking.guest.firstName}</b>
                      </Link>
                    </td>
                    <td><b>{booking.roomType}</b></td>
                    <td>
                      <b>
                        {booking.roomType === "Private"
                          ? booking.roomDetail.roomNo
                          : `${booking.roomDetail.roomNo} - [${booking.bedDetail.bedNo}]`}
                      </b>
                    </td>
                    <td>
                      <b>
                        {booking.roomType === "Private"
                          ? booking.roomDetail.privateRoomPrice
                          : booking.roomDetail.sharedRoomOneBedPrice}
                      </b>
                    </td>
                    <td><b>{formatDateFromEpoch(booking.startDate)}</b></td>
                    <td><b>{formatDateFromEpoch(booking.endDate)}</b></td>
                    <td><b>{booking.totalStayMonth}</b></td>
                    <td>
                      <button
                        onClick={() => updateBookingStatus(
                          booking.id,
                          "APPROVED",
                          booking.bedDetail?.id,
                          booking.roomType,
                          booking.bedDetail?.bedNo
                        )}
                        className="btn btn-sm bg-success text-white ms-2"
                        
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => updateBookingStatus(booking.id, "REJECTED")}
                        className="btn btn-sm bg-danger text-white ms-2"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
};

export default ViewOwnerPendingPropertyBookings;