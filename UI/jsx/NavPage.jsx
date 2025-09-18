import React, { Component } from 'react';
import { Routes, Route, Link, Navigate } from 'react-router-dom';
import { Navbar, Nav, Container } from 'react-bootstrap';
import { jwtDecode } from 'jwt-decode';

/* — Users — */
import UserList from './User/UserList.jsx';
import UserCreate from './User/UserCreate.jsx';
import UserLogin from './User/UserLogin.jsx';
import UserRegister from './User/UserRegister.jsx';

/* — Bookings — */
import BookingList from './Booking/BookingList.jsx';
import BookingCreate from './Booking/BookingCreate.jsx';
import BookingCreateWrapper from './Booking/BookingCreateWrapper.jsx';

/* — End Destinations — */
import EndDestinationList from './EndDestination/EndDestinationList.jsx';
import EndDestinationCreate from './EndDestination/EndDestinationCreate.jsx';

/* — Hour Price Per Vehicle — */
import HourPricePerVehicleList from './HourPricePerVehicle/HourPricePerVehicleList.jsx';
import HourPricePerVehicleCreate from './HourPricePerVehicle/HourPricePerVehicleCreate.jsx';

import StaffSlotDutyReport from './Booking/StaffSlotDutyReport.jsx';


const NotFound = () => (
  <h1 style={{ textAlign: 'center', color: 'red', fontSize: 24, marginTop: 20 }}>
    Page Not Found
  </h1>
);

export default class NavPage extends Component {
  state = {
    /* Users */
    reloadUsers: false,
    selectedUser: null,
    /* Bookings */
    reloadBookings: false,
    selectedBooking: null,
    /* End Destinations */
    reloadDestinations: false,
    selectedDestination: null,
    /* Hour Price Per Vehicle */
    reloadHourPricePerVehicle: false,
    selectedHourPricePerVehicle: null,
    currentUser: null,
  };

  componentDidMount() {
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
  }

  componentDidUpdate(prevProps, prevState) {
    if (!prevState.currentUser && localStorage.getItem('token')) {
      try {
        const decoded = jwtDecode(localStorage.getItem('token'));
        this.setState({ currentUser: decoded });
      } catch (err) {
        localStorage.removeItem('token');
      }
    }
  }

  handleLogout = () => {
    localStorage.removeItem('token');
    this.setState({ currentUser: null });
    window.location.href = '/';
  };

  handleLoginSuccess = (user) => {
    this.setState({ currentUser: user });
  };

  /* — Users — */
  reloadUserList = () => this.setState(s => ({ reloadUsers: !s.reloadUsers }));
  setSelectedUser = (u) => this.setState({ selectedUser: u });

  /* — Bookings — */
  reloadBookingList = () => this.setState(s => ({ reloadBookings: !s.reloadBookings }));
  setSelectedBooking = (b) => this.setState({ selectedBooking: b });

  /* — End Destinations — */
  reloadDestinationList = () => this.setState(s => ({ reloadDestinations: !s.reloadDestinations }));
  setSelectedDestination = (d) => this.setState({ selectedDestination: d });

  /* — Hour Price Per Vehicle — */
  reloadHourPriceList = () => this.setState(s => ({ reloadHourPricePerVehicle: !s.reloadHourPricePerVehicle }));
  setSelectedHourPricePerVehicle = (d) => this.setState({ selectedHourPricePerVehicle: d });

  isAdmin = () => {
    const { currentUser } = this.state;
    return !!(currentUser && currentUser.UserType === 'Admin');
  };

  isAdminOrEmployee = () => {
    const { currentUser } = this.state;
    return !!(currentUser && (currentUser.UserType === 'Admin' || currentUser.UserType === 'Employee'));
  };

