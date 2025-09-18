import React from 'react';
import HourPricePerVehicleFilter from './HourPricePerVehicleFilter.jsx';
import HourPricePerVehicleTable from './HourPricePerVehicleTable.jsx';
import { Button } from 'react-bootstrap';
import { useNavigate, useLocation, useParams } from 'react-router-dom';

/* HOC to inject router hooks */
const withRouter = (Component) => (props) => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  return <Component {...props} navigate={navigate} location={location} params={params} />;
};

class HourPricePerVehicleList extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      prices: [],
      filters: { search: '', vehicleType: '' },
      currentPage: 1,
      pageSize: 5,
      totalCount: 0,
      loading: false,
    };
  }

  componentDidMount() {
    this.loadData();
  }

  componentDidUpdate(prevProps) {
    if (prevProps.reload !== this.props.reload) {
      this.loadData();
    }
  }

  async loadData() {
    const { search, vehicleType } = this.state.filters;
    const { currentPage, pageSize } = this.state;
    const offset = (currentPage - 1) * pageSize;

    const query = `
      query VehiclePriceList {
        VehiclePriceList {
          _id
          VehicleType
          Price
        }
      }
    `;

    try {
      this.setState({ loading: true });

      const res = await fetch('/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });

      const { data, errors } = await res.json();

      if (errors?.length) {
        console.error(errors);
        this.setState({ prices: [], totalCount: 0, loading: false });
        return;
      }

      let allPrices = Array.isArray(data?.VehiclePriceList) ? data.VehiclePriceList : [];

      // --- Search (matches VehicleType OR Price) ---
      if (search) {
        const re = new RegExp(search, 'i');
        allPrices = allPrices.filter(
          (p) => re.test(p?.VehicleType || '') || re.test(String(p?.Price ?? ''))
        );
      }

      // --- VehicleType filter (exact, case-insensitive) ---
      if (vehicleType) {
        const vt = vehicleType.toLowerCase();
        allPrices = allPrices.filter((p) => (p?.VehicleType || '').toLowerCase() === vt);
      }

      const totalCount = allPrices.length;
      const paginated = allPrices.slice(offset, offset + pageSize);

      // If current page becomes empty due to filters or deletions, jump back to page 1
      if (paginated.length === 0 && currentPage > 1) {
        this.setState({ currentPage: 1 }, () => this.loadData());
      } else {
        this.setState({ prices: paginated, totalCount, loading: false });
      }
    } catch (err) {
      console.error('Network error:', err);
      this.setState({ loading: false });
    }
  }

  setFilters = (filters) =>
    this.setState({ filters, currentPage: 1 }, this.loadData);

  handlePageChange = (dir) =>
    this.setState(
      (s) => ({
        currentPage: dir === 'next' ? s.currentPage + 1 : s.currentPage - 1,
      }),
      this.loadData
    );

  editPrice = (priceItem) => {
    this.props.navigate('/HourPricePerVehicleCreate', {
      state: { item: priceItem },
    });
  };

  deletePrice = async (id) => {
    const query = `
      mutation VehiclePriceDelete($id: ID!) {
        VehiclePriceDelete(id: $id) {
          success
          message
        }
      }
    `;

    try {
      const response = await fetch('/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, variables: { id } }),
      });

      const result = await response.json();
      if (result.errors?.length) {
        console.error(result.errors);
        alert('Error deleting vehicle price.');
      } else if (result.data?.VehiclePriceDelete?.success) {
        alert(result.data.VehiclePriceDelete.message);
        this.loadData();
      } else {
        alert('Deletion failed or record not found.');
      }
    } catch (error) {
      console.error('Delete error:', error);
      alert('Network error during deletion.');
    }
  };

  render() {
    const { prices, currentPage, pageSize, totalCount, loading } = this.state;
    const isFirst = currentPage === 1;
    const isLast = currentPage * pageSize >= totalCount || totalCount === 0;

    return (
      <div>
        <HourPricePerVehicleFilter onFilter={this.setFilters} />

        <HourPricePerVehicleTable
          prices={prices}
          onEdit={this.editPrice}
          onDelete={this.deletePrice}
        />

        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <Button
            onClick={() => this.handlePageChange('prev')}
            disabled={isFirst || loading}
            style={{ marginRight: 10 }}
          >
            <i className="bi bi-arrow-left-square" /> Previous
          </Button>
          <span style={{ fontSize: 16 }}>
            Page {currentPage} {totalCount ? `• ${totalCount} total` : ''}
          </span>
          <Button
            onClick={() => this.handlePageChange('next')}
            disabled={isLast || loading}
            style={{ marginLeft: 10 }}
          >
            Next <i className="bi bi-arrow-right-square" />
          </Button>
        </div>
      </div>
    );
  }
}

export default withRouter(HourPricePerVehicleList);
