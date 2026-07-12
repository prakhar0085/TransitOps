// token generator function
// import jwt from 'jsonwebtoken';

// const generateToken = (res, useId) => {
//   const token = jwt.sign({ useId }, process.env.JWT_SECRET, {
//     expiresIn: '30d',
//   });

//   res.cookie('token', token, {
//     httpOnly: false,
//     secure: process.env.NODE_ENV === 'production',
//     sameSite: 'strict',
//     maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
//   });
  
//   return token;
// };

// export default generateToken;


import jwt from 'jsonwebtoken';

const generateToken = (res, userId) => {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });

  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
  });
  
  return token;
};

export default generateToken;