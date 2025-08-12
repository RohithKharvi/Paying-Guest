import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import { Link } from "react-router-dom";
import { Button, Modal } from "react-bootstrap";

const ViewGuestApprovedPropertyBookings = () => {
  const [showModal, setShowModal] = useState(false);
  const [payments, setPayments] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const owner = JSON.parse(sessionStorage.getItem("active-owner"));
  const owner_jwtToken = sessionStorage.getItem("owner-jwtToken");
  const navigate = useNavigate();

  useEffect(() => {
    const getBookings = async () => {
      try {
        const res = await retrieveBookings();
        if (res) {
          setBookings(res.bookings);
        }
      } catch (error) {
        toast.error("Failed to load approved bookings");
        console.error("Error fetching bookings:", error);
      } finally {
        setLoading(false);
      }
    };

    getBookings();
  }, []);

  const retrieveBookings = async () => {
    try {
      const response = await axios.get(
        `http://localhost:8080/api/property/booking/fetch/approved/owner-wise?ownerId=${owner.id}`,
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
    if (!epochTime) return "-";
    const date = new Date(Number(epochTime));
    return date.toLocaleString();
  };

  const showPaymentDetailViewModal = (payments) => {
    setPayments(payments || []);
    setShowModal(true);
  };

  const handleClose = () => setShowModal(false);

  if (loading) {
    return (
      <div className="d-flex justify-content-center mt-5">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-3">
      <div className="card form-card ms-2 me-2 mb-5 shadow-lg" style={{ height: "45rem" }}>
        <div className="card-header custom-bg-text text-center bg-color" style={{ borderRadius: "1em", height: "50px" }}>
          <h2>Approved Bookings</h2>
        </div>
        <div className="card-body" style={{ overflowY: "auto" }}>
          {bookings.length === 0 ? (
            <div className="text-center mt-5">
              <h4>No approved bookings found</h4>
            </div>
          ) : (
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
                    <th>Payments</th>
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
                            : `${booking.roomDetail.roomNo} - [${booking.bedDetail?.bedNo || "N/A"}]`}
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
                          onClick={() => showPaymentDetailViewModal(booking.payments)}
                          className="btn btn-sm bg-success text-white ms-2"
                          disabled={!booking.payments || booking.payments.length === 0}
                        >
                          Payments
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Modal show={showModal} onHide={handleClose} size="lg">
        <Modal.Header closeButton className="bg-color custom-bg-text">
          <Modal.Title>Payment Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="table-responsive">
            <table className="table table-hover text-color text-center">
              <thead className="table-bordered border-color bg-color custom-bg-text">
                <tr>
                  <th>Month</th>
                  <th>Amount</th>
                  <th>Payment Type</th>
                  <th>Payment Id</th>
                  <th>Payment Time</th>
                  <th>Payment Status</th>
                </tr>
              </thead>
              <tbody>
                {payments.length > 0 ? (
                  payments.map((payment) => (
                    <tr key={payment.id}>
                      <td><b>{payment.forMonth}</b></td>
                      <td><b>{payment.amountPaid}</b></td>
                      <td><b>{payment.paymentType}</b></td>
                      <td><b>{payment.paymentId || "-"}</b></td>
                      <td><b>{formatDateFromEpoch(payment.paymentTime)}</b></td>
                      <td><b>{payment.status}</b></td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center">
                      No payment details available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
      <ToastContainer />
    </div>
  );
};

export default ViewGuestApprovedPropertyBookings;