  render() {
    const {
      reloadUsers, selectedUser,
      reloadBookings, selectedBooking,
      reloadDestinations, selectedDestination,
      reloadHourPricePerVehicle, selectedHourPricePerVehicle,
      currentUser,
    } = this.state;

    return (
      <div style={{ minHeight: '100vh', fontFamily: 'Arial, sans-serif' }}>
        {/* ─── NAVBAR ─── */}
        <Navbar expand="lg" style={{ backgroundColor: '#06357a', marginBottom: 30 }}>
          <Container>
            <Navbar.Brand style={{ color: '#fff', fontWeight: 'bold', fontSize: 22 }}>
              <i className="bi bi-car-front-fill" style={{ marginRight: '10px', fontSize: '26px' }}></i>
              Rent Ride
            </Navbar.Brand>
            <Navbar.Toggle />
            <Navbar.Collapse className="justify-content-end">
              <Nav>
                {currentUser ? (
                  <>
                    {/* Admin: all links */}
                    {currentUser.UserType === 'Admin' && (
                      <>
                        <Nav.Link as={Link} to="/Users" style={navBtn}>
                          Users <i className="bi bi-people-fill" />
                        </Nav.Link>
                        <Nav.Link as={Link} to="/EndDestinations" style={navBtn}>
                          End Destinations <i className="bi bi-geo-alt-fill" />
                        </Nav.Link>
                        <Nav.Link as={Link} to="/HourPricePerVehicle" style={navBtn}>
                          Hour Price <i className="bi bi-currency-dollar" />
                        </Nav.Link>
                        <Nav.Link as={Link} to="/StaffSlotDutyReport" style={navBtn}>
                          StaffDutyReport <i className="bi bi-clipboard-data" />
                        </Nav.Link>
                        <Nav.Link as={Link} to="/Bookings" style={navBtn}>
                          Bookings <i className="bi bi-calendar-check-fill" />
                        </Nav.Link>
                      </>
                    )}

                    {/* Employee: same as Admin except Users hidden */}
                    {currentUser.UserType === 'Employee' && (
                      <>
                        <Nav.Link as={Link} to="/EndDestinations" style={navBtn}>
                          End Destinations <i className="bi bi-geo-alt-fill" />
                        </Nav.Link>
                        <Nav.Link as={Link} to="/HourPricePerVehicle" style={navBtn}>
                          Hour Price <i className="bi bi-currency-dollar" />
                        </Nav.Link>
                        <Nav.Link as={Link} to="/StaffSlotDutyReport" style={navBtn}>
                          StaffDutyReport <i className="bi bi-clipboard-data" />
                        </Nav.Link>
                        <Nav.Link as={Link} to="/Bookings" style={navBtn}>
                          Bookings <i className="bi bi-calendar-check-fill" />
                        </Nav.Link>
                      </>
                    )}

                    {/* Customer: only Bookings */}
                    {currentUser.UserType === 'Customer' && (
                      <Nav.Link as={Link} to="/Bookings" style={navBtn}>
                        Bookings <i className="bi bi-calendar-check-fill" />
                      </Nav.Link>
                    )}

                    {/* Login/Logout + Welcome (unchanged) */}
                    {currentUser ? (
                      <>
                        <Nav.Link
                          as={Link}
                          to="/Login"
                          style={navBtn}
                          onClick={this.handleLogout}
                        >
                          Logout <i className="bi bi-box-arrow-right" />
                        </Nav.Link>
                        <Navbar.Text style={{ color: '#fff', marginLeft: '10px' }}>
                          {currentUser.UserName}
                        </Navbar.Text>
                      </>
                    ) : (
                      <Nav.Link as={Link} to="/Login" style={navBtn}>
                        Login <i className="bi bi-box-arrow-in-right" />
                      </Nav.Link>
                    )}
                  </>
                ) : (
                  <>
                    {currentUser ? (
                      <Nav.Link
                        as={Link}
                        to="/Login"
                        style={navBtn}
                        onClick={this.handleLogout}
                      >
                        Logout <i className="bi bi-box-arrow-right" />
                      </Nav.Link>
                    ) : (
                      <Nav.Link as={Link} to="/Login" style={navBtn}>
                        Login <i className="bi bi-box-arrow-in-right" />
                      </Nav.Link>
                    )}
                  </>
                )}
              </Nav>
            </Navbar.Collapse>
          </Container>
        </Navbar>

        {/* ─── CONTENT ─── */}
        <div style={cardBox}>
          <Routes>
            {/* <Route path="/" element={<Navigate to="/Login" />} /> */}
            <Route path="/" element={<Navigate to={currentUser ? "/Bookings" : "/Login"} replace />} />

            {/* Users (Admin protected) */}
            <Route
              path="/Users"
              element={
                this.isAdmin() ? (
                  <UserList
                    reload={reloadUsers}
                    reloadUsers={this.reloadUserList}
                    selectedUser={selectedUser}
                    setSelectedUser={this.setSelectedUser}
                  />
                ) : (
                  <Navigate to="/Bookings" replace />
                )
              }
            />
            <Route
              path="/UserCreate"
              element={
                this.isAdmin() ? (
                  <UserCreate
                    reloadUsers={this.reloadUserList}
                    selectedUser={selectedUser}
                    setSelectedUser={this.setSelectedUser}
                  />
                ) : (
                  <Navigate to="/Bookings" replace />
                )
              }
            />
            <Route path="/Login" element={<UserLogin onLoginSuccess={this.handleLoginSuccess} />} />
            <Route path="/UserRegister" element={<UserRegister />} />

            {/* Bookings */}
            <Route
              path="/Bookings"
              element={
                <BookingList
                  currentUser={currentUser}  
                  reload={reloadBookings}
                  reloadBookings={this.reloadBookingList}
                  selectedBooking={selectedBooking}
                  setSelectedBooking={this.setSelectedBooking}
                />
              }
            />
            
            <Route path="/BookingCreate" element={<BookingCreateWrapper />} />
            <Route path="/BookingCreate/:id" element={<BookingCreateWrapper />} />

            {/* End Destinations (Admin or Employee protected) */}
            <Route
              path="/EndDestinations"
              element={
                this.isAdminOrEmployee() ? (
                  <EndDestinationList
                    reload={reloadDestinations}
                    setSelectedDestination={this.setSelectedDestination}
                  />
                ) : (
                  <Navigate to="/Bookings" replace />
                )
              }
            />
           {/* Create (no id) */}
           <Route
             path="/EndDestinationCreate"
             element={
               this.isAdminOrEmployee() ? (
                 <EndDestinationCreate
                   key="create"  // forces remount when switching from edit
                   selectedDestination={selectedDestination}
                   reloadDestinations={this.reloadDestinationList}
                   setSelectedDestination={this.setSelectedDestination}
                 />
               ) : (
                 <Navigate to="/Bookings" replace />
               )
             }
           />
           {/* Edit (with :id) */}
           <Route
             path="/EndDestinationCreate/:id"
             element={
               this.isAdminOrEmployee() ? (
                 <EndDestinationCreate
                   key="edit"    // different key to reset state
                   selectedDestination={selectedDestination}
                   reloadDestinations={this.reloadDestinationList}
                   setSelectedDestination={this.setSelectedDestination}
                 />
               ) : (
                 <Navigate to="/Bookings" replace />
               )
             }
           />
            {/* Hour Price Per Vehicle (Admin or Employee protected) */}
            <Route
              path="/HourPricePerVehicle"
              element={
                this.isAdminOrEmployee() ? (
                  <HourPricePerVehicleList
                    reload={reloadHourPricePerVehicle}
                    setSelectedHourPricePerVehicle={this.setSelectedHourPricePerVehicle}
                  />
                ) : (
                  <Navigate to="/Bookings" replace />
                )
              }
            />
            <Route
              path="/HourPricePerVehicleCreate"
              element={
                this.isAdminOrEmployee() ? (
                  <HourPricePerVehicleCreate
                    selectedHourPricePerVehicle={selectedHourPricePerVehicle}
                    reloadHourPricePerVehicle={this.reloadHourPriceList}
                    setSelectedHourPricePerVehicle={this.setSelectedHourPricePerVehicle}
                  />
                ) : (
                  <Navigate to="/Bookings" replace />
                )
              }
            />

            <Route
              path="/StaffSlotDutyReport"
              element={this.isAdminOrEmployee() ? <StaffSlotDutyReport /> : <Navigate to="/Bookings" replace />}
            />

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </div>
    );
  }
}

/* — styles — */
const navBtn = {
  color: '#fff',
  fontWeight: 'bold',
  border: '2px solid #fff',
  borderRadius: 5,
  padding: '5px 10px',
  marginLeft: 12,
  cursor: 'pointer',
};

const cardBox = {
  maxWidth: '80%',
  margin: '30px auto',
  padding: 20,
  backgroundColor: '#fff',
  boxShadow: '0 2px 12px rgba(13,110,253,.3)',
  border: '1px solid rgb(184,184,184)',
  borderRadius: 8,
};
