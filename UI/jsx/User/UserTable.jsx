// UserTable.jsx
import React from 'react';
import UserRow from './UserRow.jsx';
import Table from 'react-bootstrap/Table';

export default class UserTable extends React.Component {
  render() {
    const { users, onView, onEdit, onDelete } = this.props;

    const rows = users
      ? users.map((user, _idx) => (
          <UserRow
            key={user._id}
            user={user}
            alternateRow={_idx % 2 ? 'table-blue-alt' : ''}
            rowstyle={{}}             // you can pass custom cell style here
            onView={onView}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))
      : null;

    return (
      <>
        {/* Alternate row background */}
        <style>{`
          .table-blue-alt {
            background-color: #e7f1ff !important;
          }
        `}</style>

        <Table striped bordered hover responsive style={{ borderColor: '#0d6efd' }}>
          <thead style={{ backgroundColor: '#0d6efd', color: '#fff' }}>
            <tr>
              <th>User Name</th>
              <th>User Type</th>
              <th>Email</th>
              <th>Phone Number</th>
              <th>Address</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>{rows}</tbody>
        </Table>
      </>
    );
  }
}
