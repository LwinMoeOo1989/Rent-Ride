import React from 'react';
import EndDestinationRow from './EndDestinationRow.jsx';
import Table from 'react-bootstrap/Table';

export default class EndDestinationTable extends React.Component {
  render() {
    const { destinations, onEdit, onDelete } = this.props;

    const rows = destinations
      ? destinations.map((destination, _idx) => (
          <EndDestinationRow
            key={destination._id}
            destination={destination}
            alternateRow={_idx % 2 ? 'table-blue-alt' : ''}
            rowstyle={{}}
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

        <Table striped bordered hover responsive style={{ borderColor: '#198754' }}>
          <thead style={{ backgroundColor: '#198754', color: '#fff' }}>
            <tr>
              <th>Place</th>
              <th>Price (CAD)</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>{rows}</tbody>
        </Table>
      </>
    );
  }
}
