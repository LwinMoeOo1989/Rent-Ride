import React from 'react';
import UserFilter from './UserFilter.jsx';
import UserTable from './UserTable.jsx';
import { Button } from 'react-bootstrap';
import { useNavigate, useLocation, useParams } from 'react-router-dom';

/* HOC to inject React‑Router hooks into a class component */
function withRouter(Component) {
  return (props) => {
    const navigate = useNavigate();
    const location = useLocation();
    const params = useParams();
    return <Component {...props} navigate={navigate} myloc={location} myparm={params} />;
  };
}

class UserList extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      Users: [],
      selectedUser: null,
      filters: { search: '', userType: '' },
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
    const { search, userType } = this.state.filters;
    const { currentPage, pageSize } = this.state;
    const offset = (currentPage - 1) * pageSize;

    const query = `query UserList($search:String,$userType:String,$limit:Int,$offset:Int){\n      UserList(search:$search,userType:$userType,limit:$limit,offset:$offset){\n        _id UserName UserType UserEmail UserPhoneNumber Address\n      }\n    }`;

    const variables = { search, userType, limit: pageSize, offset };

    try {
      const res = await fetch('/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, variables, operationName: 'UserList' }),
      });
      const { data, errors } = await res.json();
      if (errors) {
        /* eslint-disable no-console */
        console.error(errors);
      } else {
        const Users = data.UserList;
        if (Users.length === 0 && this.state.currentPage > 1) {
          // If current page becomes empty (e.g., after deletion), reset to page 1
          this.setState({ currentPage: 1 }, () => this.loadData());
        } else {
          this.setState({ Users });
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
      this.loadData,
    );

  editUser = (user) => {
    this.props.setSelectedUser?.(user);
    this.props.navigate('/UserCreate');
  };

  deleteUser = async (userId) => {
  const query = `
    mutation UserDelete($id: ID!) {
      UserDelete(id: $id) {
        success
        message
      }
    }
  `;
    console.error("Error deleting destination:", userId);
  try {
    const response = await fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables: { id: userId } }),
    });

    const result = await response.json();
    console.log("Delete result:", result);

    if (result.errors) {
      console.error("Error deleting user:", result.errors);
      alert("Error deleting user.");
    } else if (result.data?.UserDelete?.success) {
      alert(result.data.UserDelete.message);
      this.loadData(); // Or reloadUsers() depending on your function name
    } else {
      alert("Deletion failed or user not found.");
    }
  } catch (error) {
    console.error("Delete error:", error);
    alert("Network error during deletion.");
  }
};


  render() {
    const { Users, currentPage, pageSize } = this.state;
    const isFirst = currentPage === 1;
    const isLast = Users.length < pageSize;

    return (
      <div>
        <UserFilter onFilter={this.setFilters} />

        <UserTable
          users={Users}
          onView={this.viewUser}
          onEdit={this.editUser}
          onDelete={this.deleteUser}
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

export default withRouter(UserList);
