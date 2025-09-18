import React from 'react';
import HourPricePerVehicleRow from './HourPricePerVehicleRow.jsx';
import Table from 'react-bootstrap/Table';

export default class HourPricePerVehicleTable extends React.Component {
  render() {
    const { prices, onEdit, onDelete } = this.props;

    const hasRows = Array.isArray(prices) && prices.length > 0;

    const rows = hasRows
      ? prices.map((priceItem, idx) => (
          <HourPricePerVehicleRow
            key={priceItem._id}
            priceItem={priceItem}
            alternateRow={idx % 2 ? 'table-blue-alt' : ''}
            rowstyle={{}}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))
      : (
        <tr>
          <td colSpan={3} className="text-center text-muted" style={{ padding: '16px' }}>
            No vehicle prices found.
          </td>
        </tr>
      );

    return (
      <>
        {/* Alternate row background */}
        <style>{`
          .table-blue-alt {
            background-color: #e7f1ff !important;
          }
        `}</style>

        <Table striped bordered hover responsive style={{ borderColor: '#0d6efd' }}>
          {/* Hidden caption for screen readers */}
          <caption className="visually-hidden">Hourly price per vehicle table</caption>
          <thead style={{ backgroundColor: '#0d6efd', color: '#fff' }}>
            <tr>
              <th scope="col">Vehicle Type</th>
              <th scope="col">Price (CAD/hour)</th>
              <th scope="col">Action</th>
            </tr>
          </thead>
          <tbody>{rows}</tbody>
        </Table>
      </>
    );
  }
}
