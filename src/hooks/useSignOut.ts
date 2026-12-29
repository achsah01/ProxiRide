import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';

// Signing out must also leave the signed-in screens.
export const useSignOut = () => {
  const navigation = useNavigation();
  const { signOut } = useAuth();

  return () => {
    signOut();
    (navigation.getParent() ?? navigation).reset({
      index: 0,
      routes: [{ name: 'Welcome' as never }],
    });
  };
};
