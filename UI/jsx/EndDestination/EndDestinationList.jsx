import React from 'react';
import EndDestinationFilter from './EndDestinationFilter.jsx';
import EndDestinationTable from './EndDestinationTable.jsx';
import { Button } from 'react-bootstrap';
import { useNavigate, useLocation, useParams } from 'react-router-dom';

/* HOC to inject React-Router hooks into a class component */
function withRouter(Component) {
  return (props) => {
    const navigate = useNavigate();
    const location = useLocation();
    const params = useParams();
    return <Component {...props} navigate={navigate} myloc={location} myparm={params} />;
  };
}

class EndDestinationList extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      destinations: [],
      filters: { search: '', place: '' },
      currentPage: 1,
      pageSize: 5,
    };
  }

  componentDidMount() {
    this.loadData();
  }

  componentDidUpdate(prevProps) {
    if (prevProps.reload !== this.props.reload) this.loadData();
  }

  async loadData() {
    const { search, place } = this.state.filters;
    const { currentPage, pageSize } = this.state;
    const offset = (currentPage - 1) * pageSize;

  const query = `query EndDestinationList($search: String, $place: String, $limit: Int, $offset: Int) {
  EndDestinationList(search: $search, place: $place, limit: $limit, offset: $offset) {
    _id
    Place
    Price
  }
}`;


    const variables = { search, place, limit: pageSize, offset };

    try {
      const res = await fetch('/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, variables, operationName: 'EndDestinationList' }),
      });
      const { data, errors } = await res.json();
      if (errors) {
        console.error(errors);
      } else {
        const destinations = data.EndDestinationList;
        if (destinations.length === 0 && this.state.currentPage > 1) {
          this.setState({ currentPage: 1 }, () => this.loadData());
        } else {
          this.setState({ destinations });
        }
      }
    } catch (err) {
      console.error('Network error:', err);
    }
  }

  setFilters = (filters) => this.setState({ filters, currentPage: 1 }, this.loadData);

  handlePageChange = (dir) =>
    this.setState(
      (s) => ({ currentPage: dir === 'next' ? s.currentPage + 1 : s.currentPage - 1 }),
      this.loadData
    );

  editDestination = (destination) => {
   // this.props.setSelectedDestination?.(destination);
   // this.props.navigate('/EndDestinationCreate');
    this.props.navigate(`/EndDestinationCreate/${destination._id}`);
  };

deleteDestination = async (destinationId) => {
  console.log("Deleting destination with ID:", destinationId, typeof destinationId);

const query = `
  mutation EndDestinationDelete($id: ID!) {
    EndDestinationDelete(id: $id) {
      success
      message
    }
  }
`;


  try {
    const response = await fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query,
        variables: { id: destinationId },
      }),
    });

    const result = await response.json();
    console.log("Delete result:", result);

    if (result.errors) {
      console.error("Error deleting destination:", result.errors);
      alert("Error deleting destination.");
    } else if (result.data?.EndDestinationDelete?.success) {
      alert(result.data.EndDestinationDelete.message);
      this.loadData(); // Refresh the destination list
    } else {
      alert("Deletion failed or destination not found.");
    }
  } catch (error) {
    console.error("Delete error:", error);
    alert("Network error during deletion.");
  }
};


  render() {
    const { destinations, currentPage, pageSize } = this.state;
    const isFirst = currentPage === 1;
    const isLast = destinations.length < pageSize;

    return (
      <div>
        <EndDestinationFilter onFilter={this.setFilters} />

        <EndDestinationTable
          destinations={destinations}
          onEdit={this.editDestination}
          onDelete={this.deleteDestination}
        />

        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <Button
            onClick={() => this.handlePageChange('prev')}
            disabled={isFirst}
            style={{ marginRight: 10 }}
          >
            <i className="bi bi-arrow-left-square" /> Previous
          </Button>
          <span style={{ fontSize: 16 }}>Page {currentPage}</span>
          <Button
            onClick={() => this.handlePageChange('next')}
            disabled={isLast}
            style={{ marginLeft: 10 }}
          >
            Next <i className="bi bi-arrow-right-square" />
          </Button>
        </div>
      </div>
    );
  }
}

export default withRouter(EndDestinationList);
