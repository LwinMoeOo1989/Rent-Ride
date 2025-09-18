// UserFilter.jsx
import React, { useState, useEffect } from 'react';
import { Form, Row, Col, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export default function UserFilter({ onFilter }) {
  /* ───────────────────────────── State ───────────────────────────── */
  const [values, setValues] = useState({ search: '', userType: '' });
  const [userTypes, setUserTypes] = useState([]);

  /* ─────────────── Fetch dropdown data once (UserTypes) ──────────── */
  useEffect(() => {
    (async () => {
      const query = `query { UserDropdownData  { UserTypes } }`;
      try {
        const res = await fetch('/graphql', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query }),
        });
        const { data, errors } = await res.json();
        if (!errors) setUserTypes(data.UserDropdownData.UserTypes);
      } catch (err) {
        console.error('Error fetching user types:', err);
      }
    })();
  }, []);

  /* ─────────────────:::::::: Handlers :::::::::::::───────────────── */
  const handleChange = ({ target: { name, value } }) =>
    setValues((v) => ({ ...v, [name]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onFilter({
      search: values.search,
      userType: values.userType,
    });
  };

  /* ─────────────────────── Styling Helpers ───────────────────────── */
  const control = {
    fontSize: 14,
    padding: '5px 5px',
    color: '#000',
    height: 42,
    borderRadius: 6,
    border: '1px solid rgb(214,214,214)',
    marginRight: 20,
  };
  const label = { fontSize: 17, fontWeight: 'bold', marginBottom: 10 };

  /* ─────────────────────────── Render ────────────────────────────── */
  return (
    <Form onSubmit={handleSubmit} className="mb-4 px-3">
      <Row className="gx-3 gy-3 align-items-end">
        {/* ——— Search (name, email, phone) ——— */}
        <Col md={3}>
          <Form.Group>
            <Form.Label style={label}>Search</Form.Label>
            <Form.Control
              placeholder="User name / email / phone"
              name="search"
              value={values.search}
              onChange={handleChange}
              style={control}
            />
          </Form.Group>
        </Col>

        {/* ——— User Type ——— */}
        <Col md={3}>
          <Form.Group>
            <Form.Label style={label}>User Type</Form.Label>
            <Form.Select
              name="userType"
              value={values.userType}
              onChange={handleChange}
              style={control}
            >
              <option value="">All</option>
              {userTypes.map((ut) => (
                <option key={ut}>{ut}</option>
              ))}
            </Form.Select>
          </Form.Group>
        </Col>

        {/* ——— Submit ——— */}
        <Col md={2}>
          <Form.Group>
            <Form.Label style={{ visibility: 'hidden' }}>.</Form.Label>
            <Button
              type="submit"
              variant="primary"
              style={{
                width: '100%',
                padding: '12px 28px',
                fontSize: 18,
                fontWeight: 'bold',
                height: 52,
                color: '#ffffff',
                backgroundColor: '#ebae34',
                border: 'none',
              }}
            >
              <i className="bi bi-funnel-fill" /> &nbsp;Filter
            </Button>
          </Form.Group>
        </Col>
          {/* ——— Create User Button (NEW) ——— */}
        <Col md={2}>
          <Form.Group>
            <Form.Label style={{ visibility: 'hidden' }}>.</Form.Label>
            <Button
              as={Link}
              to="/UserCreate"
              variant="success"
              style={{
                width: '100%',
                padding: '12px 28px',
                fontSize: 18,
                fontWeight: 'bold',
                height: 52,
                color: '#ffffff',
              }}
            >
              <i className="bi bi-plus-lg" /> &nbsp;Create&nbsp;User
            </Button>
          </Form.Group>
          </Col>
      </Row>
    </Form>
  );
}
