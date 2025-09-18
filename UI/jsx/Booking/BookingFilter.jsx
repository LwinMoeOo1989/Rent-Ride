import React, { useEffect, useState } from 'react';
import { Form, Row, Col, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

/**
 * Props
 *   onFilter({ date, employee, status })
 *     – called when the user clicks **Filter**
 */
export default function BookingFilter({ onFilter, currentUser }) {
  const isCustomer = currentUser?.UserType === 'Customer';
  const [values, setValues] = useState({
    date: '',
    employee: '',
    status: '',
  });
  const [employees, setEmployees] = useState([]); // [{ _id, UserName }]

  /* ───────────── Fetch dropdown data once ─────────── */
  useEffect(() => {
    (async () => {
      if (isCustomer) {
        setEmployees([]);
        return;
      }
      const query = `
        query {
          users { _id UserName UserType }
        }
      `;
      try {
        const res = await fetch('/graphql', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query }),
        });
        const { data, errors } = await res.json();
        if (!errors && data?.users) {
          setEmployees(data.users.filter(u => u.UserType !== 'Customer'));
        }
      } catch (err) {
        console.error('Error fetching users:', err);
      }
    })();
  }, [isCustomer]);

  /* ───────────── Handlers ─────────── */
  const handleChange = ({ target: { name, value } }) =>
    setValues((v) => ({ ...v, [name]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onFilter({
      date: values.date,
      employee: isCustomer ? '' : values.employee,
      status: values.status,
    });
  };

  /* ───────────── Styling ─────────── */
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

  /* ───────────── Render ─────────── */
  return (
    <Form onSubmit={handleSubmit} className="mb-4 px-3">
      <Row className="gx-3 gy-3 align-items-end">
        {/* Date */}
        <Col md={3}>
          <Form.Group>
            <Form.Label style={label}>Date</Form.Label>
            <Form.Control
              type="date"
              name="date"
              value={values.date}
              onChange={handleChange}
              style={control}
            />
          </Form.Group>
        </Col>

        {/* Employee (hidden for Customers) */}
        {!isCustomer && (
          <Col md={3}>
            <Form.Group>
              <Form.Label style={label}>Employee</Form.Label>
              <Form.Select
                name="employee"
                value={values.employee}
                onChange={handleChange}
                style={control}
              >
                <option value="">All</option>
                {employees.map((e) => (
                  <option key={e._id} value={e._id}>
                    {e.UserName}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>
        )}

        {/* Status */}
        <Col md={2}>
          <Form.Group>
            <Form.Label style={label}>Status</Form.Label>
            <Form.Select
              name="status"
              value={values.status}
              onChange={handleChange}
              style={control}
            >
              <option value="">All</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </Form.Select>
          </Form.Group>
        </Col>

        {/* Filter Button */}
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

        {/* Create Booking Button */}
        <Col md={2}>
          <Form.Group>
            <Form.Label style={{ visibility: 'hidden' }}>.</Form.Label>
            <Button
              as={Link}
              to="/BookingCreate"
              variant="success"
              style={{
                width: '100%',
                padding: '12px 26px',
                fontSize: 18,
                fontWeight: 'bold',
                height: 52,
                color: '#ffffff',
              }}
            >
              <i className="bi bi-plus-lg" /> &nbsp;Create&nbsp;Booking
            </Button>
          </Form.Group>
        </Col>
      </Row>
    </Form>
  );
}
