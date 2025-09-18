// UserLogin.jsx
import React, { Component } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { Container, Form, Row, Col, Button, Card } from 'react-bootstrap';

export default class UserLogin extends Component {
  constructor(props) {
    super(props);
    this.state = {
      emailOrPhone: '',
      password: '',
      message: '',
      redirectToHome: false,
    };
  }

  handleChange = (e) => {
    const { name, value } = e.target;
    this.setState({ [name]: value });
  };

  handleLogin = async (e) => {
    e.preventDefault();
    const { emailOrPhone, password } = this.state;

    const query = `
      mutation Login($emailOrPhone: String!, $password: String!) {
        Login(emailOrPhone: $emailOrPhone, password: $password) {
          message
          token
          user {
            _id
            UserName
            UserType
          }
        }
      }
    `;

    const variables = { emailOrPhone, password };

    try {
      const res = await fetch('/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, variables }),
      });

      const { data, errors } = await res.json();
      if (errors) throw new Error(errors[0].message);

      if (data && data.Login) {
        localStorage.setItem('token', data.Login.token);
        if (this.props.onLoginSuccess) {
          this.props.onLoginSuccess(data.Login.user);
        }
        this.setState({ message: data.Login.message, redirectToHome: true });
      } else {
        throw new Error("Login failed: Invalid response from server.");
      }
    } catch (err) {
      console.error(err);
      this.setState({ message: 'Login failed: ' + err.message });
    }
  };

  render() {
    const { emailOrPhone, password, message, redirectToHome } = this.state;

    if (redirectToHome) return <Navigate to="/" />;

    return (
      <Container className="mt-4 d-flex justify-content-center">
        <Card className="w-100" style={{ maxWidth: '500px' }}>
          <Card.Header className="text-center bg-primary text-white">
            <h2>Login</h2>
          </Card.Header>
          <Card.Body>
            <Form onSubmit={this.handleLogin}>
              <Form.Group className="mb-3">
                <Form.Label>Email or Phone</Form.Label>
                <Form.Control
                  name="emailOrPhone"
                  value={emailOrPhone}
                  onChange={this.handleChange}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Password</Form.Label>
                <Form.Control
                  name="password"
                  type="password"
                  value={password}
                  onChange={this.handleChange}
                  required
                />
              </Form.Group>

              <div className="d-flex justify-content-between align-items-center">
                <Button type="submit" variant="success">
                  Login &nbsp; <i className="bi bi-box-arrow-in-right"></i>
                </Button>
              </div>

              {message && <p className="mt-3 text-danger">{message}</p>}
            </Form>
            <div className="text-center mt-3">
              <Link to="/UserRegister">Don't have an account? Register here</Link>
            </div>
          </Card.Body>
        </Card>
      </Container>
    );
  }
}
