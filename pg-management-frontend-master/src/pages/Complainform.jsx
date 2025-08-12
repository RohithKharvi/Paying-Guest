import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';

const ComplainForm = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    ownerEmailAddress: '',
    complainDescription: '',
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const guest = JSON.parse(sessionStorage.getItem('active-guest'));
      if (!guest) {
        navigate('/user/login');
        return;
      }

      const response = await axios.post('http://localhost:5000/api/complaint', {
        ...formData,
        userId: guest.id,
        propertyId: guest.propertyId // Assuming guest has propertyId
      });

      if (response.status === 201) {
        toast.success('Complaint submitted successfully!', {
          position: 'top-center',
          autoClose: 1000,
        });
        setFormData({
          username: '',
          email: '',
          ownerEmailAddress: '',
          complainDescription: '',
        });
        setTimeout(() => {
          navigate('/home'); // optional redirect after success
        }, 1000);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit complaint', {
        position: 'top-center',
        autoClose: 1000,
      });
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 mb-5">
      <div className="card shadow-lg p-4" style={{ width: "30rem" }}>
        <h3 className="text-center mb-4">Raise a Complaint</h3>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Username</label>
            <input
              type="text"
              className="form-control"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Owner Email Address</label>
            <input
              type="email"
              className="form-control"
              name="ownerEmailAddress"
              value={formData.ownerEmailAddress}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Complaint Description</label>
            <textarea
              className="form-control"
              name="complainDescription"
              value={formData.complainDescription}
              onChange={handleChange}
              rows="5"
              required
            ></textarea>
          </div>

          <button type="submit" className="btn bg-color custom-bg-text w-100">
            Submit Complaint
          </button>
        </form>
      </div>
      <ToastContainer />
    </div>
  );
};

export default ComplainForm;
