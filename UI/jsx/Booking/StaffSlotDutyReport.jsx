import React, { useEffect, useState } from 'react';
import { Form, Row, Col, Button, Table, Container, Pagination } from 'react-bootstrap';

export default function StaffSlotDutyReport() {
  const [filters, setFilters] = useState({ employee: '', date: '' });
  const [dropdowns, setDropdowns] = useState([]);
  const [results, setResults] = useState([]);
  const [timeLabels, setTimeLabels] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  useEffect(() => {
    (async () => {
      const query = `query {
        users { _id UserName }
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
        setDropdowns(json.data.users || []);
        setTimeLabels(json.data.times || []);
      } catch (err) {
        console.error('Error loading dropdowns:', err);
      }
    })();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleFilter = async (e) => {
    e.preventDefault();
    const query = `
      query($date: String, $employee: String) {
        BookingList(date: $date, employee: $employee, status: "APPROVED") {
          id
          Date
          AssignUser { UserName _id }
          StartTime
          EndTime
          WholeDay
        }
      }
    `;
    const variables = {
      date: filters.date || null,
      employee: filters.employee || null,
    };

    try {
      const res = await fetch('/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, variables }),
      });
      const json = await res.json();
      if (json.errors) throw new Error(json.errors[0].message);
      setResults(json.data.BookingList || []);
      setCurrentPage(1);
    } catch (err) {
      console.error('Filter error:', err);
    }
  };

  const getTimeLabel = (id) => {
    const match = timeLabels.find(t => t.id === Number(id));
    return match ? match.timeDetails : id;
  };

  const paginatedResults = results.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const totalPages = Math.ceil(results.length / pageSize);

  return (
    <Container style={{ background: 'white', padding: '25px', borderRadius: '10px', boxShadow: '0 2px 12px rgba(13,110,253,.3)' }}>
      <h2 className="mb-4">Staff Slot Duty Report</h2>
      <Form onSubmit={handleFilter} className="mb-4">
        <Row className="gx-3 gy-3 align-items-end">
          <Col md={4}>
            <Form.Group>
              <Form.Label style={{ fontWeight: 'bold' }}>Date</Form.Label>
              <Form.Control type="date" name="date" value={filters.date} onChange={handleChange} />
            </Form.Group>
          </Col>

          <Col md={4}>
            <Form.Group>
              <Form.Label style={{ fontWeight: 'bold' }}>Employee</Form.Label>
              <Form.Select style={{ height:42, borderRadius: 6}} name="employee" value={filters.employee} onChange={handleChange}>
                <option value="">All</option>
                {dropdowns.map(u => (
                  <option key={u._id} value={u._id}>{u.UserName}</option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>

          <Col md={4}>
            <Form.Group>
              <Form.Label style={{ visibility: 'hidden' }}>.</Form.Label>
              <Button
                type="submit"
                className="w-100 py-2"
                style={{ backgroundColor: '#f0ad4e', border: 'none', fontWeight: 'bold', fontSize: '1.1rem', height: 52 }}
              >
                <i className="bi bi-funnel-fill" /> Filter
              </Button>
            </Form.Group>
          </Col>
        </Row>
      </Form>

      <Table striped bordered hover>
        <thead style={{ backgroundColor: '#0d6efd', color: 'white' }}>
          <tr>
            <th>Name</th>
            <th>Date</th>
            <th>Duty</th>
          </tr>
        </thead>
        <tbody>
          {paginatedResults.length === 0 ? (
            <tr><td colSpan="3" className="text-center">No data found.</td></tr>
          ) : (
            paginatedResults.map((r, i) => (
              <tr key={i}>
                <td>{r.AssignUser?.UserName || '-'}</td>
                <td>{r.Date.slice(0, 10)}</td>
                <td>
                  {r.WholeDay ? 'Whole Day' : `${getTimeLabel(r.StartTime)} - ${getTimeLabel(r.EndTime)}`}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </Table>

      {totalPages > 1 && (
      <div style={{ textAlign: 'center', marginTop: 20 }}>
        <Button
          onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
          disabled={currentPage === 1}
          style={{
            backgroundColor: '#0d6efd',
            border: 'none',
            height: 42,
            borderRadius: 6,
            marginRight: 10,
            padding: '6px 16px',
            fontWeight: 'bold',
          }}
        >
          <i className="bi bi-arrow-left-square" /> Previous
        </Button>

        <span style={{ fontSize: 16 }}>Page {currentPage}</span>

        <Button
          onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
          disabled={currentPage === totalPages}
          style={{
            backgroundColor: '#0d6efd',
            border: 'none',
            height: 42,
            borderRadius: 6,
            marginLeft: 10,
            padding: '6px 16px',
            fontWeight: 'bold',
          }}
        >
          Next <i className="bi bi-arrow-right-square" />
        </Button>
      </div>
    )}

    </Container>
  );
}
