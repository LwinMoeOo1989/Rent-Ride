// UserCreate.jsx
import React, { Component } from 'react';
import { Navigate } from 'react-router-dom';
import { Container, Form, Row, Col, Button, Card } from 'react-bootstrap';

export default class UserCreate extends Component {
  constructor(props) {
    super(props);
    this.state = {
      formData: {
        UserName: '',
        UserType: 'Customer', // Default type
        UserEmail: '',
        UserPhoneNumber: '',
        Password: '',
        Address: '',
      },
      dropdowns: { UserTypes: [] },
      redirectToList: false,
    };
  }

  /* ─────────────────────────────────────────────
   *  Lifecycle
   * ──────────────────────────────────────────── */
async componentDidMount() {
  await this.fetchDropdowns();
  if (this.props.selectedUser) this.setUserData(this.props.selectedUser);

}
componentDidUpdate(prevProps) {
  const prevUser = prevProps.selectedUser;
  const currUser = this.props.selectedUser;

  // Safely check if currUser is not null before comparing _id
  if (
    (prevUser == null && currUser != null) ||
    (prevUser?._id && currUser?._id && prevUser._id !== currUser._id)
  ) {
    this.setUserData(currUser);
    console.log('selectedUser in UserCreate →', currUser);
  }
}

  /* ─────────────────────────────────────────────
   *  Helpers
   * ──────────────────────────────────────────── */
  fetchDropdowns = async () => {
    const query = `query {
      UserDropdownData  { UserTypes }
    }`;
    try {
      const res = await fetch('/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });
      const { data, errors } = await res.json();
      if (!errors) this.setState({ dropdowns: data.UserDropdownData });
    } catch (err) {
      console.error('Error fetching dropdowns:', err);
    }
  };

setUserData = (u = {}) => {
  // Normalise the primary key to `id`
const _id = u._id ?? null;

  this.setState({
    formData: {
      // ----- copy API-editable fields -----
      UserName:        u.UserName        ?? '',
      UserType:        u.UserType        ?? '',
      UserEmail:       u.UserEmail       ?? '',
      UserPhoneNumber: u.UserPhoneNumber ?? '',
      Password:        '',                // never pre-fill
      Address:         u.Address         ?? '',
      // -----------------------------------
      _id,                // keep it inside formData so you can read it later
    },
  });
};

  handleChange = (e) => {
    const { name, value } = e.target;
    this.setState((s) => ({ formData: { ...s.formData, [name]: value } }));
  };

  /* ─────────────────────────────────────────────
   *  GraphQL calls
   * ──────────────────────────────────────────── */
  addUser = async (user) => {
    const query = `mutation UserAdd($user: UserInputs!) {
      UserAdd(user: $user) { _id }
    }`;
    return fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables: { user } }),
    }).then((r) => r.json());
  };

  updateUser = async (id, user) => {
    const query = `mutation UserUpdate($id: ID!, $user: UserInputs!) {
      UserUpdate(id: $id, user: $user) { _id }
    }`;
    return fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables: { id, user } }),
    }).then((r) => r.json());
  };

  /* ─────────────────────────────────────────────
   *  Form submit
   * ──────────────────────────────────────────── */
  handleSubmit = async (e) => {
  e.preventDefault();
  const { selectedUser, reloadUsers, setSelectedUser } = this.props;
  const { formData } = this.state;

  /* 1  keep ONLY the fields the API knows about */
  const user = {
    UserName:        formData.UserName.trim(),
    UserType:        formData.UserType,
    UserEmail:       formData.UserEmail.trim(),
    UserPhoneNumber: formData.UserPhoneNumber.trim(),
    Password:        formData.Password,  
    Address:         formData.Address?.trim() || '',
  };


  try {
    if (selectedUser?._id) {
      /* 2  UPDATE  – id goes in the path variable, not in the object */      
      const res = await this.updateUser(selectedUser._id, user);
      if (res.errors) throw new Error(res.errors[0].message);
      alert('User updated successfully!');
    } else {
      /* 3  CREATE  */
      const res = await this.addUser(user);
      if (res.errors) throw new Error(res.errors[0].message);
      alert('User added successfully!');
    }

    /* 4️⃣  housekeeping */
    reloadUsers?.();
    setSelectedUser?.(null);
    this.setState({ redirectToList: true });
  } catch (err) {
    console.error(err);
    alert(`Error: ${err.message}`);
  }
};


  handleBack = () => {
    this.props.setSelectedUser?.(null);
    this.setState({ redirectToList: true });
  };

  /* ─────────────────────────────────────────────
   *  Render
   * ──────────────────────────────────────────── */
  render() {
    const { formData, dropdowns, redirectToList } = this.state;
    const { selectedUser } = this.props;

    if (redirectToList) return <Navigate to="/Users" />;

    return (
      <Container className="mt-4 d-flex justify-content-center">
        <Card className="w-100" style={{ maxWidth: '650px' }}>
          <Card.Header className="text-center bg-primary text-white">
            <h2>{selectedUser ? 'Update User' : 'Add User'}</h2>
          </Card.Header>
          <Card.Body>
            <Form onSubmit={this.handleSubmit}>
              <Row>
                <Col md="6">
                  <Form.Group className="mb-3">
                    <Form.Label>User Name</Form.Label>
                    <Form.Control
                      name="UserName"
                      value={formData.UserName}
                      onChange={this.handleChange}
                      disabled={!!selectedUser}
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Email</Form.Label>
                    <Form.Control
                      name="UserEmail"
                      type="email"
                      value={formData.UserEmail}
                      onChange={this.handleChange}
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Phone Number</Form.Label>
                    <Form.Control
                      name="UserPhoneNumber"
                      value={formData.UserPhoneNumber}
                      onChange={this.handleChange}
                      required
                    />
                  </Form.Group>
                </Col>

                <Col md="6">
                 <Form.Group className="mb-3">
                  <Form.Label>User Type</Form.Label>
                  <Form.Select
                    name="UserType"
                   value={formData.UserType}            // ← control it
                    onChange={this.handleChange}
                    className="w-100 py-2"
                   required
                  >
                     <option value="">Select …</option>
                      {dropdowns.UserTypes.map((t) => (
                        <option key={t} value={t}>{t}</option>   // ← explicit value
                      ))}
                    </Form.Select>
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Password</Form.Label>
                    <Form.Control
                      name="Password"
                      type="password"
                      value={formData.Password}
                      onChange={this.handleChange}
                      placeholder={selectedUser ? 'Leave blank to keep unchanged' : ''}
                      required={!selectedUser}
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Address</Form.Label>
                    <Form.Control
                      name="Address"
                      as="textarea"
                      rows={3}
                      value={formData.Address}
                      onChange={this.handleChange}
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row className="mt-2">
                <Col md="6">
                  <Button type="submit" variant="primary">
                    {selectedUser ? 'Update User' : 'Add User'} &nbsp;
                    <i className="bi bi-person-plus"></i>
                  </Button>
                </Col>
                <Col md="6">
                  <Button variant="secondary" onClick={this.handleBack}>
                    <i className="bi bi-arrow-left-square"></i>&nbsp; Back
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
