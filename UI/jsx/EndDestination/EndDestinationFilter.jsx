import React, { useState, useEffect } from 'react';
import { Form, Row, Col, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export default function EndDestinationFilter({ onFilter }) {
  /* ───────────────────────────── State ───────────────────────────── */
  const [values, setValues] = useState({ search: '', place: '' });
  const [places, setPlaces] = useState([]);

  /* ─────────────── Load dropdown data once ─────────────── */
  useEffect(() => {
    const citiesInOntario = [
      'Toronto', 'Ottawa', 'Mississauga', 'Brampton', 'Hamilton', 'London',
      'Markham', 'Vaughan', 'Kitchener', 'Windsor', 'Richmond Hill', 'Oakville',
      'Burlington', 'Greater Sudbury', 'Oshawa', 'Barrie', 'St. Catharines',
      'Cambridge', 'Kingston', 'Guelph', 'Thunder Bay', 'Waterloo', 'Whitby',
      'Ajax', 'Milton', 'Niagara Falls', 'Newmarket', 'Peterborough',
      'Brantford', 'Chatham-Kent', 'Clarington', 'Pickering', 'Sarnia',
      'Belleville', 'North Bay', 'Cornwall', 'Aurora', 'Welland', 'Timmins',
      'Orillia', 'Stratford', 'Woodstock', 'St. Thomas', 'Owen Sound',
      'Cobourg', 'Innisfil', 'Leamington', 'Midland'
    ];
    setPlaces(citiesInOntario);
  }, []);

  /* ───────────────────────────── Handlers ───────────────────────────── */
  const handleChange = ({ target: { name, value } }) =>
    setValues((v) => ({ ...v, [name]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onFilter({
      search: values.search,
      place: values.place,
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

  /* ───────────────────────────── Render ───────────────────────────── */
  return (
    <Form onSubmit={handleSubmit} className="mb-4 px-3">
      <Row className="gx-3 gy-3 align-items-end">
        {/* ——— Search field ——— */}
        <Col md={3}>
          <Form.Group>
            <Form.Label style={label}>Search</Form.Label>
            <Form.Control
              placeholder="Search by place or price"
              name="search"
              value={values.search}
              onChange={handleChange}
              style={control}
            />
          </Form.Group>
        </Col>

        {/* ——— Place dropdown ——— */}
        <Col md={3}>
          <Form.Group>
            <Form.Label style={label}>Place</Form.Label>
            <Form.Select
              name="place"
              value={values.place}
              onChange={handleChange}
              style={control}
            >
              <option value="">All</option>
              {places.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </Form.Select>
          </Form.Group>
        </Col>

        {/* ——— Submit Button ——— */}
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

        {/* ——— Create End Destination Button ——— */}
        <Col md={3}>
          <Form.Group>
            <Form.Label style={{ visibility: 'hidden' }}>.</Form.Label>
            <Button
              as={Link}
              to="/EndDestinationCreate"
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
              <i className="bi bi-plus-lg" /> &nbsp;Create&nbsp;Destination
            </Button>
          </Form.Group>
        </Col>
      </Row>
    </Form>
  );
}
