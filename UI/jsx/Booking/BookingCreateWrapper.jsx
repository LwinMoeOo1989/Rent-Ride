import React from 'react';
import { useParams } from 'react-router-dom';
import BookingCreate from './BookingCreate.jsx'; // make sure path is correct

const BookingCreateWrapper = () => {
  const params = useParams();

  return <BookingCreate myparm={params} />;
};

export default BookingCreateWrapper;