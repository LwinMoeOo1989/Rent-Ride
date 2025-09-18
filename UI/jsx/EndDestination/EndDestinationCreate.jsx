import React, { Component } from 'react';
import { Form, Button, Container, Card, Row, Col } from 'react-bootstrap';
import { Navigate, useNavigate, useLocation, useParams } from 'react-router-dom';

function withRouter(Component) {
  return (props) => {
    const navigate = useNavigate();
       const location = useLocation();
    const params = useParams();
    return <Component {...props} navigate={navigate} myloc={location} myparm={params} />;
  };
}
class EndDestinationCreate extends Component {
  constructor(props) {
    super(props);
    this.state = {
      formData: {
        EndDestinationID: '',
        Place: '',
        Price: '',
      },
      citiesInOntario: [],
      redirectToList: false,
    };
  }
fetchById = async (id) => {
  try {
    // reuse your existing list query
    const query = `
      query EndDestinationList($search: String, $place: String, $limit: Int, $offset: Int) {
        EndDestinationList(search: $search, place: $place, limit: $limit, offset: $offset) {
          _id
          Place
          Price
        }
      }
    `;

    // pull a "big enough" page; adjust if your dataset can exceed this
    const variables = { search: "", place: "", limit: 500, offset: 0 };

    const res = await fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables, operationName: 'EndDestinationList' }),
    });

    const { data, errors } = await res.json();
    if (errors) throw new Error(errors[0].message);

    const all = data?.EndDestinationList ?? [];
    const match = all.find(d => String(d._id) === String(id));

    if (!match) {
      alert('Destination not found.');
      // keep the form blank so user can’t accidentally update
      this.setFormData({});
      return;
    }

    this.setFormData(match);
  } catch (e) {
    console.error(e);
    alert('Error loading destination: ' + e.message);
    this.setFormData({});
  }
};


componentDidMount() {
  this.loadCityDropdown();
  const id = this.props.myparm?.id;   // from /EndDestinationCreate/:id
  if (id) {
    this.fetchById(id);               // load data for edit
  } else {
    this.setFormData({});             // force blank form for create
  }
}

componentDidUpdate(prevProps) {
  const prevId = prevProps.myparm?.id;
  const currId = this.props.myparm?.id;
  if (prevId !== currId) {
    if (currId) this.fetchById(currId);
    else this.setFormData({});        // switched to create — clear it
  }
}

  setFormData = (data = {}) => {
    this.setState({
      formData: {
        EndDestinationID: data._id || '',
        Place: data.Place || '',
        Price: data.Price || '',
      },
    });
  };

  loadCityDropdown = () => {
    const citiesInOntario = [
      'Toronto', 'Ottawa', 'Mississauga', 'Brampton', 'Hamilton', 'London',
      'Markham', 'Vaughan', 'Kitchener', 'Windsor', 'Richmond Hill', 'Oakville',
      'Burlington', 'Greater Sudbury', 'Oshawa', 'Barrie', 'St. Catharines',
      'Cambridge', 'Kingston', 'Guelph', 'Thunder Bay', 'Waterloo', 'Whitby',
      'Ajax', 'Milton', 'Niagara Falls', 'Newmarket', 'Peterborough',
      'Brantford', 'Chatham-Kent', 'Clarington', 'Pickering', 'Sarnia',
      'Belleville', 'North Bay', 'Cornwall', 'Aurora', 'Welland', 'Timmins',
      'Orillia', 'Stratford', 'Woodstock', 'St. Thomas', 'Owen Sound',
      'Cobourg', 'Innisfil', 'Leamington', 'Midland'
    ];
    this.setState({ citiesInOntario });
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

    const destination = {
      Place: formData.Place,
      Price: parseFloat(formData.Price),
    };

    try {
      if (formData.EndDestinationID) {
        const response = await fetch('http://localhost:4000/graphql', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: `
            mutation UpdateEndDestination($id: ID!, $destination: EndDestinationInput!) {
              EndDestinationUpdate(id: $id, destination: $destination) {
                _id
                Place
                Price
              }
            }
          `,
          variables: {
            id: formData.EndDestinationID,
            destination,
          },
        }),
      });

      const result = await response.json();
      if (result.errors) throw new Error(result.errors[0].message);

      console.log('Updated destination:', result.data.EndDestinationUpdate);
      alert('End destination updated!');
      this.setState({ redirectToList: true });
      } else {
        const response = await fetch('http://localhost:4000/graphql', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            query: `
              mutation AddEndDestination($destination: EndDestinationInput!) {
                EndDestinationAdd(destination: $destination) {
                  _id
                  Place
                  Price
                }
              }
            `,
            variables: { destination },
          }),
        });

        const result = await response.json();
        if (result.errors) throw new Error(result.errors[0].message);

        console.log('Created destination:', result.data.EndDestinationAdd);
        alert('End destination created!');
        this.setState({ redirectToList: true });
      }
    } catch (err) {
      console.error(err);
      alert(`Error: ${err.message}`);
    }
  };

  handleClear = () => {
    this.setState({
      formData: { EndDestinationID: '', Place: '', Price: '' },
    });
  };

  render() {
    const { formData, citiesInOntario, redirectToList } = this.state;

    if (redirectToList) return <Navigate to="/EndDestinations" />;

    return (
      <Container className="mt-4 d-flex justify-content-center">
        <Card className="w-100" style={{ maxWidth: '600px' }}>
          <Card.Header className="text-center bg-success text-white">
            <h4>{formData.EndDestinationID ? 'Update End Destination' : 'Add End Destination'}</h4>
          </Card.Header>
          <Card.Body>
            <Form onSubmit={this.handleSubmit}>
              <Row className="mb-3">
                <Col md={12}>
                  <Form.Group>
                    <Form.Label>Place (Cities in Ontario)</Form.Label>
                    <Form.Select
                      name="Place"
                      value={formData.Place}
                      onChange={this.handleChange}
                      required
                    >
                      <option value="">-- Select City --</option>
                      {citiesInOntario.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={12}>
                  <Form.Group>
                    <Form.Label>Price (in CAD)</Form.Label>
                    <Form.Control
                      type="number"
                      name="Price"
                      value={formData.Price}
                      onChange={this.handleChange}
                      required
                      min="0"
                    />
                  </Form.Group>
                </Col>
              </Row>

              {/* Hidden ID field */}
              <input type="hidden" name="EndDestinationID" value={formData.EndDestinationID} />

              <Row className="mt-4">
                <Col md={6}>
                  <Button type="submit" variant="success" className="w-100">
                    {formData.EndDestinationID ? 'Update' : 'Create'}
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
export default withRouter(EndDestinationCreate);