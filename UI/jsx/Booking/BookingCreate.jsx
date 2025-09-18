import React, { Component } from 'react';
import { Navigate } from 'react-router-dom';
import { Container, Form, Row, Col, Button, Card } from 'react-bootstrap';
import { jwtDecode } from 'jwt-decode';

export default class BookingCreate extends Component {
  constructor(props) {
    super(props);
    this.state = {
      formData: {
        Date: '',
        Requestor: '',
        EndDestinationID: '',
        Description: '',
        StartTime: '',
        EndTime: '',
        WholeDay: false,
        VehicleType: 'Normal',
        AssignUser: '',
        Approver: '',
        Status: 'PENDING',
        Price: '',
      },
      dropdowns: {
        VehicleTypes: [],
        Statuses: [],
        Destinations: [],
        Users: [],
        Times: [],
      },
      redirectToList: false,
      currentUser: null,
    };
  }

  async componentDidMount() {

   const token = localStorage.getItem('token');
       if (token) {
         try {
           const decoded = jwtDecode(token);
           console.log('Decoded token:', decoded);
           this.setState({ currentUser: decoded });
         } catch (err) {
           console.error('Invalid token', err);
           localStorage.removeItem('token');
         }
       }

    const { myparm, selectedBooking } = this.props;
    await this.fetchDropdowns();
    const bookingId = selectedBooking?.id || myparm?.id;
    if (bookingId) {
      await this.fetchFullBookingById(bookingId);
    }
  }

  async componentDidUpdate(prevProps) {
    const currentId = this.props.selectedBooking?.id || this.props.myparm?.id;
    const prevId = prevProps.selectedBooking?.id || prevProps.myparm?.id;
    if (currentId && currentId !== prevId) {
      await this.fetchDropdowns();
      await this.fetchFullBookingById(currentId);
    }
  }

