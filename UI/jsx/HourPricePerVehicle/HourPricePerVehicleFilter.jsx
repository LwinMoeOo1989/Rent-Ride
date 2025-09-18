import React, { useState, useEffect } from 'react';
import { Form, Row, Col, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export default function HourPricePerVehicleFilter({ onFilter }) {
  const [values, setValues] = useState({ search: '', vehicleType: '' });
  const [vehicleTypes, setVehicleTypes] = useState([]);
  const [loadingTypes, setLoadingTypes] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchTypes() {
      setLoadingTypes(true);
      try {
        const query = `query VehicleTypeDropdown { VehicleTypeDropdown }`;
        const res = await fetch('/graphql', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query }),
          signal: controller.signal,
        });
        const { data, errors } = await res.json();
        if (errors?.length) throw new Error(errors[0].message);

        const types = (data?.VehicleTypeDropdown ?? [])
          .filter(Boolean)
          .map(String);

        // sort case-insensitively, unique
        const seen = new Set();
        const sorted = types
          .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
          .filter((t) => {
            const key = t.toLowerCase();
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          });

        setVehicleTypes(sorted);
      } catch (e) {
        console.error('VehicleTypeDropdown fetch failed:', e);
        setVehicleTypes([]); // fallback
      } finally {
        setLoadingTypes(false);
      }
    }

    fetchTypes();
    return () => controller.abort();
  }, []);

  const handleChange = ({ target: { name, value } }) =>
    setValues((v) => ({ ...v, [name]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onFilter({ search: values.search, vehicleType: values.vehicleType });
  };

  const control = {
    fontSize: 14, padding: '5px 5px', color: '#000', height: 42,
    borderRadius: 6, border: '1px solid rgb(214,214,214)', marginRight: 20,
  };
  const label = { fontSize: 17, fontWeight: 'bold', marginBottom: 10 };

  return (
    <Form onSubmit={handleSubmit} className="mb-4 px-3">
      <Row className="gx-3 gy-3 align-items-end">
        <Col md={3}>
          <Form.Group>
            <Form.Label style={label}>Search</Form.Label>
            <Form.Control
              placeholder="Search by vehicle or price"
              name="search"
              value={values.search}
              onChange={handleChange}
              style={control}
            />
          </Form.Group>
        </Col>

        <Col md={3}>
          <Form.Group>
            <Form.Label style={label}>Vehicle Type</Form.Label>
            <Form.Select
              name="vehicleType"
              value={values.vehicleType}
              onChange={handleChange}
              style={control}
              disabled={loadingTypes}
            >
              <option value="">{loadingTypes ? 'Loading…' : 'All'}</option>
              {vehicleTypes.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </Form.Select>
          </Form.Group>
        </Col>

        <Col md={2}>
          <Form.Group>
            <Form.Label style={{ visibility: 'hidden' }}>.</Form.Label>
            <Button
              type="submit"
              variant="primary"
              style={{ width: '100%', padding: '12px 28px', fontSize: 18, fontWeight: 'bold', height: 52, color: '#fff', backgroundColor: '#ebae34', border: 'none' }}
            >
              <i className="bi bi-funnel-fill" /> &nbsp;Filter
            </Button>
          </Form.Group>
        </Col>

        <Col md={3}>
          <Form.Group>
            <Form.Label style={{ visibility: 'hidden' }}>.</Form.Label>
            <Button
              as={Link}
              to="/HourPricePerVehicleCreate"
              variant="success"
              style={{ width: '100%', padding: '12px 28px', fontSize: 18, fontWeight: 'bold', height: 52, color: '#fff' }}
            >
              <i className="bi bi-plus-lg" /> &nbsp;Create&nbsp;Price
            </Button>
          </Form.Group>
        </Col>
      </Row>
    </Form>
  );
}
