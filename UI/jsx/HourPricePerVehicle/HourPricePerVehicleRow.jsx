import React from 'react';
import { Button } from 'react-bootstrap';

const formatCAD = (value) =>
  new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

export default class HourPricePerVehicleRow extends React.Component {
  constructor(props) {
    super(props);
    this.handleEdit = this.handleEdit.bind(this);
    this.handleDelete = this.handleDelete.bind(this);
  }

  handleEdit() {
    this.props.onEdit?.(this.props.priceItem);
  }

  handleDelete() {
    this.props.onDelete?.(this.props.priceItem._id);
  }

  render() {
    const { priceItem, rowstyle, alternateRow } = this.props;
    const vehicleType = priceItem?.VehicleType ?? '';
    const price = formatCAD(priceItem?.Price);

    return (
      <tr className={alternateRow}>
        <td style={rowstyle}>{vehicleType}</td>
        <td style={rowstyle}>{price}</td>
        <td style={rowstyle}>
          <Button
            variant="success"
            className="mx-2"
            onClick={this.handleEdit}
            title="Edit price"
          >
            <i className="bi bi-pencil-fill" /> Edit
          </Button>

          <Button
            variant="danger"
            className="mx-2"
            onClick={this.handleDelete}
            title="Delete price"
          >
            <i className="bi bi-trash3-fill" /> Delete
          </Button>
        </td>
      </tr>
    );
  }
}