  fetchFullBookingById = async (id) => {
    const query = `
      query {
        BookingList {
          id
          Date
          Requestor { UserName _id }
          AssignUser { UserName _id }
          EndDestination { Place _id }
          Description
          StartTime
          EndTime
          WholeDay
          VehicleType
          Status
          Approver
          Price
        }
      }
    `;
    try {
      const res = await fetch('/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });
      const json = await res.json();
      if (json.errors) throw new Error(json.errors[0].message);
      const booking = json.data.BookingList.find((b) => b.id === id);
      if (booking) {
        this.setBookingData(booking);
      } else {
        console.warn("Booking not found.");
      }
    } catch (err) {
      console.error("Failed to load booking:", err);
    }
  };

  fetchDropdowns = async () => {
    const query = `
      query {
        BookingDropdownData { VehicleTypes Statuses }
        endDestinations { _id Place }
        users { _id UserName UserType }
        times { id timeDetails }
      }`;

    try {
      const res = await fetch('/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });
      const json = await res.json();
      if (json.errors) throw new Error(json.errors[0].message);

      const data = json.data;
      this.setState({
        dropdowns: {
          VehicleTypes: data.BookingDropdownData?.VehicleTypes || [],
          Statuses: data.BookingDropdownData?.Statuses || [],
          Destinations: data.endDestinations || [],
          Users: data.users || [],
          Times: data.times || [],
        },
      });
    } catch (err) {
      console.error('Error fetching dropdowns:', err);
    }
  };

  setBookingData = (booking) => {
    const { dropdowns } = this.state;

    const getId = (val, type) => {
      if (!val) return '';
      if (typeof val === 'object') return val._id || val.id || '';
      if (typeof val === 'string') {
        if (type === 'User') {
          const user = dropdowns.Users.find((u) => u.UserName === val);
          return user ? user._id : '';
        } else if (type === 'Destination') {
          const dest = dropdowns.Destinations.find((d) => d.Place === val);
          return dest ? dest._id : '';
        }
      }
      return '';
    };

    const timeId = (timeValue) => {
      if (!timeValue) return '';
      const time = this.state.dropdowns.Times.find(
        (t) =>
          t.id === timeValue || 
          t.timeDetails === timeValue || 
          String(t.id) === String(timeValue)
      );
      return time ? String(time.id) : '';
    };

    const formData = {
      Date: booking.Date || '',
      Requestor: getId(booking.Requestor, 'User'),
      AssignUser: getId(booking.AssignUser, 'User'),
      EndDestinationID: getId(booking.EndDestination, 'Destination'),
      Description: booking.Description || '',
      StartTime: timeId(booking.StartTime, dropdowns.Times),
      EndTime: timeId(booking.EndTime, dropdowns.Times),
      WholeDay: booking.WholeDay === true || booking.WholeDay === 'true',
      VehicleType: booking.VehicleType || 'Normal',
      Status: booking.Status || 'PENDING',
      Approver: booking.Approver || '',
      Price: booking.Price || '',
    };

    this.setState({ formData });
  };

  handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    this.setState((prev) => ({
      formData: {
        ...prev.formData,
        [name]: type === 'checkbox' ? checked : value,
      },
    }));
  };
  
handleSubmit = async (e) => {
  e.preventDefault();
  const { formData } = this.state;
  const bookingId = this.props.myparm?.id;

  // Time validation
  if (!formData.WholeDay) {
    const start = Number(formData.StartTime);
    const end = Number(formData.EndTime);

    if (start === end) {
      this.setState({ error: 'Start Time and End Time cannot be the same.' });
      return;
    }

    if (end < start) {
      this.setState({ error: 'End Time must be after Start Time.' });
      return;
    }
  }

  // Dropdown validation
  if (
    !formData.Requestor ||
    !formData.EndDestinationID ||
    (!formData.WholeDay && (!formData.StartTime || !formData.EndTime))
  ) {
    this.setState({ error: 'Please fill in all required dropdown fields.' });
    return;
  }

  this.setState({ error: null }); // Clear previous error

  const payload = {
    ...formData,
    Price: formData.Price ? Number(formData.Price) : 0,
  };

  try {
    const isEdit = Boolean(bookingId);

    const mutation = isEdit
      ? `mutation BookingUpdate($id: ID!, $booking: BookingInputs!) {
          BookingUpdate(id: $id, booking: $booking) { id }
        }`
      : `mutation BookingAdd($booking: BookingInputs!) {
          BookingAdd(booking: $booking) { id }
        }`;

    const variables = isEdit
      ? { id: bookingId, booking: payload }
      : { booking: payload };

    const res = await fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: mutation, variables }),
    });

    const json = await res.json();
    if (json.errors) throw new Error(json.errors[0].message);

    alert(isEdit ? 'Booking updated successfully!' : 'Booking added successfully!');
    this.props.reloadBookings?.();
    this.props.setSelectedBooking?.(null);
    this.setState({ redirectToList: true });
  } catch (err) {
    console.error(err);
    alert(`Error: ${err.message}`);
  }
};

  handleBack = () => {
    this.props.setSelectedBooking?.(null);
    this.setState({ redirectToList: true });
  };

  getTomorrowDate = () => {
    const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const year = tomorrow.getFullYear();
  const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const day = String(tomorrow.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
  };

  render() {
    const { formData, dropdowns, redirectToList } = this.state;
    const { selectedBooking } = this.props;
    if (redirectToList) return <Navigate to="/Bookings" />;

    return (
      <Container className="mt-4 d-flex justify-content-center">
        <Card className="w-100" style={{ maxWidth: '650px' }}>
          <Card.Header className="text-center bg-primary text-white">
            <h2>{this.props.myparm?.id ? 'Update Booking' : 'Add Booking'}</h2>
          </Card.Header>
          <Card.Body>
            <Form onSubmit={this.handleSubmit}>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Date</Form.Label>
                    <Form.Control
                      type="date"
                      name="Date"
                      value={formData.Date}
                      onChange={this.handleChange}
                      min={this.getTomorrowDate()}
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Requestor</Form.Label>
                    <Form.Select
                      name="Requestor"
                      value={String(formData.Requestor)}
                      onChange={this.handleChange}
                      required
                      className="w-100"
                    >
                      <option value="">Select …</option>
                      {dropdowns.Users.map((u) => (
                        <option key={u._id} value={String(u._id)}>{u.UserName}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>End Destination</Form.Label>
                    <Form.Select
                      name="EndDestinationID"
                      value={String(formData.EndDestinationID)}
                      onChange={this.handleChange}
                      required
                      className="w-100"
                    >
                      <option value="">Select …</option>
                      {dropdowns.Destinations.map((d) => (
                        <option key={d._id} value={String(d._id)}>{d.Place}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Description</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      name="Description"
                      value={formData.Description}
                      onChange={this.handleChange}
                    />
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Start Time</Form.Label>
                    <Form.Select
                      name="StartTime"
                      value={String(formData.StartTime)}
                      onChange={this.handleChange}
                      disabled={formData.WholeDay}
                      required
                      className="w-100"
                    >
                      <option value="">Select …</option>
                      {dropdowns.Times.map((t) => (
                        <option key={t.id} value={String(t.id)}>{t.timeDetails}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>End Time</Form.Label>
                    <Form.Select
                      name="EndTime"
                      value={String(formData.EndTime)}
                      onChange={this.handleChange}
                      disabled={formData.WholeDay}
                      required
                      className="w-100"
                    >
                      <option value="">Select …</option>
                      {dropdowns.Times.map((t) => (
                        <option key={t.id} value={String(t.id)}>{t.timeDetails}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>

                  <Form.Group className="mb-3 d-flex align-items-center">
                    <Form.Check
                      type="checkbox"
                      id="wholeDayCheck"
                      name="WholeDay"
                      checked={formData.WholeDay}
                      onChange={this.handleChange}
                    />
                    <Form.Label htmlFor="wholeDayCheck" className="mb-0">Whole Day</Form.Label>
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Vehicle Type</Form.Label>
                    <Form.Select
                      name="VehicleType"
                      value={formData.VehicleType}
                      onChange={this.handleChange}
                      className="w-100"
                    >
                      {dropdowns.VehicleTypes.map((v) => (
                        <option key={v} value={v}>{v}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Assign User</Form.Label>
                    <Form.Select
                      name="AssignUser"
                      value={String(formData.AssignUser)}
                      onChange={this.handleChange}
                      className="w-100"
                    >
                      <option value="">— None —</option>
                      {dropdowns.Users
                        .filter((u) => u.UserType !== 'Customer')
                        .map((u) => (
                          <option key={u._id} value={String(u._id)}>
                            {u.UserName}
                          </option>
                        ))}
                    </Form.Select>
                  </Form.Group>

                 <Form.Group className="mb-3">
                  <Form.Label>Status</Form.Label>
                  <Form.Select
                    name="Status"
                    value={formData.Status}
                    onChange={this.handleChange}
                    className="w-100"
                    disabled={this.state.currentUser?.UserType !== 'Admin'}
                  >
                    {dropdowns.Statuses.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </Form.Select>
                </Form.Group>


                  <Form.Group className="mb-3">
                    <Form.Label>Price ($)</Form.Label>
                    <Form.Control
                      type="number"
                      name="Price"
                      value={formData.Price}
                      onChange={this.handleChange}
                      step="0.01"
                      min="0"
                      disabled
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row className="mt-2">
                <Col md="6">
                  <Button type="submit" variant="success">
                    {this.props.myparm?.id ? 'Update Booking' : 'Add Booking'} &nbsp;
                    <i className="bi bi-calendar-plus" />
                  </Button>
                </Col>
                <Col md="6">
                  <Button variant="secondary" onClick={this.handleBack}>
                    <i className="bi bi-arrow-left-square" /> &nbsp;Back
                  </Button>
                </Col>
              </Row>
            </Form>
          </Card.Body>
        </Card>
      </Container>
    );
  }
}