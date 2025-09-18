import React, { Component } from 'react';
import { Form, Button, Container, Card, Row, Col } from 'react-bootstrap';
import { Navigate } from 'react-router-dom';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

const withRouter = (Component) => (props) => {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();
  return <Component {...props} location={location} navigate={navigate} params={params} />;
};

class HourPricePerVehicleCreate extends Component {
  constructor(props) {
    super(props);
    this.state = {
      formData: {
        _id: '',
        VehicleType: '',
        Price: '',
      },
      redirectToList: false,
    };
  }

  componentDidMount() {
    const selected = this.props.location?.state?.item;
    if (selected) {
      this.setFormData(selected); // edit mode
    } else {
      this.setFormData({});       // create mode
    }
  }

  setFormData = (data = {}) => {
    this.setState({
      formData: {
        _id: data._id || '',
        VehicleType: data.VehicleType || '',
        Price: data.Price ?? '',
      },
    });
  };

  handleChange = (e) => {
    const { name, value } = e.target;
    this.setState((prev) => ({
      formData: { ...prev.formData, [name]: value },
    }));
  };

  handleSubmit = async (e) => {
    e.preventDefault();
    const { formData } = this.state;

    const payload = {
      VehicleType: (formData.VehicleType || '').trim(),
      Price: parseFloat(formData.Price),
    };

    if (!payload.VehicleType) {
      alert('Vehicle Type is required.');
      return;
    }
    if (!Number.isFinite(payload.Price) || payload.Price < 0) {
      alert('Price must be a non-negative number.');
      return;
    }

    const isUpdate = Boolean(formData._id);

    const query = isUpdate
      ? `
        mutation UpdateVehiclePrice($id: ID!, $data: VehiclePriceInput!) {
          VehiclePriceUpdate(id: $id, data: $data) {
            _id
            VehicleType
            Price
          }
        }
      `
      : `
        mutation AddVehiclePrice($data: VehiclePriceInput!) {
          VehiclePriceAdd(data: $data) {
            _id
            VehicleType
            Price
          }
        }
      `;

    const variables = isUpdate
      ? { id: formData._id, data: payload }
      : { data: payload };

    try {
      const response = await fetch('/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, variables }),
      });

      const result = await response.json();
      if (result.errors?.length) throw new Error(result.errors[0].message);

      alert(isUpdate ? 'Vehicle price updated!' : 'Vehicle price added!');
      this.setState({ redirectToList: true });
    } catch (err) {
      console.error(err);
      alert(`Error: ${err.message}`);
    }
  };

  handleClear = () => this.setFormData({});

  render() {
    const { formData, redirectToList } = this.state;
    const isEdit = Boolean(formData._id);

    if (redirectToList) return <Navigate to="/HourPricePerVehicle" />;

    return (
      <Container className="mt-4 d-flex justify-content-center">
        <Card className="w-100" style={{ maxWidth: '600px' }}>
          <Card.Header className="text-center bg-primary text-white">
            <h4>{isEdit ? 'Update Vehicle Price' : 'Add Vehicle Price'}</h4>
          </Card.Header>
          <Card.Body>
            <Form onSubmit={this.handleSubmit}>
              {/* Vehicle Type (disabled when editing) */}
              <Row className="mb-3">
                <Col md={12}>
                  <Form.Group>
                    <Form.Label>Vehicle Type</Form.Label>
                    <Form.Control
                      type="text"
                      name="VehicleType"
                      placeholder="e.g., Sedan, SUV, Truck, Premium..."
                      value={formData.VehicleType}
                      onChange={this.handleChange}
                      required
                      disabled={isEdit}   // <-- disabled in edit mode
                    />
                    {isEdit && (
                      <small className="text-muted">
                        Vehicle Type can’t be changed in edit mode.
                      </small>
                    )}
                  </Form.Group>
                </Col>
              </Row>

              {/* Price */}
              <Row className="mb-3">
                <Col md={12}>
                  <Form.Group>
                    <Form.Label>Price (in CAD/hour)</Form.Label>
                    <Form.Control
                      type="number"
                      step="0.01"
                      min="0"
                      name="Price"
                      value={formData.Price}
                      onChange={this.handleChange}
                      required
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row className="mt-4">
                <Col md={6}>
                  <Button type="submit" variant="primary" className="w-100">
                    {isEdit ? 'Update' : 'Create'}
                  </Button>
                </Col>
                <Col md={6}>
                  <Button type="button" variant="secondary" className="w-100" onClick={this.handleClear}>
                    Clear
                  </Button>
                </Col>
              </Row>
            </Form>
          </Card.Body>
        </Card>
      </Container>
    );
  }
}

export default withRouter(HourPricePerVehicleCreate);
