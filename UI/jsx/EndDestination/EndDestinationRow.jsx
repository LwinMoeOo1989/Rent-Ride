import React from 'react';
import { Button } from 'react-bootstrap';

export default class EndDestinationRow extends React.Component {
  constructor(props) {
    super(props);
    this.handleEdit = this.handleEdit.bind(this);
    this.handleDelete = this.handleDelete.bind(this);
  }

  handleEdit() {
    this.props.onEdit(this.props.destination);
  }

  handleDelete() {
    this.props.onDelete(this.props.destination._id);
  }

  render() {
    const { destination, rowstyle, alternateRow } = this.props;

    return (
      <tr className={alternateRow}>
        <td style={rowstyle}>{destination.Place}</td>
        <td style={rowstyle}>${destination.Price.toFixed(2)}</td>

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
