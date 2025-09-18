import React from 'react';
import { Form } from 'react-bootstrap';

export default class DateInput extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      value: props.value || '',
    };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.value !== this.props.value) {
      this.setState({ value: this.props.value || '' });
    }
  }

  handleChange = (e) => {
    const newValue = e.target.value;
    this.setState({ value: newValue });

    if (this.props.onChange) {
      this.props.onChange(e); // pass the full event
    }
  };

  render() {
    const { name, required, disabled } = this.props;
    const { value } = this.state;

    return (
      <Form.Control
        type="date"
        name={name}
        value={value}
        onChange={this.handleChange}
        required={required}
        disabled={disabled}
        style={{
          width: '100%',
          padding: '10px',
          border: '1px solid #ccc',
          borderRadius: '4px'
        }}
      />
    );
  }
}
