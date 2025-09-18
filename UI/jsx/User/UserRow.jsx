import React from 'react';
import { Button } from 'react-bootstrap';

export default class UserRow extends React.Component {
  constructor(props) {
    super(props);

    this.handleEdit   = this.handleEdit.bind(this);
    this.handleDelete = this.handleDelete.bind(this);
  }

  handleEdit()   { this.props.onEdit(this.props.user); }
  handleDelete() { this.props.onDelete(this.props.user._id); }

  render() {
    const { user, rowstyle, alternateRow } = this.props;

    return (
      <tr className={alternateRow}>
        <td style={rowstyle}>{user.UserName}</td>
        <td style={rowstyle}>{user.UserType}</td>
        <td style={rowstyle}>{user.UserEmail}</td>
        <td style={rowstyle}>{user.UserPhoneNumber}</td>
        <td style={rowstyle}>{user.Address}</td>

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
