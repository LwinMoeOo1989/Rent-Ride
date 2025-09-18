import React from 'react';
import { Form } from 'react-bootstrap';

function formatNumber(num) {
  return num != null ? num.toString() : '';
}

function parseNumber(str) {
  const num = parseInt(str, 10);
  return isNaN(num) ? null : num;
}

export default class NumInput extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      value: formatNumber(props.value),
    };

    this.handleChange = this.handleChange.bind(this);
    this.handleBlur = this.handleBlur.bind(this);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.value !== this.props.value) {
      this.setState({ value: formatNumber(this.props.value) });
    }
  }

  handleChange(e) {
    const newValue = e.target.value;
    if (/^\d*$/.test(newValue)) {
      this.setState({ value: newValue });
    }
  }

  handleBlur(e) {
    const { value } = this.state;
    const parsedValue = parseNumber(value);

    if (this.props.onChange) {
      this.props.onChange(e, parsedValue);
    }
  }

  render() {
    const { value } = this.state;
    const {
      name,
      placeholder,
      disabled,
      required,
      style,
      className = "form-control"
    } = this.props;

    return (
      <Form.Control
        type="text"
        style={{
          padding: '10px',
          border: '1px solid #ccc',
          borderRadius: '4px'
        }}
        name={name}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        onChange={this.handleChange}
        onBlur={this.handleBlur}

        className={className}
      />
    );
  }
}
