// UserRegister.jsx
import React, { Component } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { Container, Form, Row, Col, Button, Card } from 'react-bootstrap';

export default class UserRegister extends Component {
  constructor(props) {
    super(props);
    this.state = {
      UserName: '',
      UserEmail: '',
      UserPhoneNumber: '',
      Password: '',
      Address: '',
      message: '',
      redirectToHome: false
    };
  }

  handleChange = (e) => {
    const { name, value } = e.target;
    this.setState({ [name]: value });
  };

  handleRegister = async (e) => {
    e.preventDefault();
    const { UserName, UserEmail, UserPhoneNumber, Password, Address } = this.state;

    const query = `
      mutation CreateUser($input: UserInputs!) {
        UserAdd(user: $input) {
          _id
          UserName
        }
      }
    `;

    const variables = {
      input: {
        UserName,
        UserEmail,
        UserPhoneNumber,
        Password,
        Address,
        UserType: "Customer"
      }
    };

    try {
      const res = await fetch('/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, variables }),
      });

      const { data, errors } = await res.json();
      if (errors) throw new Error(errors[0].message);

      this.setState({ message: "Registration successful", redirectToHome: true });
    } catch (err) {
      this.setState({ message: "Registration failed: " + err.message });
    }
  };

  render() {
    const { UserName, UserEmail, UserPhoneNumber, Password, Address, message, redirectToHome } = this.state;

    if (redirectToHome) return <Navigate to="/" />;

    return (
      <Container className="mt-4 d-flex justify-content-center">
        <Card className="w-100" style={{ maxWidth: '600px' }}>
          <Card.Header className="bg-primary text-white text-center">
            <h3>User Registration</h3>
          </Card.Header>
          <Card.Body>
            <Form onSubmit={this.handleRegister}>
              <Form.Group className="mb-3">
                <Form.Label>User Name</Form.Label>
                <Form.Control
                  name="UserName"
                  value={UserName}
                  onChange={this.handleChange}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Email</Form.Label>
                <Form.Control
                  type="email"
                  name="UserEmail"
                  value={UserEmail}
                  onChange={this.handleChange}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Phone Number</Form.Label>
                <Form.Control
                  name="UserPhoneNumber"
                  value={UserPhoneNumber}
                  onChange={this.handleChange}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Password</Form.Label>
                <Form.Control
                  type="password"
                  name="Password"
                  value={Password}
                  onChange={this.handleChange}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Address</Form.Label>
                <Form.Control
                  name="Address"
                  value={Address}
                  onChange={this.handleChange}
                  required
                />
              </Form.Group>

              <Button variant="primary" type="submit">Register</Button>
              {message && <p className="mt-3 text-danger">{message}</p>}
            </Form>
          </Card.Body>
        </Card>
      </Container>
    );
  }
}