// BookingList.jsx
import React from 'react';
import BookingFilter from './BookingFilter.jsx';
import BookingTable from './BookingTable.jsx';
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

class BookingList extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      Bookings: [],
      // full set after role filter (used for client-side pagination)
      allBookings: [],
      // raw results from server (before role filter)
      fetchedBookings: [],
      selectedBooking: null,
      filters: { date: '', employee: '', status: '' },
      currentPage: 1,
      pageSize: 5,
    };
  }

  /* ─────────────────────── LIFECYCLE ─────────────────────── */
  componentDidMount() {
    this.loadData();
  }

  componentDidUpdate(prevProps, prevState) {
    // reload on external refresh trigger
    if (prevProps.reload !== this.props.reload) this.loadData();

    // when login context arrives/changes, reapply role filter + paginate
    if (prevProps.currentUser !== this.props.currentUser) {
      this.applyRoleFilterAndPaginate();
    }

    if (prevState.pageSize !== this.state.pageSize) {
      this.repaginate();
    }
  }

  /* ─────────────────────── HELPERS ─────────────────────── */
  getCurrentUserId = () => {
    const u = this.props.currentUser || {};
    // map common claim names from JWTs
    return String(
      u._id ?? u.id ?? u.UserId ?? u.userId ?? u.sub ?? ''
    );
  };

  safeEq = (a, b) =>
    a != null &&
    b != null &&
    String(a).trim().toLowerCase() === String(b).trim().toLowerCase();

  filterBookingsByRole = (rows) => {
    const u = this.props.currentUser;
    if (!u) return rows; // before login is known, don't hide

    if (u.UserType === 'Customer') {
      const myId = this.getCurrentUserId();
      const myName = u.UserName || u.username || u.name || '';

      // Debug (optional): see what we’re comparing
      // console.log('Role filter → customer', { myId, myName, sample: rows.slice(0,3).map(b => ({ rid: b?.Requestor?._id, rname: b?.Requestor?.UserName })) });

      return rows.filter((b) => {
        const rid = b?.Requestor?._id;
        const rname = b?.Requestor?.UserName;
        // Prefer id match, fall back to username match if id isn’t present in JWT
        return (myId && this.safeEq(rid, myId)) || (myName && this.safeEq(rname, myName));
      });
    }

    // Admin & Employee see everything
    return rows;
  };

  repaginate = () => {
    const { currentPage, pageSize, allBookings } = this.state;
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    this.setState({ Bookings: allBookings.slice(start, end) });
  };

  applyRoleFilterAndPaginate = () => {
    const filtered = this.filterBookingsByRole(this.state.fetchedBookings);
    this.setState(
      { allBookings: filtered, currentPage: 1 },
      this.repaginate
    );
  };

  /* ─────────────────────── DATA LOAD ─────────────────────── */
  async loadData() {
    const { date, employee, status } = this.state.filters;

    // Fetch a large chunk; paginate on client so role filtering is airtight
    const BIG_LIMIT = 1000;
    const query = `
      query BookingList($date: String, $employee: String, $status: String, $limit: Int, $offset: Int) {
        BookingList(date: $date, employee: $employee, status: $status, limit: $limit, offset: $offset) {
          id
          Date
          Requestor   { _id UserName UserType }
          AssignUser  { UserName }
          EndDestination { Place }
          Status
          Price
        }
      }
    `;

    const variables = { date, status, employee, limit: BIG_LIMIT, offset: 0 };

    try {
      const res = await fetch('/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, variables, operationName: 'BookingList' }),
      });

      const { data, errors } = await res.json();
      if (errors) {
        console.error(errors);
        return;
      }

      const fetchedBookings = data?.BookingList ?? [];

      // console.log('Fetched bookings:', fetchedBookings.length);

      this.setState({ fetchedBookings }, this.applyRoleFilterAndPaginate);
    } catch (err) {
      console.error('Network error:', err);
    }
  }

  /* ─────────────────────── HANDLERS ─────────────────────── */
  setFilters = (filters) =>
    this.setState({ filters, currentPage: 1 }, this.loadData);

  handlePageChange = (dir) =>
    this.setState(
      (s) => ({
        currentPage: dir === 'next' ? s.currentPage + 1 : Math.max(1, s.currentPage - 1),
      }),
      this.repaginate
    );

  editBooking = (booking) => {
    this.props.navigate(`/BookingCreate/${booking.id}`);
  };

  viewBooking = (booking) => {
    console.log('view booking', booking);
  };

  deleteBooking = async (bookingId) => {
    const query = `
      mutation BookingDelete($id: ID!) {
        BookingDelete(id: $id) { success message }
      }
    `;
    try {
      const res = await fetch('/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, variables: { id: bookingId } }),
      });

      const { data, errors } = await res.json();
      if (errors) {
        console.error(errors);
        alert('Error deleting booking');
      } else {
        alert(data.BookingDelete.message);
        this.loadData();
      }
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  /* ─────────────────────── RENDER ─────────────────────── */
  render() {
    const { Bookings, currentPage, pageSize, allBookings } = this.state;
    const total = allBookings.length;
    const isFirst = currentPage === 1;
    const isLast = currentPage * pageSize >= total;

    return (
      <div>
        {/* Filter bar */}
        <BookingFilter onFilter={this.setFilters} currentUser={this.props.currentUser}/>

        {/* Results table */}
        <BookingTable
          bookings={Bookings}
          onView={this.viewBooking}
          onEdit={this.editBooking}
          onDelete={this.deleteBooking}
        />

        {/* Pagination */}
        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <Button
            onClick={() => this.handlePageChange('prev')}
            disabled={isFirst}
            style={{ marginRight: 10 }}
          >
            <i className="bi bi-arrow-left-square" /> Previous
          </Button>
          <span style={{ fontSize: 16, margin: '0 10px' }}>Page {currentPage}</span>
          <Button
            onClick={() => this.handlePageChange('next')}
            disabled={isLast}
            style={{ marginLeft: 10 }}
          >
            Next <i className="bi bi-arrow-right-square" />
          </Button>
          <div style={{ marginTop: 8, opacity: 0.7 }}>
            Showing {(currentPage - 1) * pageSize + (total ? 1 : 0)}
            {' - '}
            {Math.min(currentPage * pageSize, total)} of {total}
          </div>
        </div>
      </div>
    );
  }
}

export default withRouter(BookingList);
