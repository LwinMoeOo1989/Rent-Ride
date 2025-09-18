// BookingRow.jsx
import React from 'react';
import { Button } from 'react-bootstrap';

export default class BookingRow extends React.Component {
  constructor(props) {
    super(props);
    this.handleEdit   = this.handleEdit.bind(this);
    this.handleDelete = this.handleDelete.bind(this);
  }

  handleEdit()   { this.props.onEdit(this.props.booking); }
  handleDelete() { this.props.onDelete(this.props.booking.id); }

  render() {
    const { booking, rowstyle, alternateRow } = this.props;

    /* —— Helpers —— */
    const fmtPrice = booking.Price != null
      ? `$${Number(booking.Price).toFixed(2)}`
      : '—';

    return (
      <tr className={alternateRow}>
        <td style={rowstyle}>{booking.Date}</td>
        <td style={rowstyle}>{booking.Requestor?.UserName || '—'}</td>
        <td style={rowstyle}>{booking.AssignUser?.UserName || '—'}</td>
        <td style={rowstyle}>{booking.EndDestination?.Place || '—'}</td>
        <td style={rowstyle}>{booking.Status}</td>
        <td style={rowstyle}>{fmtPrice}</td>

        {/* Action buttons */}
        <td style={rowstyle}>
          <Button variant="success" className="mx-2" onClick={this.handleEdit}>
            <i className="bi bi-pencil-fill" /> Edit
          </Button>
          <Button variant="danger" className="mx-2" onClick={this.handleDelete}>
            <i className="bi bi-trash3-fill" /> Delete
          </Button>
        </td>
      </tr>
    );
  }
}
