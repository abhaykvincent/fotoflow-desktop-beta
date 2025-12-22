import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectUser } from '../app/slices/authSlice';

const useAdminAuth = () => {
  const [isAdmin, setIsAdmin] = useState(false);
  const user = useSelector(selectUser);

  useEffect(() => {
    if (user && (user.role === 'admin' || user.role === 'owner')) {
      setIsAdmin(true);
    } else {
      setIsAdmin(false);
    }
  }, [user]);

  return isAdmin;
};

export default useAdminAuth;
