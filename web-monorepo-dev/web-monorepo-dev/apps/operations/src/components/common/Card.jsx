import React from 'react';
import PropTypes from 'prop-types';
import Card from '@mui/material/Card';

function CustomCard({ children, ...rest }) {
  return (
    <Card
      {...rest}
    >
      {children}
    </Card>
  );
}

CustomCard.propTypes = {
  children: PropTypes.node,
};

export default CustomCard;
