// BookingTable.jsx
import React from 'react';
import BookingRow from './BookingRow.jsx';
import Table from 'react-bootstrap/Table';

export default class BookingTable extends React.Component {
  render() {
    const { bookings, onView, onEdit, onDelete } = this.props;

    const rows = bookings
      ? bookings.map((bk, idx) => (
          <BookingRow
            key={bk.id}                            // adjust if your primary key differs
            booking={bk}
            alternateRow={idx % 2 ? 'table-blue-alt' : ''}
            rowstyle={{}}                          // pass custom cell style here
            onView={onView}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))
      : null;

    return (
      <>
        {/* Alternate row background (same palette you used before) */}
        <style>{`
          .table-blue-alt {
            background-color: #e7f1ff !important;
          }
        `}</style>

        <Table striped bordered hover responsive style={{ borderColor: '#0d6efd' }}>
          <thead style={{ backgroundColor: '#0d6efd', color: '#fff' }}>
            <tr>
              <th>Date</th>
              <th>Requestor</th>
              <th>Employee</th>
              <th>Destination</th>
              <th>Status</th>
              <th>Price ($)</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>{rows}</tbody>
        </Table>
      </>
    );
  }
}
